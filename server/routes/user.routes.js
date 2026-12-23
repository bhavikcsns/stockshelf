const express = require('express');
const { param, body } = require('express-validator');
const { listUsers, updateRole, rejectUser } = require('../controllers/user.controller');
const { ROLES } = require('../models/User');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('manager')); // only managers can manage users

router.get('/', listUsers);
router.patch(
  '/:id/role',
  param('id').isMongoId().withMessage('Invalid user id'),
  body('role').isIn(ROLES).withMessage(`Role must be one of: ${ROLES.join(', ')}`),
  validate,
  updateRole
);
router.delete('/:id', param('id').isMongoId().withMessage('Invalid user id'), validate, rejectUser);

module.exports = router;
