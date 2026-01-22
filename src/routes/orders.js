const express = require('express');
const router = express.Router();
const { body, query } = require('express-validator');
const controller = require('../controllers/ordersController');

const validateOrder = [
  body('customer_id').isInt().withMessage('Customer ID is required'),
  body('billing_address_id').optional().isInt(),
  body('shipping_address_id').optional().isInt(),
  body('status').optional().isIn(['draft', 'confirmed', 'shipped', 'delivered', 'cancelled']),
  body('order_date').optional().isISO8601(),
  body('requested_delivery_date').optional().isISO8601(),
  body('notes').optional().trim(),
  body('tax_rate').optional().isFloat({ min: 0, max: 1 }),
  body('items').optional().isArray(),
  body('items.*.product_id').optional().isInt(),
  body('items.*.quantity').optional().isFloat({ min: 0 }),
  body('items.*.unit_price').optional().isFloat({ min: 0 }),
  body('items.*.discount_percent').optional().isFloat({ min: 0, max: 100 })
];

const validateItem = [
  body('product_id').isInt().withMessage('Product ID is required'),
  body('unit_of_measure_id').optional().isInt(),
  body('packaging_type_id').optional().isInt(),
  body('quantity').isFloat({ min: 0 }).withMessage('Quantity must be positive'),
  body('unit_price').isFloat({ min: 0 }).withMessage('Unit price must be positive'),
  body('discount_percent').optional().isFloat({ min: 0, max: 100 }),
  body('notes').optional().trim()
];

const validateStatus = [
  body('status').isIn(['draft', 'confirmed', 'shipped', 'delivered', 'cancelled'])
    .withMessage('Invalid status')
];

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: List all orders
 *     tags: [Sales Orders]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [draft, confirmed, shipped, delivered, cancelled]
 *       - in: query
 *         name: customer_id
 *         schema:
 *           type: integer
 *       - in: query
 *         name: from_date
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: to_date
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: List of orders
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/SalesOrder'
 */
router.get('/', controller.getAll);

/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     summary: Get order with items
 *     tags: [Sales Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order with items
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SalesOrder'
 *                 - type: object
 *                   properties:
 *                     items:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/SalesOrderItem'
 *       404:
 *         description: Order not found
 */
router.get('/:id', controller.getById);

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Create order with items
 *     tags: [Sales Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             allOf:
 *               - $ref: '#/components/schemas/SalesOrder'
 *               - type: object
 *                 properties:
 *                   items:
 *                     type: array
 *                     items:
 *                       $ref: '#/components/schemas/SalesOrderItem'
 *     responses:
 *       201:
 *         description: Order created
 *       400:
 *         description: Validation error
 */
router.post('/', validateOrder, controller.create);

/**
 * @swagger
 * /api/orders/{id}:
 *   put:
 *     summary: Update order
 *     tags: [Sales Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SalesOrder'
 *     responses:
 *       200:
 *         description: Order updated
 *       404:
 *         description: Order not found
 */
router.put('/:id', validateOrder, controller.update);

/**
 * @swagger
 * /api/orders/{id}:
 *   delete:
 *     summary: Delete order
 *     tags: [Sales Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Order deleted
 *       404:
 *         description: Order not found
 */
router.delete('/:id', controller.delete);

/**
 * @swagger
 * /api/orders/{id}/status:
 *   patch:
 *     summary: Update order status
 *     tags: [Sales Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [draft, confirmed, shipped, delivered, cancelled]
 *             required:
 *               - status
 *     responses:
 *       200:
 *         description: Status updated
 *       404:
 *         description: Order not found
 */
router.patch('/:id/status', validateStatus, controller.updateStatus);

/**
 * @swagger
 * /api/orders/{orderId}/items:
 *   get:
 *     summary: List items for order
 *     tags: [Sales Order Items]
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order items
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/SalesOrderItem'
 */
router.get('/:orderId/items', controller.getItems);

/**
 * @swagger
 * /api/orders/{orderId}/items:
 *   post:
 *     summary: Add item to order
 *     tags: [Sales Order Items]
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SalesOrderItem'
 *     responses:
 *       201:
 *         description: Item added
 *       400:
 *         description: Validation error
 */
router.post('/:orderId/items', validateItem, controller.addItem);

/**
 * @swagger
 * /api/orders/{orderId}/items/{itemId}:
 *   put:
 *     summary: Update order item
 *     tags: [Sales Order Items]
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SalesOrderItem'
 *     responses:
 *       200:
 *         description: Item updated
 *       404:
 *         description: Item not found
 */
router.put('/:orderId/items/:itemId', validateItem, controller.updateItem);

/**
 * @swagger
 * /api/orders/{orderId}/items/{itemId}:
 *   delete:
 *     summary: Remove item from order
 *     tags: [Sales Order Items]
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Item removed
 *       404:
 *         description: Item not found
 */
router.delete('/:orderId/items/:itemId', controller.removeItem);

module.exports = router;
