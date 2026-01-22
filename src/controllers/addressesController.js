const db = require('../config/database');
const { validationResult } = require('express-validator');

const TABLE = 'addresses';

exports.getAll = async (req, res, next) => {
  try {
    const addresses = await db(TABLE)
      .select('addresses.*', 'customers.name as customer_name')
      .leftJoin('customers', 'addresses.customer_id', 'customers.id')
      .orderBy('addresses.id');
    res.json(addresses);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const address = await db(TABLE)
      .select('addresses.*', 'customers.name as customer_name')
      .leftJoin('customers', 'addresses.customer_id', 'customers.id')
      .where('addresses.id', req.params.id)
      .first();
    if (!address) {
      return res.status(404).json({ error: 'Address not found' });
    }
    res.json(address);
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
      customer_id, address_type, street_1, street_2,
      city, state, postal_code, country
    } = req.body;

    const [address] = await db(TABLE)
      .insert({
        customer_id, address_type, street_1, street_2,
        city, state, postal_code, country
      })
      .returning('*');
    res.status(201).json(address);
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
      customer_id, address_type, street_1, street_2,
      city, state, postal_code, country
    } = req.body;

    const [address] = await db(TABLE)
      .where('id', req.params.id)
      .update({
        customer_id, address_type, street_1, street_2,
        city, state, postal_code, country,
        updated_at: db.fn.now()
      })
      .returning('*');

    if (!address) {
      return res.status(404).json({ error: 'Address not found' });
    }
    res.json(address);
  } catch (err) {
    next(err);
  }
};

exports.delete = async (req, res, next) => {
  try {
    const deleted = await db(TABLE).where('id', req.params.id).del();
    if (!deleted) {
      return res.status(404).json({ error: 'Address not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
