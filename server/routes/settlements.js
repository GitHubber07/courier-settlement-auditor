const express = require('express');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const Settlement = require('../models/Settlement');
const Order = require('../models/Order');

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

// Basic rate limiting helper for this route using a simple in-memory store
const rateLimitStore = new Map();
const windowMs = 60 * 1000;
const maxRequests = 5;

const rateLimiter = (req, res, next) => {
    const ip = req.ip;
    const now = Date.now();
    const windowStart = now - windowMs;
    
    if (!rateLimitStore.has(ip)) {
        rateLimitStore.set(ip, []);
    }
    
    const requests = rateLimitStore.get(ip).filter(timestamp => timestamp > windowStart);
    requests.push(now);
    rateLimitStore.set(ip, requests);
    
    if (requests.length > maxRequests) {
        return res.status(429).json({ error: 'Too many requests, please try again later.' });
    }
    next();
};

router.post('/upload', rateLimiter, upload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const results = [];
    let isError = false;

    fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', async () => {
            try {
                if (results.length === 0) {
                     return res.status(400).json({ error: 'Empty file' });
                }
                
                // Idempotency check via batchId 
                const batchId = results[0].batchId;
                if (!batchId) {
                    return res.status(400).json({ error: 'batchId missing in data' });
                }

                const existingBatch = await Settlement.findOne({ batchId });
                if (existingBatch) {
                    return res.status(200).json({ message: 'Batch already processed', batchId });
                }

                // Prepare docs
                const settlements = results.map(row => ({
                    awbNumber: row.awbNumber,
                    settledCodAmount: Number(row.settledCodAmount || 0),
                    chargedWeight: Number(row.chargedWeight || 0),
                    forwardCharge: Number(row.forwardCharge || 0),
                    rtoCharge: Number(row.rtoCharge || 0),
                    codHandlingFee: Number(row.codHandlingFee || 0),
                    settlementDate: new Date(row.settlementDate),
                    batchId: row.batchId,
                    status: 'PENDING_REVIEW'
                }));

                await Settlement.insertMany(settlements);
                fs.unlinkSync(req.file.path); // cleanup
                
                res.status(200).json({ message: 'Upload successful', count: settlements.length, batchId });
            } catch (error) {
                fs.unlinkSync(req.file.path); // cleanup on error
                res.status(500).json({ error: 'Failed to process file', details: error.message });
            }
        });
});

router.get('/batches', async (req, res) => {
    try {
        const batches = await Settlement.aggregate([
            {
                $group: {
                    _id: "$batchId",
                    count: { $sum: 1 },
                    uploadDate: { $min: "$createdAt" },
                    pendingCount: {
                        $sum: { $cond: [{ $eq: ["$status", "PENDING_REVIEW"] }, 1, 0] }
                    }
                }
            },
            {
                $project: {
                    batchId: "$_id",
                    count: 1,
                    uploadDate: 1,
                    pendingCount: 1,
                    _id: 0
                }
            },
            { $sort: { uploadDate: -1 } }
        ]);
        res.json(batches);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch batches' });
    }
});

router.delete('/batches/:batchId', async (req, res) => {
    try {
        const { batchId } = req.params;
        const result = await Settlement.deleteMany({ batchId });
        res.json({ message: `Successfully deleted ${result.deletedCount} records for batch ${batchId}` });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete batch' });
    }
});

router.get('/', async (req, res) => {
    const { status } = req.query;
    try {
        const query = status ? { status: status.toUpperCase() } : {};
        const settlements = await Settlement.find(query).sort({ createdAt: -1 });
        res.json(settlements);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch settlements' });
    }
});

// Summary cards details
router.get('/summary', async (req, res) => {
    try {
        const discrepancies = await Settlement.find({ status: 'DISCREPANCY' });
        let totalValue = 0;
        const courierBreakdown = {};

        // We need orders to know which courier is linked to each AWB
        for (const doc of discrepancies) {
            const order = await Order.findOne({ awbNumber: doc.awbNumber });
            if (order) {
                const partner = order.courierPartner;
                courierBreakdown[partner] = (courierBreakdown[partner] || 0) + 1;
            }
            
            doc.discrepancyDetails.forEach(d => {
                // Approximate logic for sum: just track discrepancies count per courier or absolute value if known
                // But let's build total value based on difference in expected vs settled
            });
        }
        res.json({ totalValue, courierBreakdown, count: discrepancies.length });
    } catch (error) {
        res.status(500).json({ error: 'Failed' });
    }
});

module.exports = router;
