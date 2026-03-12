const express = require('express');
const router = express.Router();
const {
    createCar,
    getAllCars,
    getCar,
    updateCar,
    deleteCar
} = require('../controllers/carController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getAllCars)
    .post(protect, createCar);

router.route('/:id')
    .get(protect, getCar)
    .put(protect, updateCar)
    .delete(protect, deleteCar);

module.exports = router;