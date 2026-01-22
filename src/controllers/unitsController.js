const db = require('../config/database');
const { validationResult } = require('express-validator');

const TABLE = 'units_of_measure';

exports.getAll = async (req, res, next) => {
  try {
    const units = await db(TABLE).select('*').orderBy('code');
    res.json(units);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const unit = await db(TABLE).where('id', req.params.id).first();
    if (!unit) {
      return res.status(404).json({ error: 'Unit not found' });
    }
    res.json(unit);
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

    const { code, name, description } = req.body;
    const [unit] = await db(TABLE)
      .insert({ code, name, description })
      .returning('*');
    res.status(201).json(unit);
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

    const { code, name, description } = req.body;
    const [unit] = await db(TABLE)
      .where('id', req.params.id)
      .update({ code, name, description })
      .returning('*');

    if (!unit) {
      return res.status(404).json({ error: 'Unit not found' });
    }
    res.json(unit);
  } catch (err) {
    next(err);
  }
};

exports.delete = async (req, res, next) => {
  try {
    const deleted = await db(TABLE).where('id', req.params.id).del();
    if (!deleted) {
      return res.status(404).json({ error: 'Unit not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
