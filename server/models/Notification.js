const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    awbNumber: { type: String, required: true },
    merchantId: { type: String, required: true },
    discrepancyType: { type: String, required: true },
    status: { type: String, enum: ['PENDING', 'SENT', 'FAILED'], default: 'PENDING' },
    retries: { type: Number, default: 0 },
    payload: { type: Object }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
