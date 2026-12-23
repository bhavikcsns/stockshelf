const Batch = require('../models/Batch');
const StockMovement = require('../models/StockMovement');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

const { EXPIRING_SOON_DAYS, MS_PER_DAY } = Batch;

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Builds the MongoDB filter from the query string so filtering happens in the database.
function buildFilter({ search, category, expiryStatus, lowStock }) {
  const filter = {};
  const now = new Date();
  const soon = new Date(now.getTime() + EXPIRING_SOON_DAYS * MS_PER_DAY);

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: regex }, { sku: regex }, { batchCode: regex }, { supplier: regex }];
  }
  if (category && category !== 'all') filter.category = category;

  if (expiryStatus === 'expired') filter.expiryDate = { $lte: now };
  if (expiryStatus === 'expiring-soon') filter.expiryDate = { $gt: now, $lte: soon };
  if (expiryStatus === 'ok') filter.expiryDate = { $gt: soon };

  if (lowStock === 'true') filter.$expr = { $lte: ['$quantity', '$reorderLevel'] };

  return filter;
}

async function findBatchOr404(id) {
  const batch = await Batch.findById(id).populate('createdBy', 'name email');
  if (!batch) throw new HttpError(404, 'Batch not found');
  return batch;
}

// GET /api/batches?search=&category=&expiryStatus=&lowStock=&sort=&page=&limit=
exports.listBatches = asyncHandler(async (req, res) => {
  const page = req.query.page || 1;
  const limit = req.query.limit || 10;
  const sort = req.query.sort || 'expiryDate';
  const filter = buildFilter(req.query);

  const [batches, total] = await Promise.all([
    Batch.find(filter)
      .sort(`${sort} _id`)
      .skip((page - 1) * limit)
      .limit(limit),
    Batch.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    data: batches,
    pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) }
  });
});

// GET /api/batches/stats — dashboard numbers, worked out by a MongoDB aggregation.
exports.getStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const soon = new Date(now.getTime() + EXPIRING_SOON_DAYS * MS_PER_DAY);

  const [result] = await Batch.aggregate([
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: null,
              totalBatches: { $sum: 1 },
              totalUnits: { $sum: '$quantity' },
              inventoryValue: { $sum: { $multiply: ['$quantity', '$unitPrice'] } },
              lowStockCount: { $sum: { $cond: [{ $lte: ['$quantity', '$reorderLevel'] }, 1, 0] } },
              expiredCount: { $sum: { $cond: [{ $lte: ['$expiryDate', now] }, 1, 0] } },
              expiringSoonCount: {
                $sum: {
                  $cond: [{ $and: [{ $gt: ['$expiryDate', now] }, { $lte: ['$expiryDate', soon] }] }, 1, 0]
                }
              }
            }
          }
        ],
        byCategory: [
          {
            $group: {
              _id: '$category',
              value: { $sum: { $multiply: ['$quantity', '$unitPrice'] } },
              units: { $sum: '$quantity' }
            }
          },
          { $sort: { value: -1 } }
        ]
      }
    }
  ]);

  const totals = result.totals[0] || {
    totalBatches: 0,
    totalUnits: 0,
    inventoryValue: 0,
    lowStockCount: 0,
    expiredCount: 0,
    expiringSoonCount: 0
  };
  delete totals._id;
  totals.inventoryValue = Math.round(totals.inventoryValue * 100) / 100;

  res.status(200).json({
    success: true,
    data: {
      ...totals,
      byCategory: result.byCategory.map((c) => ({ category: c._id, value: c.value, units: c.units }))
    }
  });
});

// GET /api/batches/categories — distinct categories for the filter dropdown.
exports.listCategories = asyncHandler(async (req, res) => {
  const categories = await Batch.distinct('category');
  res.status(200).json({ success: true, data: categories.sort() });
});

// GET /api/batches/:id — one batch with its movement history.
exports.getBatch = asyncHandler(async (req, res) => {
  const batch = await findBatchOr404(req.params.id);
  const movements = await StockMovement.find({ batch: batch._id })
    .sort({ createdAt: -1 })
    .populate('performedBy', 'name role');

  res.status(200).json({ success: true, data: { batch, movements } });
});

// POST /api/batches
exports.createBatch = asyncHandler(async (req, res) => {
  const { sku, name, category, batchCode, supplier, quantity, unitPrice, reorderLevel, expiryDate } = req.body;

  const batch = await Batch.create({
    sku,
    name,
    category,
    batchCode,
    supplier,
    quantity,
    unitPrice,
    reorderLevel,
    expiryDate,
    createdBy: req.user._id
  });

  if (quantity > 0) {
    await StockMovement.create({
      batch: batch._id,
      type: 'IN',
      quantity,
      balanceAfter: quantity,
      reason: 'Opening stock',
      performedBy: req.user._id
    });
  }

  res.status(201).json({ success: true, data: batch });
});

// PUT /api/batches/:id — edit details (not quantity).
exports.updateBatch = asyncHandler(async (req, res) => {
  const allowed = ['sku', 'name', 'category', 'batchCode', 'supplier', 'unitPrice', 'reorderLevel', 'expiryDate'];
  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const batch = await Batch.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true
  });
  if (!batch) throw new HttpError(404, 'Batch not found');

  res.status(200).json({ success: true, data: batch });
});

// DELETE /api/batches/:id — managers only (enforced in the route).
exports.deleteBatch = asyncHandler(async (req, res) => {
  const batch = await Batch.findByIdAndDelete(req.params.id);
  if (!batch) throw new HttpError(404, 'Batch not found');

  await StockMovement.deleteMany({ batch: batch._id });
  res.status(200).json({ success: true, message: 'Batch and its movement history deleted', data: { id: batch._id } });
});

// PATCH /api/batches/:id/movement — stock IN or OUT.
exports.recordMovement = asyncHandler(async (req, res) => {
  const { type, quantity, reason } = req.body;
  const change = type === 'IN' ? quantity : -quantity;

  // One atomic update: for OUT it only matches if enough stock is left,
  // so two clerks cannot both take the last units.
  const condition = { _id: req.params.id };
  if (type === 'OUT') condition.quantity = { $gte: quantity };

  const batch = await Batch.findOneAndUpdate(condition, { $inc: { quantity: change } }, { new: true });

  if (!batch) {
    const existing = await Batch.findById(req.params.id);
    if (!existing) throw new HttpError(404, 'Batch not found');
    throw new HttpError(400, `Not enough stock: only ${existing.quantity} units available`);
  }

  const movement = await StockMovement.create({
    batch: batch._id,
    type,
    quantity,
    balanceAfter: batch.quantity,
    reason: reason || (type === 'IN' ? 'Stock received' : 'Stock issued'),
    performedBy: req.user._id
  });

  res.status(201).json({ success: true, data: { batch, movement } });
});
