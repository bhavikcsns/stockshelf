const express = require('express');
const {
  getBatches,
  createBatch,
  recordMovement,
  deleteBatch,
  getMovements
} = require('../controllers/inventory.controller');
const { requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/batches', getBatches);
router.post('/batches', createBatch);
router.patch('/batches/:id/movement', recordMovement);
router.delete('/batches/:id', requireRole('store_manager'), deleteBatch);
router.get('/movements', getMovements);

module.exports = router;
