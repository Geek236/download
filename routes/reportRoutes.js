const express = require('express');
const router = express.Router();
const { getDailyReport, getSummaryReport } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.get('/daily', protect, getDailyReport);
router.get('/summary', protect, getSummaryReport);

module.exports = router;