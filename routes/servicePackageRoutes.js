const express = require('express');
const router = express.Router();
const {
    createServicePackage,
    getAllServicePackages,
    getServicePackage,
    updateServicePackage,
    deleteServicePackage
} = require('../controllers/servicePackageController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getAllServicePackages)
    .post(protect, createServicePackage);

router.route('/:id')
    .get(protect, getServicePackage)
    .put(protect, updateServicePackage)
    .delete(protect, deleteServicePackage);

module.exports = router;