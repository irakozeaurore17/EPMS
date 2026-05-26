const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  serviceRecordId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ServiceRecord',
    required: [true, 'Service record is required'],
  },
  amountPaid: {
    type: Number,
    required: [true, 'Amount paid is required'],
    min: [0, 'Amount cannot be negative'],
  },
  paymentStatus: {
    type: String,
    enum: ['Paid', 'Partial', 'Unpaid'],
    default: 'Unpaid',
  },
  paymentDate: {
    type: Date,
    required: [true, 'Payment date is required'],
    default: Date.now,
  },
  receivedBy: {
    type: String,
    required: [true, 'Received by is required'],
    trim: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
