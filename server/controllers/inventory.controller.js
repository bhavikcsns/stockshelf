const mongoose = require('mongoose');
const Batch = require('../models/Batch');
const StockMovement = require('../models/StockMovement');

const EXPIRING_SOON_DAYS = 7;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

function enrichBatch(batchDoc) {
  const batch = batchDoc.toObject ? batchDoc.toObject() : { ...batchDoc };
  const now = new Date();
  const expiry = new Date(batch.expiryDate);
  const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / MS_PER_DAY);

  let expiryStatus = 'ok';
  if (expiry.getTime() <= now.getTime()) {
    expiryStatus = 'expired';
  } else if (daysUntilExpiry <= EXPIRING_SOON_DAYS) {
    expiryStatus = 'expiring-soon';
  }

  const isLowStock = batch.quantity <= batch.reorderLevel;

  return {
    ...batch,
    daysUntilExpiry,
    expiryStatus,
    isLowStock
  };
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

exports.getBatches = async (req, res, next) => {
  try {
    const { search = '', category = '', lowStock = '', expiryStatus = '' } = req.query;
    const filter = {};

    if (category.trim() && category.toLowerCase() !== 'all') {
      filter.category = category.trim();
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { sku: regex }, { batchCode: regex }];
    }

    const rawBatches = await Batch.find(filter).sort({ expiryDate: 1, createdAt: -1 });
    let batches = rawBatches.map(enrichBatch);

    const summary = {
      totalBatches: batches.length,
      totalUnits: batches.reduce((sum, b) => sum + b.quantity, 0),
      inventoryValue: Number(
        batches.reduce((sum, b) => sum + b.quantity * b.unitPrice, 0).toFixed(2)
      ),
      lowStockCount: batches.filter((b) => b.isLowStock).length,
      expiringSoonCount: batches.filter((b) => b.expiryStatus === 'expiring-soon').length,
      expiredCount: batches.filter((b) => b.expiryStatus === 'expired').length
    };

    if (lowStock === 'true') {
      batches = batches.filter((b) => b.isLowStock);
    }

    if (expiryStatus && expiryStatus !== 'all') {
      batches = batches.filter((b) => b.expiryStatus === expiryStatus);
    }

    return res.status(200).json({
      success: true,
      summary,
      count: batches.length,
      data: batches
    });
  } catch (err) {
    next(err);
  }
};

exports.createBatch = async (req, res, next) => {
  try {
    const {
      sku,
      name,
      category,
      batchCode,
      quantity = 0,
      unitPrice,
      reorderLevel = 5,
      expiryDate
    } = req.body || {};

    const parsedQty = Number(quantity);
    const parsedPrice = Number(unitPrice);
    const parsedReorder = Number(reorderLevel);

    if (!Number.isFinite(parsedQty) || parsedQty < 0) {
      return res.status(400).json({ success: false, message: 'Quantity must be a non-negative number' });
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ success: false, message: 'Unit price must be a non-negative number' });
    }
    if (!Number.isFinite(parsedReorder) || parsedReorder < 0) {
      return res.status(400).json({ success: false, message: 'Reorder level must be a non-negative number' });
    }

    const batch = await Batch.create({
      sku,
      name,
      category,
      batchCode,
      quantity: parsedQty,
      unitPrice: parsedPrice,
      reorderLevel: parsedReorder,
      expiryDate
    });

    if (parsedQty > 0) {
      await StockMovement.create({
        batchId: batch._id,
        type: 'IN',
        quantityDelta: parsedQty,
        reason: 'Initial batch stock'
      });
    }

    return res.status(201).json({
      success: true,
      data: enrichBatch(batch)
    });
  } catch (err) {
    next(err);
  }
};

exports.recordMovement = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid batch ID' });
    }

    const { type, quantityDelta, reason = '' } = req.body || {};
    const delta = Number(quantityDelta);

    if (!['IN', 'OUT'].includes(type)) {
      return res.status(400).json({ success: false, message: "Movement type must be 'IN' or 'OUT'" });
    }
    if (!Number.isInteger(delta) || delta <= 0) {
      return res.status(400).json({ success: false, message: 'Quantity delta must be a positive integer' });
    }

    const batch = await Batch.findById(id);
    if (!batch) {
      return res.status(404).json({ success: false, message: 'Batch not found' });
    }

    if (type === 'OUT' && batch.quantity < delta) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock: available quantity is ${batch.quantity}, requested OUT is ${delta}`
      });
    }

    batch.quantity = type === 'IN' ? batch.quantity + delta : batch.quantity - delta;
    await batch.save();

    const movement = await StockMovement.create({
      batchId: batch._id,
      type,
      quantityDelta: delta,
      reason: String(reason).trim()
    });

    return res.status(201).json({
      success: true,
      data: {
        batch: enrichBatch(batch),
        movement
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteBatch = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid batch ID' });
    }

    const deleted = await Batch.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Batch not found' });
    }

    await StockMovement.deleteMany({ batchId: deleted._id });

    return res.status(200).json({
      success: true,
      message: 'Batch and associated movement logs deleted',
      data: { id: deleted._id }
    });
  } catch (err) {
    next(err);
  }
};

exports.getMovements = async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const movements = await StockMovement.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('batchId', 'sku name batchCode category expiryDate');

    return res.status(200).json({
      success: true,
      count: movements.length,
      data: movements
    });
  } catch (err) {
    next(err);
  }
};