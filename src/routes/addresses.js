const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const controller = require('../controllers/addressesController');

const validateAddress = [
  body('customer_id').isInt().withMessage('Customer ID is required'),
  body('address_type').isIn(['billing', 'shipping']).withMessage('Address type must be billing or shipping'),
  body('street_1').notEmpty().withMessage('Street address is required').trim(),
  body('street_2').optional().trim(),
  body('city').notEmpty().withMessage('City is required').trim(),
  body('state').notEmpty().withMessage('State is required').trim(),
  body('postal_code').notEmpty().withMessage('Postal code is required').trim(),
  body('country').notEmpty().withMessage('Country is required').trim()
];

/**
 * @swagger
 * /api/addresses:
 *   get:
 *     summary: List all addresses
 *     tags: [Addresses]
 *     responses:
 *       200:
 *         description: List of addresses
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Address'
 */
router.get('/', controller.getAll);

/**
 * @swagger
 * /api/addresses/{id}:
 *   get:
 *     summary: Get address by ID
 *     tags: [Addresses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Address details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Address'
 *       404:
 *         description: Address not found
 */
router.get('/:id', controller.getById);

/**
 * @swagger
 * /api/addresses:
 *   post:
 *     summary: Create a new address
 *     tags: [Addresses]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Address'
 *     responses:
 *       201:
 *         description: Address created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Address'
 *       400:
 *         description: Validation error
 */
router.post('/', validateAddress, controller.create);

/**
 * @swagger
 * /api/addresses/{id}:
 *   put:
 *     summary: Update address
 *     tags: [Addresses]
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
 *             $ref: '#/components/schemas/Address'
 *     responses:
 *       200:
 *         description: Address updated
 *       404:
 *         description: Address not found
 */
router.put('/:id', validateAddress, controller.update);

/**
 * @swagger
 * /api/addresses/{id}:
 *   delete:
 *     summary: Delete address
 *     tags: [Addresses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Address deleted
 *       404:
 *         description: Address not found
 */
router.delete('/:id', controller.delete);

module.exports = router;
