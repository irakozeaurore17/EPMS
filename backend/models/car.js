const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  plateNumber: {
    type: String,
    required: [true, 'Plate number is required'],
    unique: true,
    trim: true,
    uppercase: true,
    match: [/^R[A-Z]{2}\s?\d{3}\s?[A-Z]$/, 'Enter a valid Rwandan plate (e.g. RAB 123 A)'],
  },
  type: { type: String, required: [true, 'Car type is required'], trim: true },
  model: { type: String, required: [true, 'Car model is required'], trim: true },
  manufacturingYear: {
    type: Number,
    required: [true, 'Manufacturing year is required'],
    min: [1900, 'Year too old'],
    max: [new Date().getFullYear(), 'Year cannot be in the future'],
  },
  driverPhone: {
    type: String,
    required: [true, 'Driver phone is required'],
    match: [/^(\+?250|0)?7[2389]\d{7}$/, 'Enter a valid Rwandan phone number'],
  },
  mechanicName: {
    type: String,
    required: [true, 'Mechanic name is required'],
    trim: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Car', carSchema);
