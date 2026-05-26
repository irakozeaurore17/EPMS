const Mechanic = require('../models/mechanic');

const getMechanics = async (req, res) => {
  try {
    const mechanics = await Mechanic.find().sort({ mechanicName: 1 });
    res.json(mechanics);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createMechanic = async (req, res) => {
  try {
    const { mechanicName, phone, specialization } = req.body;
    if (!mechanicName || !phone)
      return res.status(400).json({ message: 'mechanicName and phone are required' });
    const mechanic = await Mechanic.create({ mechanicName, phone, specialization });
    res.status(201).json(mechanic);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = { getMechanics, createMechanic };
