const { body, query, param } = require('express-validator');
const { RECORD_TYPES } = require('../utils/constants');

const createRecordValidator = [
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be a number greater than 0'),
  body('type').isIn(Object.values(RECORD_TYPES)).withMessage('Invalid record type'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('notes').optional().isString().withMessage('Notes must be a string')
];

const updateRecordValidator = [
  param('id').isMongoId().withMessage('Invalid record id'),
  body('amount').optional().isFloat({ gt: 0 }).withMessage('Amount must be a number greater than 0'),
  body('type').optional().isIn(Object.values(RECORD_TYPES)).withMessage('Invalid record type'),
  body('category').optional().trim().notEmpty().withMessage('Category cannot be empty'),
  body('date').optional().isISO8601().withMessage('Valid date is required'),
  body('notes').optional().isString().withMessage('Notes must be a string'),
  body().custom((value) => {
    if (
      value.amount === undefined &&
      value.type === undefined &&
      value.category === undefined &&
      value.date === undefined &&
      value.notes === undefined
    ) {
      throw new Error('At least one field must be provided for update');
    }

    return true;
  })
];

const recordIdValidator = [param('id').isMongoId().withMessage('Invalid record id')];

const recordQueryValidator = [
  query('type').optional().isIn(Object.values(RECORD_TYPES)).withMessage('Invalid type filter'),
  query('category').optional().isString().withMessage('Category filter must be a string'),
  query('startDate').optional().isISO8601().withMessage('startDate must be a valid date'),
  query('endDate').optional().isISO8601().withMessage('endDate must be a valid date'),
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be between 1 and 100'),
  query('search').optional().isString().withMessage('search must be a string')
];

module.exports = {
  createRecordValidator,
  updateRecordValidator,
  recordQueryValidator,
  recordIdValidator
};
