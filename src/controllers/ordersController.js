const db = require('../config/database');
const { validationResult } = require('express-validator');

const ORDERS_TABLE = 'sales_orders';
const ITEMS_TABLE = 'sales_order_items';

// Helper to generate order number
const generateOrderNumber = async () => {
  const year = new Date().getFullYear();
  const prefix = `SO-${year}-`;

  const lastOrder = await db(ORDERS_TABLE)
    .where('order_number', 'like', `${prefix}%`)
    .orderBy('order_number', 'desc')
    .first();

  let nextNum = 1;
  if (lastOrder) {
    const lastNum = parseInt(lastOrder.order_number.split('-').pop());
    nextNum = lastNum + 1;
  }

  return `${prefix}${String(nextNum).padStart(4, '0')}`;
};

// Helper to calculate order totals
const calculateOrderTotals = async (orderId, trx = db) => {
  const items = await trx(ITEMS_TABLE).where('sales_order_id', orderId);

  let subtotal = 0;
  for (const item of items) {
    const lineTotal = item.quantity * item.unit_price * (1 - (item.discount_percent || 0) / 100);
    subtotal += lineTotal;

    // Update item line_total if changed
    if (parseFloat(item.line_total) !== lineTotal) {
      await trx(ITEMS_TABLE)
        .where('id', item.id)
        .update({ line_total: lineTotal });
    }
  }

  const order = await trx(ORDERS_TABLE).where('id', orderId).first();
  const taxRate = order.tax_rate || 0;
  const taxAmount = subtotal * taxRate;
  const total = subtotal + taxAmount;

  await trx(ORDERS_TABLE)
    .where('id', orderId)
    .update({ subtotal, tax_amount: taxAmount, total, updated_at: db.fn.now() });

  return { subtotal, tax_amount: taxAmount, total };
};

exports.getAll = async (req, res, next) => {
  try {
    let query = db(ORDERS_TABLE)
      .select(
        'sales_orders.*',
        'customers.name as customer_name'
      )
      .leftJoin('customers', 'sales_orders.customer_id', 'customers.id');

    // Apply filters
    if (req.query.status) {
      query = query.where('sales_orders.status', req.query.status);
    }
    if (req.query.customer_id) {
      query = query.where('sales_orders.customer_id', req.query.customer_id);
    }
    if (req.query.from_date) {
      query = query.where('sales_orders.order_date', '>=', req.query.from_date);
    }
    if (req.query.to_date) {
      query = query.where('sales_orders.order_date', '<=', req.query.to_date);
    }

    const orders = await query.orderBy('sales_orders.created_at', 'desc');
    res.json(orders);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const order = await db(ORDERS_TABLE)
      .select(
        'sales_orders.*',
        'customers.name as customer_name',
        'customers.email as customer_email'
      )
      .leftJoin('customers', 'sales_orders.customer_id', 'customers.id')
      .where('sales_orders.id', req.params.id)
      .first();

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Get order items with product details
    const items = await db(ITEMS_TABLE)
      .select(
        'sales_order_items.*',
        'products.sku',
        'products.name as product_name',
        'units_of_measure.code as unit_code',
        'packaging_types.code as packaging_code'
      )
      .leftJoin('products', 'sales_order_items.product_id', 'products.id')
      .leftJoin('units_of_measure', 'sales_order_items.unit_of_measure_id', 'units_of_measure.id')
      .leftJoin('packaging_types', 'sales_order_items.packaging_type_id', 'packaging_types.id')
      .where('sales_order_items.sales_order_id', req.params.id);

    // Get addresses
    const billingAddress = order.billing_address_id
      ? await db('addresses').where('id', order.billing_address_id).first()
      : null;
    const shippingAddress = order.shipping_address_id
      ? await db('addresses').where('id', order.shipping_address_id).first()
      : null;

    res.json({
      ...order,
      billing_address: billingAddress,
      shipping_address: shippingAddress,
      items
    });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  const trx = await db.transaction();

  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      await trx.rollback();
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const {
      customer_id, billing_address_id, shipping_address_id,
      status, order_date, requested_delivery_date, notes, tax_rate,
      items
    } = req.body;

    const order_number = await generateOrderNumber();

    const [order] = await trx(ORDERS_TABLE)
      .insert({
        order_number,
        customer_id,
        billing_address_id,
        shipping_address_id,
        status: status || 'draft',
        order_date: order_date || new Date(),
        requested_delivery_date,
        notes,
        tax_rate: tax_rate || 0,
        subtotal: 0,
        tax_amount: 0,
        total: 0
      })
      .returning('*');

    // Insert items if provided
    if (items && items.length > 0) {
      for (const item of items) {
        const lineTotal = item.quantity * item.unit_price * (1 - (item.discount_percent || 0) / 100);
        await trx(ITEMS_TABLE).insert({
          sales_order_id: order.id,
          product_id: item.product_id,
          unit_of_measure_id: item.unit_of_measure_id,
          packaging_type_id: item.packaging_type_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          discount_percent: item.discount_percent || 0,
          line_total: lineTotal,
          notes: item.notes
        });
      }

      await calculateOrderTotals(order.id, trx);
    }

    await trx.commit();

    // Fetch complete order
    const completeOrder = await db(ORDERS_TABLE).where('id', order.id).first();
    const orderItems = await db(ITEMS_TABLE).where('sales_order_id', order.id);

    res.status(201).json({ ...completeOrder, items: orderItems });
  } catch (err) {
    await trx.rollback();
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const {
      customer_id, billing_address_id, shipping_address_id,
      status, order_date, requested_delivery_date, notes, tax_rate
    } = req.body;

    const [order] = await db(ORDERS_TABLE)
      .where('id', req.params.id)
      .update({
        customer_id,
        billing_address_id,
        shipping_address_id,
        status,
        order_date,
        requested_delivery_date,
        notes,
        tax_rate,
        updated_at: db.fn.now()
      })
      .returning('*');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Recalculate totals if tax rate changed
    await calculateOrderTotals(order.id);

    const updatedOrder = await db(ORDERS_TABLE).where('id', order.id).first();
    res.json(updatedOrder);
  } catch (err) {
    next(err);
  }
};

