const express = require('express');
const Job = require('../models/Job');
const { runReconciliation } = require('../services/reconciliation'); // to be created

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const jobs = await Job.find().sort({ startTime: -1 }).limit(10);
        res.json(jobs);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch jobs' });
    }
});

router.post('/trigger', async (req, res) => {
    const { batchId } = req.body || {};
    try {
        const result = await runReconciliation(batchId);
        res.json({ message: 'Reconciliation completed', result });
    } catch (error) {
        res.status(500).json({ error: 'Failed to trigger reconciliation', details: error.message });
    }
});

module.exports = router;
