const mongoose = require('mongoose');

const mechanicSchema = new mongoose.Schema({
  mechanicName:   { type: String, required: true, trim: true },
  phone:          { type: String, required: true },
  specialization: { type: String, default: 'General' },
}, { timestamps: true });

module.exports = mongoose.model('Mechanic', mechanicSchema);