exports.delete = async (req, res, next) => {
  const trx = await db.transaction();

  try {
    // Delete items first
    await trx(ITEMS_TABLE).where('sales_order_id', req.params.id).del();

    const deleted = await trx(ORDERS_TABLE).where('id', req.params.id).del();
    if (!deleted) {
      await trx.rollback();
      return res.status(404).json({ error: 'Order not found' });
    }

    await trx.commit();
    res.status(204).send();
  } catch (err) {
    await trx.rollback();
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const { status } = req.body;

    const [order] = await db(ORDERS_TABLE)
      .where('id', req.params.id)
      .update({ status, updated_at: db.fn.now() })
      .returning('*');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (err) {
    next(err);
  }
};

exports.getItems = async (req, res, next) => {
  try {
    const order = await db(ORDERS_TABLE).where('id', req.params.orderId).first();
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const items = await db(ITEMS_TABLE)
      .select(
        'sales_order_items.*',
        'products.sku',
        'products.name as product_name',
        'units_of_measure.code as unit_code',
        'packaging_types.code as packaging_code'
      )
      .leftJoin('products', 'sales_order_items.product_id', 'products.id')
      .leftJoin('units_of_measure', 'sales_order_items.unit_of_measure_id', 'units_of_measure.id')
      .leftJoin('packaging_types', 'sales_order_items.packaging_type_id', 'packaging_types.id')
      .where('sales_order_items.sales_order_id', req.params.orderId);

    res.json(items);
  } catch (err) {
    next(err);
  }
};

exports.addItem = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const order = await db(ORDERS_TABLE).where('id', req.params.orderId).first();
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const {
      product_id, unit_of_measure_id, packaging_type_id,
      quantity, unit_price, discount_percent, notes
    } = req.body;

    const lineTotal = quantity * unit_price * (1 - (discount_percent || 0) / 100);

    const [item] = await db(ITEMS_TABLE)
      .insert({
        sales_order_id: req.params.orderId,
        product_id,
        unit_of_measure_id,
        packaging_type_id,
        quantity,
        unit_price,
        discount_percent: discount_percent || 0,
        line_total: lineTotal,
        notes
      })
      .returning('*');

    await calculateOrderTotals(req.params.orderId);

    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
};

exports.updateItem = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const {
      product_id, unit_of_measure_id, packaging_type_id,
      quantity, unit_price, discount_percent, notes
    } = req.body;

    const lineTotal = quantity * unit_price * (1 - (discount_percent || 0) / 100);

    const [item] = await db(ITEMS_TABLE)
      .where('id', req.params.itemId)
      .andWhere('sales_order_id', req.params.orderId)
      .update({
        product_id,
        unit_of_measure_id,
        packaging_type_id,
        quantity,
        unit_price,
        discount_percent: discount_percent || 0,
        line_total: lineTotal,
        notes,
        updated_at: db.fn.now()
      })
      .returning('*');

    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    await calculateOrderTotals(req.params.orderId);

    res.json(item);
  } catch (err) {
    next(err);
  }
};

exports.removeItem = async (req, res, next) => {
  try {
    const deleted = await db(ITEMS_TABLE)
      .where('id', req.params.itemId)
      .andWhere('sales_order_id', req.params.orderId)
      .del();

    if (!deleted) {
      return res.status(404).json({ error: 'Item not found' });
    }

    await calculateOrderTotals(req.params.orderId);

    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
