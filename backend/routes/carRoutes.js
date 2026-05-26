const express = require('express');
const router = express.Router();
const { getCars, createCar, updateCar, deleteCar } = require('../controller/carController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getCars);
router.post('/', createCar);
router.put('/:id', updateCar);
router.delete('/:id', deleteCar);

module.exports = router;
