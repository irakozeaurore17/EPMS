const Car = require('../models/car');

// GET all cars
const getCars = async (req, res) => {
  try {
    const cars = await Car.find().sort({ createdAt: -1 });
    res.json(cars);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST create car
const createCar = async (req, res) => {
  try {
    const { plateNumber, type, model, manufacturingYear, driverPhone, mechanicName } = req.body;
    if (!plateNumber || !type || !model || !manufacturingYear || !driverPhone || !mechanicName)
      return res.status(400).json({ message: 'All fields are required' });

    const car = await Car.create({ plateNumber, type, model, manufacturingYear, driverPhone, mechanicName });
    res.status(201).json(car);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Plate number already exists' });
    res.status(400).json({ message: err.message });
  }
};

// PUT update car
const updateCar = async (req, res) => {
  try {
    const car = await Car.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!car) return res.status(404).json({ message: 'Car not found' });
    res.json(car);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Plate number already exists' });
    res.status(400).json({ message: err.message });
  }
};

// DELETE car
const deleteCar = async (req, res) => {
  try {
    const car = await Car.findByIdAndDelete(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    res.json({ message: 'Car deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getCars, createCar, updateCar, deleteCar };
