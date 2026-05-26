const express = require('express');
const router = express.Router();
const { getServices, createService } = require('../controller/serviceController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getServices);
router.post('/', createService);

module.exports = router;
