const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const controller = require('../controllers/packagingController');

const validatePackaging = [
  body('code').notEmpty().withMessage('Code is required').trim(),
  body('name').notEmpty().withMessage('Name is required').trim(),
  body('description').optional().trim()
];

/**
 * @swagger
 * /api/packaging:
 *   get:
 *     summary: List all packaging types
 *     tags: [Packaging Types]
 *     responses:
 *       200:
 *         description: List of packaging types
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/PackagingType'
 */
router.get('/', controller.getAll);

/**
 * @swagger
 * /api/packaging/{id}:
 *   get:
 *     summary: Get packaging type by ID
 *     tags: [Packaging Types]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Packaging type details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PackagingType'
 *       404:
 *         description: Packaging type not found
 */
router.get('/:id', controller.getById);

/**
 * @swagger
 * /api/packaging:
 *   post:
 *     summary: Create a new packaging type
 *     tags: [Packaging Types]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PackagingType'
 *     responses:
 *       201:
 *         description: Packaging type created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PackagingType'
 *       400:
 *         description: Validation error
 */
router.post('/', validatePackaging, controller.create);

/**
 * @swagger
 * /api/packaging/{id}:
 *   put:
 *     summary: Update packaging type
 *     tags: [Packaging Types]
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
 *             $ref: '#/components/schemas/PackagingType'
 *     responses:
 *       200:
 *         description: Packaging type updated
 *       404:
 *         description: Packaging type not found
 */
router.put('/:id', validatePackaging, controller.update);

/**
 * @swagger
 * /api/packaging/{id}:
 *   delete:
 *     summary: Delete packaging type
 *     tags: [Packaging Types]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Packaging type deleted
 *       404:
 *         description: Packaging type not found
 */
router.delete('/:id', controller.delete);

module.exports = router;
