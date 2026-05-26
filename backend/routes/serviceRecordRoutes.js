const express = require('express');
const router = express.Router();
const {
  getServiceRecords,
  getServiceRecord,
  createServiceRecord,
  updateServiceRecord,
  deleteServiceRecord,
} = require('../controller/serviceRecordController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getServiceRecords);
router.get('/:id', getServiceRecord);
router.post('/', createServiceRecord);
router.put('/:id', updateServiceRecord);
router.delete('/:id', deleteServiceRecord);

module.exports = router;
