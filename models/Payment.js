const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    paymentNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    servicePackage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ServicePackage',
        required: true
    },
    amountPaid: {
        type: Number,
        required: true,
        min: 0
    },
    paymentDate: {
        type: Date,
        required: true,
        default: Date.now
    },
    paymentMethod: {
        type: String,
        enum: ['cash', 'mobile_money', 'card'],
        default: 'cash'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Payment', paymentSchema);