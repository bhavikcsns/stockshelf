const mongoose = require('mongoose');

const EXPIRING_SOON_DAYS = 7;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

const batchSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      trim: true,
      uppercase: true
    },
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true
    },
    batchCode: {
      type: String,
      required: [true, 'Batch code is required'],
      trim: true,
      uppercase: true
    },
    supplier: {
      type: String,
      trim: true,
      default: ''
    },
    quantity: {
      type: Number,
      required: true,
      min: [0, 'Quantity cannot be negative'],
      default: 0
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price is required'],
      min: [0, 'Unit price cannot be negative']
    },
    reorderLevel: {
      type: Number,
      required: true,
      min: [0, 'Reorder level cannot be negative'],
      default: 5
    },
    expiryDate: {
      type: Date,
      required: [true, 'Expiry date is required']
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  { timestamps: true, id: false, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// The same batch code cannot be registered twice for one SKU.
batchSchema.index({ sku: 1, batchCode: 1 }, { unique: true });
batchSchema.index({ expiryDate: 1 });
batchSchema.index({ category: 1 });

batchSchema.virtual('daysUntilExpiry').get(function daysUntilExpiry() {
  if (!this.expiryDate) return null;
  return Math.ceil((this.expiryDate.getTime() - Date.now()) / MS_PER_DAY);
});

batchSchema.virtual('expiryStatus').get(function expiryStatus() {
  if (!this.expiryDate) return 'ok';
  if (this.expiryDate.getTime() <= Date.now()) return 'expired';
  if (this.daysUntilExpiry <= EXPIRING_SOON_DAYS) return 'expiring-soon';
  return 'ok';
});

batchSchema.virtual('isLowStock').get(function isLowStock() {
  return this.quantity <= this.reorderLevel;
});

module.exports = mongoose.model('Batch', batchSchema);
module.exports.EXPIRING_SOON_DAYS = EXPIRING_SOON_DAYS;
module.exports.MS_PER_DAY = MS_PER_DAY;
