const mongoose = require('mongoose');

const settlementSchema = new mongoose.Schema({
    awbNumber: { type: String, required: true },
    settledCodAmount: { type: Number, required: true },
    chargedWeight: { type: Number, required: true },
    forwardCharge: { type: Number, required: true },
    rtoCharge: { type: Number, required: true },
    codHandlingFee: { type: Number, required: true },
    settlementDate: { type: Date, required: true },
    batchId: { type: String, required: true },
    status: { 
        type: String, 
        enum: ['MATCHED', 'DISCREPANCY', 'PENDING_REVIEW'], 
        default: 'PENDING_REVIEW' 
    },
    discrepancyDetails: [{
        type: { type: String }, // e.g. 'COD_SHORTAGE', 'WEIGHT_DISPUTE', 'PHANTOM_RTO'
        message: { type: String }
    }]
}, { timestamps: true });

module.exports = mongoose.model('Settlement', settlementSchema);
