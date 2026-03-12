const Payment = require('../models/Payment');
const ServicePackage = require('../models/ServicePackage');
const Car = require('../models/Car');


exports.getDailyReport = async (req, res) => {
    try {
        const { date } = req.query;
        
        
        let reportDate = new Date();
        if (date) {
            reportDate = new Date(date);
        }
        
        const startOfDay = new Date(reportDate);
        startOfDay.setHours(0, 0, 0, 0);
        
        const endOfDay = new Date(reportDate);
        endOfDay.setHours(23, 59, 59, 999);

        const payments = await Payment.find({
            paymentDate: {
                $gte: startOfDay,
                $lte: endOfDay
            }
        }).populate({
            path: 'servicePackage',
            populate: [
                { path: 'car' },
                { path: 'package' }
            ]
        }).sort({ paymentDate: -1 });

        const report = payments.map(payment => ({
            plateNumber: payment.servicePackage?.car?.plateNumber || 'N/A',
            packageName: payment.servicePackage?.package?.packageName || 'N/A',
            packageDescription: payment.servicePackage?.package?.packageDescription || 'N/A',
            amountPaid: payment.amountPaid || 0,
            paymentDate: payment.paymentDate
        }));

        const totalAmount = payments.reduce((sum, payment) => sum + (payment.amountPaid || 0), 0);

        res.status(200).json({
            success: true,
            reportDate: startOfDay,
            count: report.length,
            totalAmount,
            data: report
        });
    } catch (error) {
        console.error('Get daily report error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating daily report',
            error: error.message
        });
    }
};


exports.getSummaryReport = async (req, res) => {
    try {
       
        const totalPayments = await Payment.countDocuments();
        const totalServices = await ServicePackage.countDocuments();
        const totalCars = await Car.countDocuments();

        
        const revenueResult = await Payment.aggregate([
            { $group: { _id: null, total: { $sum: '$amountPaid' } } }
        ]);
        const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

        // Revenue by package
        let revenueByPackage = [];
        try {
            revenueByPackage = await Payment.aggregate([
                {
                    $lookup: {
                        from: 'servicepackages',
                        localField: 'servicePackage',
                        foreignField: '_id',
                        as: 'service'
                    }
                },
                { $unwind: { path: '$service', preserveNullAndEmptyArrays: true } },
                {
                    $lookup: {
                        from: 'packages',
                        localField: 'service.package',
                        foreignField: '_id',
                        as: 'packageInfo'
                    }
                },
                { $unwind: { path: '$packageInfo', preserveNullAndEmptyArrays: true } },
                {
                    $group: {
                        _id: '$packageInfo.packageName',
                        totalRevenue: { $sum: '$amountPaid' },
                        count: { $sum: 1 }
                    }
                },
                { $match: { _id: { $ne: null } } }
            ]);
        } catch (aggError) {
            console.error('Aggregation error:', aggError);
        }

        res.status(200).json({
            success: true,
            data: {
                totalPayments,
                totalCars,
                totalServices,
                totalRevenue,
                revenueByPackage
            }
        });
    } catch (error) {
        console.error('Get summary report error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating summary report',
            error: error.message
        });
    }
};