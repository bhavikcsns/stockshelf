const { body, param, query } = require('express-validator');

const idParam = [param('id').isMongoId().withMessage('Invalid batch id')];

const required = (field, label) => body(field).trim().notEmpty().withMessage(`${label} is required`);
const optional = (field) => body(field).optional();

const priceAndLevels = (opt) => [
  (opt ? optional('unitPrice') : body('unitPrice'))
    .isFloat({ min: 0 }).withMessage('Unit price must be a number of 0 or more').toFloat(),
  (opt ? optional('reorderLevel') : body('reorderLevel').default(5))
    .isInt({ min: 0 }).withMessage('Reorder level must be a whole number of 0 or more').toInt(),
  (opt ? optional('expiryDate') : body('expiryDate'))
    .isISO8601().withMessage('Expiry date must be a valid date').toDate()
];

const createBatchRules = [
  required('sku', 'SKU'),
  required('name', 'Item name'),
  required('category', 'Category'),
  required('batchCode', 'Batch code'),
  body('supplier').optional().trim(),
  body('quantity').default(0)
    .isInt({ min: 0 }).withMessage('Quantity must be a whole number of 0 or more').toInt(),
  ...priceAndLevels(false)
];

// Quantity is deliberately not editable here: it only changes through stock movements,
// so every change appears in the audit log.
const updateBatchRules = [
  ...idParam,
  body('quantity').not().exists().withMessage('Change quantity by recording a stock movement'),
  optional('sku').trim().notEmpty().withMessage('SKU cannot be empty'),
  optional('name').trim().notEmpty().withMessage('Item name cannot be empty'),
  optional('category').trim().notEmpty().withMessage('Category cannot be empty'),
  optional('batchCode').trim().notEmpty().withMessage('Batch code cannot be empty'),
  body('supplier').optional().trim(),
  ...priceAndLevels(true)
];

const movementRules = [
  ...idParam,
  body('type').isIn(['IN', 'OUT']).withMessage("Movement type must be 'IN' or 'OUT'"),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be a whole number of 1 or more').toInt(),
  body('reason').optional().trim().isLength({ max: 200 }).withMessage('Reason must be at most 200 characters')
];

const listRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be 1 or more').toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be between 1 and 100').toInt(),
  query('expiryStatus').optional().isIn(['all', 'ok', 'expiring-soon', 'expired'])
    .withMessage('expiryStatus must be all, ok, expiring-soon or expired'),
  query('sort').optional().isIn(['expiryDate', '-expiryDate', 'name', '-name', 'quantity', '-quantity', '-createdAt'])
    .withMessage('Unsupported sort field')
];

module.exports = { idParam, createBatchRules, updateBatchRules, movementRules, listRules };
