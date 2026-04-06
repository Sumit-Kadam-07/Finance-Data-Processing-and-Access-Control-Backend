const express = require('express');
const { getSummary } = require('../controllers/dashboard.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');
const validate = require('../middleware/validate.middleware');
const { recordQueryValidator } = require('../validators/record.validator');
const { ROLES } = require('../utils/constants');

const router = express.Router();

/**
 * @swagger
 * /dashboard/summary:
 *   get:
 *     summary: Get dashboard summary analytics
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Summary fetched successfully
 */
router.get(
  '/summary',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.ANALYST),
  recordQueryValidator,
  validate,
  getSummary
);

module.exports = router;
