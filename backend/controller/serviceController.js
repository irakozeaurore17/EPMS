const mongoose = require('mongoose');
const Service = require('../models/service');

// Auto-generate next service code: SVC-001, SVC-002, ...
async function generateServiceCode() {
  const last = await Service.findOne({}, { serviceCode: 1 }).sort({ createdAt: -1 });
  if (!last || !last.serviceCode) return 'SVC-001';
  const match = last.serviceCode.match(/(\d+)$/);
  const next = match ? parseInt(match[1], 10) + 1 : 1;
  return `SVC-${String(next).padStart(3, '0')}`;
}

// GET all services
const getServices = async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: 1 });
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST create service
const createService = async (req, res) => {
  try {
    const { serviceName, servicePrice, serviceDescription } = req.body;
    if (!serviceName || servicePrice === undefined)
      return res.status(400).json({ message: 'serviceName and servicePrice are required' });

    const serviceCode = await generateServiceCode();
    const service = await Service.create({ serviceCode, serviceName, servicePrice, serviceDescription });
    res.status(201).json(service);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = { getServices, createService };
