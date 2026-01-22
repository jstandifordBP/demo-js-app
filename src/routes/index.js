const express = require('express');
const router = express.Router();

const customersRouter = require('./customers');
const addressesRouter = require('./addresses');
const productsRouter = require('./products');
const unitsRouter = require('./units');
const packagingRouter = require('./packaging');
const ordersRouter = require('./orders');

router.use('/customers', customersRouter);
router.use('/addresses', addressesRouter);
router.use('/products', productsRouter);
router.use('/units', unitsRouter);
router.use('/packaging', packagingRouter);
router.use('/orders', ordersRouter);

module.exports = router;
