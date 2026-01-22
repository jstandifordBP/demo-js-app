const db = require('../config/database');
const { validationResult } = require('express-validator');

const TABLE = 'products';

exports.getAll = async (req, res, next) => {
  try {
    const products = await db(TABLE)
      .select(
        'products.*',
        'units_of_measure.code as unit_code',
        'units_of_measure.name as unit_name',
        'packaging_types.code as packaging_code',
        'packaging_types.name as packaging_name'
      )
      .leftJoin('units_of_measure', 'products.default_unit_id', 'units_of_measure.id')
      .leftJoin('packaging_types', 'products.default_packaging_id', 'packaging_types.id')
      .orderBy('products.name');
    res.json(products);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const product = await db(TABLE)
      .select(
        'products.*',
        'units_of_measure.code as unit_code',
        'units_of_measure.name as unit_name',
        'packaging_types.code as packaging_code',
        'packaging_types.name as packaging_name'
      )
      .leftJoin('units_of_measure', 'products.default_unit_id', 'units_of_measure.id')
      .leftJoin('packaging_types', 'products.default_packaging_id', 'packaging_types.id')
      .where('products.id', req.params.id)
      .first();
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const {
      sku, name, description, cas_number,
      default_unit_id, default_packaging_id, unit_price
    } = req.body;

    const [product] = await db(TABLE)
      .insert({
        sku, name, description, cas_number,
        default_unit_id, default_packaging_id, unit_price
      })
      .returning('*');
    res.status(201).json(product);
  } catch (err) {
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
      sku, name, description, cas_number,
      default_unit_id, default_packaging_id, unit_price
    } = req.body;

    const [product] = await db(TABLE)
      .where('id', req.params.id)
      .update({
        sku, name, description, cas_number,
        default_unit_id, default_packaging_id, unit_price,
        updated_at: db.fn.now()
      })
      .returning('*');

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (err) {
    next(err);
  }
};

exports.delete = async (req, res, next) => {
  try {
    const deleted = await db(TABLE).where('id', req.params.id).del();
    if (!deleted) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
