const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const controller = require('../controllers/unitsController');

const validateUnit = [
  body('code').notEmpty().withMessage('Code is required').trim(),
  body('name').notEmpty().withMessage('Name is required').trim(),
  body('description').optional().trim()
];

/**
 * @swagger
 * /api/units:
 *   get:
 *     summary: List all units of measure
 *     tags: [Units of Measure]
 *     responses:
 *       200:
 *         description: List of units
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/UnitOfMeasure'
 */
router.get('/', controller.getAll);

/**
 * @swagger
 * /api/units/{id}:
 *   get:
 *     summary: Get unit by ID
 *     tags: [Units of Measure]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Unit details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UnitOfMeasure'
 *       404:
 *         description: Unit not found
 */
router.get('/:id', controller.getById);

/**
 * @swagger
 * /api/units:
 *   post:
 *     summary: Create a new unit of measure
 *     tags: [Units of Measure]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UnitOfMeasure'
 *     responses:
 *       201:
 *         description: Unit created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UnitOfMeasure'
 *       400:
 *         description: Validation error
 */
router.post('/', validateUnit, controller.create);

/**
 * @swagger
 * /api/units/{id}:
 *   put:
 *     summary: Update unit of measure
 *     tags: [Units of Measure]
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
 *             $ref: '#/components/schemas/UnitOfMeasure'
 *     responses:
 *       200:
 *         description: Unit updated
 *       404:
 *         description: Unit not found
 */
router.put('/:id', validateUnit, controller.update);

/**
 * @swagger
 * /api/units/{id}:
 *   delete:
 *     summary: Delete unit of measure
 *     tags: [Units of Measure]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Unit deleted
 *       404:
 *         description: Unit not found
 */
router.delete('/:id', controller.delete);

module.exports = router;
