const express = require('express');
const router = express.Router();
const {
    createPayment,
    getAllPayments,
    getPayment,
    getBill
} = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getAllPayments)
    .post(protect, createPayment);

router.get('/bill/:servicePackageId', protect, getBill);

router.route('/:id')
    .get(protect, getPayment);

module.exports = router;