const express = require('express');
const router = express.Router();
const {
    createPackage,
    getAllPackages,
    getPackage,
    updatePackage,
    deletePackage
} = require('../controllers/packageController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getAllPackages)
    .post(protect, createPackage);

router.route('/:id')
    .get(protect, getPackage)
    .put(protect, updatePackage)
    .delete(protect, deletePackage);

module.exports = router;