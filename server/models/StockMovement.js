const mongoose = require('mongoose');

const stockMovementSchema = new mongoose.Schema(
  {
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Batch',
      required: true
    },
    type: {
      type: String,
      enum: ['IN', 'OUT'],
      required: true
    },
    quantityDelta: {
      type: Number,
      required: true,
      min: [1, 'Quantity delta must be at least 1']
    },
    reason: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('StockMovement', stockMovementSchema);