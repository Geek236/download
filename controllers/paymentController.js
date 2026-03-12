const Payment = require('../models/Payment');
const ServicePackage = require('../models/ServicePackage');


const generatePaymentNumber = () => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `PAY-${timestamp}-${random}`;
};

exports.createPayment = async (req, res) => {
    try {
        const { servicePackageId, amountPaid, paymentMethod, paymentDate } = req.body;

        if (!servicePackageId || !amountPaid) {
            return res.status(400).json({
                success: false,
                message: 'Please provide service package and amount'
            });
        }

      
        const servicePackage = await ServicePackage.findById(servicePackageId)
            .populate('package');
            
        if (!servicePackage) {
            return res.status(404).json({
                success: false,
                message: 'Service package not found'
            });
        }

       
        const existingPayment = await Payment.findOne({ servicePackage: servicePackageId });
        if (existingPayment) {
            return res.status(400).json({
                success: false,
                message: 'Payment already exists for this service'
            });
        }

        const payment = await Payment.create({
            paymentNumber: generatePaymentNumber(),
            servicePackage: servicePackageId,
            amountPaid: Number(amountPaid),
            paymentMethod: paymentMethod || 'cash',
            paymentDate: paymentDate || new Date()
        });

        
        await ServicePackage.findByIdAndUpdate(servicePackageId, { status: 'paid' });

        const populatedPayment = await Payment.findById(payment._id)
            .populate({
                path: 'servicePackage',
                populate: [
                    { path: 'car' },
                    { path: 'package' }
                ]
            });

        res.status(201).json({
            success: true,
            message: 'Payment recorded successfully',
            data: populatedPayment
        });
    } catch (error) {
        console.error('Create payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating payment',
            error: error.message
        });
    }
};


exports.getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.find()
            .populate({
                path: 'servicePackage',
                populate: [
                    { path: 'car' },
                    { path: 'package' }
                ]
            })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: payments.length,
            data: payments
        });
    } catch (error) {
        console.error('Get all payments error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching payments',
            error: error.message
        });
    }
};


exports.getPayment = async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id)
            .populate({
                path: 'servicePackage',
                populate: [
                    { path: 'car' },
                    { path: 'package' }
                ]
            });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        res.status(200).json({
            success: true,
            data: payment
        });
    } catch (error) {
        console.error('Get payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching payment',
            error: error.message
        });
    }
};


exports.getBill = async (req, res) => {
    try {
        const servicePackage = await ServicePackage.findById(req.params.servicePackageId)
            .populate('car')
            .populate('package');

        if (!servicePackage) {
            return res.status(404).json({
                success: false,
                message: 'Service package not found'
            });
        }

        const payment = await Payment.findOne({ servicePackage: req.params.servicePackageId });

        const bill = {
            billDate: new Date(),
            companyName: 'SmartPark Car Wash',
            companyLocation: 'Rubavu District, Western Province, Rwanda',
            service: {
                recordNumber: servicePackage.recordNumber,
                serviceDate: servicePackage.serviceDate,
                status: servicePackage.status
            },
            car: {
                plateNumber: servicePackage.car?.plateNumber || 'N/A',
                carType: servicePackage.car?.carType || 'N/A',
                carSize: servicePackage.car?.carSize || 'N/A',
                driverName: servicePackage.car?.driverName || 'N/A',
                phoneNumber: servicePackage.car?.phoneNumber || 'N/A'
            },
            package: {
                name: servicePackage.package?.packageName || 'N/A',
                description: servicePackage.package?.packageDescription || 'N/A',
                price: servicePackage.package?.packagePrice || 0
            },
            payment: payment ? {
                paymentNumber: payment.paymentNumber,
                amountPaid: payment.amountPaid,
                paymentDate: payment.paymentDate,
                paymentMethod: payment.paymentMethod,
                status: 'Paid'
            } : {
                status: 'Unpaid',
                amountDue: servicePackage.package?.packagePrice || 0
            }
        };

        res.status(200).json({
            success: true,
            data: bill
        });
    } catch (error) {
        console.error('Get bill error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating bill',
            error: error.message
        });
    }
};