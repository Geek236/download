const Car = require('../models/Car');


exports.createCar = async (req, res) => {
    try {
        const { plateNumber, carType, carSize, driverName, phoneNumber } = req.body;

     
        if (!plateNumber || !carType || !driverName || !phoneNumber) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        
        const existingCar = await Car.findOne({ 
            plateNumber: plateNumber.toUpperCase().trim() 
        });
        
        if (existingCar) {
            return res.status(400).json({
                success: false,
                message: 'Car with this plate number already exists'
            });
        }

        const car = await Car.create({
            plateNumber: plateNumber.toUpperCase().trim(),
            carType: carType.trim(),
            carSize: carSize || 'Medium',
            driverName: driverName.trim(),
            phoneNumber: phoneNumber.trim()
        });

        res.status(201).json({
            success: true,
            message: 'Car registered successfully',
            data: car
        });
    } catch (error) {
        console.error('Create car error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating car',
            error: error.message
        });
    }
};


exports.getAllCars = async (req, res) => {
    try {
        const cars = await Car.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: cars.length,
            data: cars
        });
    } catch (error) {
        console.error('Get all cars error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching cars',
            error: error.message
        });
    }
};

exports.getCar = async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) {
            return res.status(404).json({
                success: false,
                message: 'Car not found'
            });
        }
        res.status(200).json({
            success: true,
            data: car
        });
    } catch (error) {
        console.error('Get car error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching car',
            error: error.message
        });
    }
};


exports.updateCar = async (req, res) => {
    try {
        const car = await Car.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!car) {
            return res.status(404).json({
                success: false,
                message: 'Car not found'
            });
        }
        res.status(200).json({
            success: true,
            message: 'Car updated successfully',
            data: car
        });
    } catch (error) {
        console.error('Update car error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating car',
            error: error.message
        });
    }
};


exports.deleteCar = async (req, res) => {
    try {
        const car = await Car.findByIdAndDelete(req.params.id);
        if (!car) {
            return res.status(404).json({
                success: false,
                message: 'Car not found'
            });
        }
        res.status(200).json({
            success: true,
            message: 'Car deleted successfully'
        });
    } catch (error) {
        console.error('Delete car error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting car',
            error: error.message
        });
    }
};