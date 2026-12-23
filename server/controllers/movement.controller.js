const StockMovement = require('../models/StockMovement');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/movements?type=&page=&limit=
exports.listMovements = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 15));
  const filter = {};
  if (['IN', 'OUT'].includes(req.query.type)) filter.type = req.query.type;

  const [movements, total] = await Promise.all([
    StockMovement.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('batch', 'sku name batchCode category expiryDate quantity reorderLevel')
      .populate('performedBy', 'name role'),
    StockMovement.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    data: movements,
    pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) }
  });
});
