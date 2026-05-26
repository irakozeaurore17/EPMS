const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/authMiddleware');
const ServiceRecord = require('../models/serviceRecord');
const Payment       = require('../models/payment');

async function withPayment(r) {
  const payment = await Payment.findOne({ serviceRecordId: r._id }).sort({ createdAt: -1 });
  return {
    _id:           r._id,
    plateNumber:   r.carId?.plateNumber,
    serviceName:   r.serviceId?.serviceName,
    servicePrice:  r.serviceId?.servicePrice ?? 0,
    serviceDate:   r.serviceDate,
    amountPaid:    payment?.amountPaid    ?? 0,
    paymentStatus: payment?.paymentStatus ?? 'Unpaid',
    paymentDate:   payment?.paymentDate   ?? null,
    receivedBy:    payment?.receivedBy    ?? null,
  };
}

// GET /reports/bill/:id
router.get('/bill/:id', protect, async (req, res) => {
  try {
    const record = await ServiceRecord.findById(req.params.id)
      .populate('carId',     'plateNumber')
      .populate('serviceId', 'serviceName servicePrice');
    if (!record) return res.status(404).json({ message: 'Service record not found' });
    res.json(await withPayment(record));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /reports/daily?date=YYYY-MM-DD
router.get('/daily', protect, async (req, res) => {
  try {
    const { date } = req.query;
    const start = date ? new Date(date) : new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setHours(23, 59, 59, 999);
    const records = await ServiceRecord.find({ serviceDate: { $gte: start, $lte: end } })
      .populate('carId', 'plateNumber').populate('serviceId', 'serviceName servicePrice')
      .sort({ serviceDate: 1 });
    res.json(await Promise.all(records.map(withPayment)));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /reports/monthly?year=2025&month=5
router.get('/monthly', protect, async (req, res) => {
  try {
    const y = parseInt(req.query.year  || new Date().getFullYear());
    const m = parseInt(req.query.month || new Date().getMonth() + 1);
    const start = new Date(y, m - 1, 1, 0, 0, 0, 0);
    const end   = new Date(y, m,     0, 23, 59, 59, 999);
    const records = await ServiceRecord.find({ serviceDate: { $gte: start, $lte: end } })
      .populate('carId', 'plateNumber').populate('serviceId', 'serviceName servicePrice')
      .sort({ serviceDate: 1 });
    res.json(await Promise.all(records.map(withPayment)));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
