const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  serviceCode: {
    type: String,
    required: [true, 'Service code is required'],
    unique: true,
    trim: true,
    uppercase: true,
  },
  serviceName: { type: String, 
    required: [true, 'Service name is required'],
     trim: true 
    },
  servicePrice: {
    type: Number,
    required: [true, 'Service price is required'],
    min: [0, 'Price cannot be negative'],
  },
  serviceDescription: { type: String, trim: true, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
