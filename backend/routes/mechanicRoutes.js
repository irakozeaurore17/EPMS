const express = require('express');
const router = express.Router();
const { getMechanics, createMechanic } = require('../controller/mechanicController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getMechanics);
router.post('/', createMechanic);

module.exports = router;
