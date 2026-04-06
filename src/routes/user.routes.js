const express = require('express');
const { getUsers, updateUser } = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');
const validate = require('../middleware/validate.middleware');
const { updateUserValidator } = require('../validators/user.validator');
const { ROLES } = require('../utils/constants');

const router = express.Router();

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Users fetched successfully
 */
router.get('/', authenticate, authorize(ROLES.ADMIN), getUsers);

/**
 * @swagger
 * /users/{id}:
 *   patch:
 *     summary: Update user role or status
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User updated successfully
 */
router.patch('/:id', authenticate, authorize(ROLES.ADMIN), updateUserValidator, validate, updateUser);

module.exports = router;
