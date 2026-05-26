const express = require('express');
const router = express.Router();
const { getPayments, createPayment } = require('../controller/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getPayments);
router.post('/', createPayment);

module.exports = router;
