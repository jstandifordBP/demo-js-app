const db = require('../config/database');
const { validationResult } = require('express-validator');

const TABLE = 'customers';

exports.getAll = async (req, res, next) => {
  try {
    const customers = await db(TABLE).select('*').orderBy('name');
    res.json(customers);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const customer = await db(TABLE).where('id', req.params.id).first();
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json(customer);
  } catch (err) {
    next(err);
  }
};

exports.getAddresses = async (req, res, next) => {
  try {
    const customer = await db(TABLE).where('id', req.params.id).first();
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    const addresses = await db('addresses')
      .where('customer_id', req.params.id)
      .orderBy('address_type');
    res.json(addresses);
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

    const { name, email, phone } = req.body;
    const [customer] = await db(TABLE)
      .insert({ name, email, phone })
      .returning('*');
    res.status(201).json(customer);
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

    const { name, email, phone } = req.body;
    const [customer] = await db(TABLE)
      .where('id', req.params.id)
      .update({ name, email, phone, updated_at: db.fn.now() })
      .returning('*');

    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json(customer);
  } catch (err) {
    next(err);
  }
};

exports.delete = async (req, res, next) => {
  try {
    const deleted = await db(TABLE).where('id', req.params.id).del();
    if (!deleted) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
