const ServicePackage = require('../models/ServicePackage');
const Car = require('../models/Car');
const Package = require('../models/Package');

const generateRecordNumber = () => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `SRV-${timestamp}-${random}`;
};


exports.createServicePackage = async (req, res) => {
    try {
        const { carId, packageId, serviceDate } = req.body;

        if (!carId || !packageId) {
            return res.status(400).json({
                success: false,
                message: 'Please provide car and package'
            });
        }

        
        const car = await Car.findById(carId);
        if (!car) {
            return res.status(404).json({
                success: false,
                message: 'Car not found'
            });
        }

       
        const pkg = await Package.findById(packageId);
        if (!pkg) {
            return res.status(404).json({
                success: false,
                message: 'Package not found'
            });
        }

        const servicePackage = await ServicePackage.create({
            recordNumber: generateRecordNumber(),
            serviceDate: serviceDate || new Date(),
            car: carId,
            package: packageId,
            status: 'pending'
        });

       
        const populatedService = await ServicePackage.findById(servicePackage._id)
            .populate('car')
            .populate('package');

        res.status(201).json({
            success: true,
            message: 'Service package created successfully',
            data: populatedService
        });
    } catch (error) {
        console.error('Create service package error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating service package',
            error: error.message
        });
    }
};


exports.getAllServicePackages = async (req, res) => {
    try {
        const servicePackages = await ServicePackage.find()
            .populate('car')
            .populate('package')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: servicePackages.length,
            data: servicePackages
        });
    } catch (error) {
        console.error('Get all service packages error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching service packages',
            error: error.message
        });
    }
};


exports.getServicePackage = async (req, res) => {
    try {
        const servicePackage = await ServicePackage.findById(req.params.id)
            .populate('car')
            .populate('package');

        if (!servicePackage) {
            return res.status(404).json({
                success: false,
                message: 'Service package not found'
            });
        }

        res.status(200).json({
            success: true,
            data: servicePackage
        });
    } catch (error) {
        console.error('Get service package error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching service package',
            error: error.message
        });
    }
};

exports.updateServicePackage = async (req, res) => {
    try {
        const { carId, packageId, serviceDate, status } = req.body;
        
        const updateData = {};
        if (carId) updateData.car = carId;
        if (packageId) updateData.package = packageId;
        if (serviceDate) updateData.serviceDate = serviceDate;
        if (status) updateData.status = status;

        const servicePackage = await ServicePackage.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).populate('car').populate('package');

        if (!servicePackage) {
            return res.status(404).json({
                success: false,
                message: 'Service package not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Service package updated successfully',
            data: servicePackage
        });
    } catch (error) {
        console.error('Update service package error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating service package',
            error: error.message
        });
    }
};


exports.deleteServicePackage = async (req, res) => {
    try {
        const servicePackage = await ServicePackage.findByIdAndDelete(req.params.id);
        
        if (!servicePackage) {
            return res.status(404).json({
                success: false,
                message: 'Service package not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Service package deleted successfully'
        });
    } catch (error) {
        console.error('Delete service package error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting service package',
            error: error.message
        });
    }
};