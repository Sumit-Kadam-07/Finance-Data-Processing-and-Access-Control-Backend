const express = require('express');
const {
  createRecord,
  getRecords,
  updateRecord,
  deleteRecord
} = require('../controllers/record.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');
const validate = require('../middleware/validate.middleware');
const {
  createRecordValidator,
  updateRecordValidator,
  recordQueryValidator,
  recordIdValidator
} = require('../validators/record.validator');
const { ROLES } = require('../utils/constants');

const router = express.Router();

/**
 * @swagger
 * /records:
 *   get:
 *     summary: Get financial records with filtering, search, and pagination
 *     tags: [Records]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Records fetched successfully
 *   post:
 *     summary: Create a financial record
 *     tags: [Records]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Record created successfully
 */
router
  .route('/')
  .get(authenticate, recordQueryValidator, validate, getRecords)
  .post(authenticate, authorize(ROLES.ADMIN), createRecordValidator, validate, createRecord);

/**
 * @swagger
 * /records/{id}:
 *   patch:
 *     summary: Update a financial record
 *     tags: [Records]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Record updated successfully
 *   delete:
 *     summary: Soft delete a financial record
 *     tags: [Records]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Record deleted successfully
 */
router
  .route('/:id')
  .patch(authenticate, authorize(ROLES.ADMIN), updateRecordValidator, validate, updateRecord)
  .delete(authenticate, authorize(ROLES.ADMIN), recordIdValidator, validate, deleteRecord);

module.exports = router;
