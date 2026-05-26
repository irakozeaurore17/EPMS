const Payment = require('../models/payment');
const ServiceRecord = require('../models/serviceRecord');
const Service = require('../models/service');

// Derive payment status from amountPaid vs servicePrice
function deriveStatus(amountPaid, servicePrice) {
  if (amountPaid <= 0)                  return 'Unpaid';
  if (amountPaid >= servicePrice)       return 'Paid';
  return 'Partial';
}

// GET all payments
const getPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate({
        path: 'serviceRecordId',
        populate: [
          { path: 'carId',     select: 'plateNumber' },
          { path: 'serviceId', select: 'serviceName servicePrice' },
        ],
      })
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST create payment
const createPayment = async (req, res) => {
  try {
    const { serviceRecordId, amountPaid, paymentDate, receivedBy } = req.body;

    if (!serviceRecordId || amountPaid === undefined || !receivedBy)
      return res.status(400).json({ message: 'serviceRecordId, amountPaid and receivedBy are required' });

    const record = await ServiceRecord.findById(serviceRecordId).populate('serviceId', 'servicePrice');
    if (!record) return res.status(404).json({ message: 'Service record not found' });

    const servicePrice = record.serviceId?.servicePrice ?? 0;
    const paid = Number(amountPaid);

    if (paid < 0)
      return res.status(400).json({ message: 'Amount paid cannot be negative' });
    if (paid > servicePrice)
      return res.status(400).json({ message: `Amount paid cannot exceed service price of ${servicePrice} RWF` });

    const paymentStatus = deriveStatus(paid, servicePrice);

    const payment = await Payment.create({
      serviceRecordId,
      amountPaid: paid,
      paymentStatus,
      paymentDate: paymentDate || new Date(),
      receivedBy,
    });

    res.status(201).json(payment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = { getPayments, createPayment };
