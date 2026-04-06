const { body, param } = require('express-validator');
const { ROLES, USER_STATUS } = require('../utils/constants');

const updateUserValidator = [
  param('id').isMongoId().withMessage('Invalid user id'),
  body('role').optional().isIn(Object.values(ROLES)).withMessage('Invalid role'),
  body('status').optional().isIn(Object.values(USER_STATUS)).withMessage('Invalid status'),
  body().custom((value) => {
    if (!value.role && !value.status) {
      throw new Error('At least one of role or status must be provided');
    }

    return true;
  })
];

module.exports = {
  updateUserValidator
};
