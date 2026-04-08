const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
    jobId: { type: String, required: true, unique: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date },
    recordsProcessed: { type: Number, default: 0 },
    discrepanciesFound: { type: Number, default: 0 },
    status: { type: String, enum: ['RUNNING', 'SUCCESS', 'FAILED'], default: 'RUNNING' }
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);
