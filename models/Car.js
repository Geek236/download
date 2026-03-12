const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
    plateNumber: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },
    carType: {
        type: String,
        required: true,
        trim: true
    },
    carSize: {
        type: String,
        enum: ['Small', 'Medium', 'Large', 'SUV', 'Truck'],
        default: 'Medium'
    },
    driverName: {
        type: String,
        required: true,
        trim: true
    },
    phoneNumber: {
        type: String,
        required: true,
        trim: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Car', carSchema);