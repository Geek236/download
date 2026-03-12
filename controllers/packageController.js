const Package = require('../models/Package');


exports.createPackage = async (req, res) => {
    try {
        const { packageNumber, packageName, packageDescription, packagePrice } = req.body;

        if (!packageNumber || !packageName || !packageDescription || !packagePrice) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const existingPackage = await Package.findOne({ packageNumber });
        if (existingPackage) {
            return res.status(400).json({
                success: false,
                message: 'Package with this number already exists'
            });
        }

        const newPackage = await Package.create({
            packageNumber,
            packageName,
            packageDescription,
            packagePrice: Number(packagePrice)
        });

        res.status(201).json({
            success: true,
            message: 'Package created successfully',
            data: newPackage
        });
    } catch (error) {
        console.error('Create package error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating package',
            error: error.message
        });
    }
};

exports.getAllPackages = async (req, res) => {
    try {
        const packages = await Package.find().sort({ packagePrice: 1 });
        res.status(200).json({
            success: true,
            count: packages.length,
            data: packages
        });
    } catch (error) {
        console.error('Get all packages error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching packages',
            error: error.message
        });
    }
};


exports.getPackage = async (req, res) => {
    try {
        const pkg = await Package.findById(req.params.id);
        if (!pkg) {
            return res.status(404).json({
                success: false,
                message: 'Package not found'
            });
        }
        res.status(200).json({
            success: true,
            data: pkg
        });
    } catch (error) {
        console.error('Get package error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching package',
            error: error.message
        });
    }
};

// @desc    Update package
// @route   PUT /api/packages/:id
// @access  Private
exports.updatePackage = async (req, res) => {
    try {
        const pkg = await Package.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!pkg) {
            return res.status(404).json({
                success: false,
                message: 'Package not found'
            });
        }
        res.status(200).json({
            success: true,
            message: 'Package updated successfully',
            data: pkg
        });
    } catch (error) {
        console.error('Update package error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating package',
            error: error.message
        });
    }
};


exports.deletePackage = async (req, res) => {
    try {
        const pkg = await Package.findByIdAndDelete(req.params.id);
        if (!pkg) {
            return res.status(404).json({
                success: false,
                message: 'Package not found'
            });
        }
        res.status(200).json({
            success: true,
            message: 'Package deleted successfully'
        });
    } catch (error) {
        console.error('Delete package error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting package',
            error: error.message
        });
    }
};