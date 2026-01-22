const db = require('../config/database');
const { validationResult } = require('express-validator');

const TABLE = 'packaging_types';

exports.getAll = async (req, res, next) => {
  try {
    const packagingTypes = await db(TABLE).select('*').orderBy('code');
    res.json(packagingTypes);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const packagingType = await db(TABLE).where('id', req.params.id).first();
    if (!packagingType) {
      return res.status(404).json({ error: 'Packaging type not found' });
    }
    res.json(packagingType);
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
    const [packagingType] = await db(TABLE)
      .insert({ code, name, description })
      .returning('*');
    res.status(201).json(packagingType);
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
    const [packagingType] = await db(TABLE)
      .where('id', req.params.id)
      .update({ code, name, description })
      .returning('*');

    if (!packagingType) {
      return res.status(404).json({ error: 'Packaging type not found' });
    }
    res.json(packagingType);
  } catch (err) {
    next(err);
  }
};

exports.delete = async (req, res, next) => {
  try {
    const deleted = await db(TABLE).where('id', req.params.id).del();
    if (!deleted) {
      return res.status(404).json({ error: 'Packaging type not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
