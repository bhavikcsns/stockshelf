const express = require('express');
const c = require('../controllers/batch.controller');
const v = require('../validators/batch.validators');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const { STAFF } = require('../models/User');

const router = express.Router();

// Every batch route needs a logged-in, approved member of staff.
// Accounts waiting for approval ('pending') get 403.
router.use(protect, authorize(...STAFF));

router.get('/', v.listRules, validate, c.listBatches);
router.get('/stats', c.getStats);
router.get('/categories', c.listCategories);
router.get('/:id', v.idParam, validate, c.getBatch);

router.post('/', v.createBatchRules, validate, c.createBatch);
router.put('/:id', v.updateBatchRules, validate, c.updateBatch);
router.patch('/:id/movement', v.movementRules, validate, c.recordMovement);
router.delete('/:id', authorize('manager'), v.idParam, validate, c.deleteBatch);

module.exports = router;
