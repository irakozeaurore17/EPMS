const mongoose = require('mongoose');

const serviceRecordSchema = new mongoose.Schema({
  carId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: [true, 'Car is required'],
  },
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: [true, 'Service is required'],
  },
  serviceDate: {
    type: Date,
    required: [true, 'Service date is required'],
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model('ServiceRecord', serviceRecordSchema);
