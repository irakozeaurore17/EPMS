const ServiceRecord = require('../models/serviceRecord');
const Payment = require('../models/payment');

const getServiceRecords = async (req, res) => {
  try {
    const records = await ServiceRecord.find()
      .populate('carId', 'plateNumber type model')
      .populate('serviceId', 'serviceName servicePrice')
      .sort({ createdAt: -1 });
    const result = await Promise.all(records.map(async (r) => {
      const pay = await Payment.findOne({ serviceRecordId: r._id }).sort({ createdAt: -1 });
      return {
        _id: r._id, carId: r.carId, serviceId: r.serviceId,
        serviceDate: r.serviceDate, createdAt: r.createdAt,
        amountPaid: pay?.amountPaid ?? null,
        paymentStatus: pay?.paymentStatus ?? 'Unpaid',
        paymentDate: pay?.paymentDate ?? null,
      };
    }));
    res.json(result);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getServiceRecord = async (req, res) => {
  try {
    const r = await ServiceRecord.findById(req.params.id)
      .populate('carId', 'plateNumber type model driverPhone mechanicName')
      .populate('serviceId', 'serviceName servicePrice serviceDescription');
    if (!r) return res.status(404).json({ message: 'Record not found' });
    res.json(r);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const createServiceRecord = async (req, res) => {
  try {
    const { carId, serviceId, serviceDate } = req.body;
    if (!carId || !serviceId) return res.status(400).json({ message: 'carId and serviceId are required' });
    const record = await ServiceRecord.create({ carId, serviceId, serviceDate });
    res.status(201).json(record);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

const updateServiceRecord = async (req, res) => {
  try {
    const { carId, serviceId, serviceDate } = req.body;
    const record = await ServiceRecord.findByIdAndUpdate(
      req.params.id, { carId, serviceId, serviceDate }, { new: true, runValidators: true }
    );
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json(record);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

const deleteServiceRecord = async (req, res) => {
  try {
    const record = await ServiceRecord.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json({ message: 'Record deleted successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getServiceRecords, getServiceRecord, createServiceRecord, updateServiceRecord, deleteServiceRecord };
