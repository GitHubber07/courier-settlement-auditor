const { Worker } = require('bullmq');
const axios = require('axios');
const Notification = require('../models/Notification');
const { connection } = require('./queue');

const worker = new Worker('DiscrepancyQueue', async job => {
    const data = job.data;
    
    // Create notification record
    let notification = await Notification.findOne({ awbNumber: data.awbNumber });
    if (!notification) {
         notification = new Notification({
            awbNumber: data.awbNumber,
            merchantId: data.merchantId,
            discrepancyType: data.discrepancies.map(d => d.type).join(','),
            payload: data,
            status: 'PENDING',
            retries: 0
        });
        await notification.save();
    }

    try {
        notification.retries += 1;
        
        // Mock API call to webhook.site or similar
        const webhookUrl = process.env.WEBHOOK_URL || 'https://webhook.site/placeholder-url'; 
        // Note: For a real demo, one should set WEBHOOK_URL in .env if using a distinct URL
        // Example payload sent
        await axios.post(webhookUrl, {
            merchantId: data.merchantId,
            awbNumber: data.awbNumber,
            discrepancies: data.discrepancies,
            suggestedAction: 'Please check with courier partner'
        });

        notification.status = 'SENT';
        await notification.save();
    } catch (error) {
        console.error('Notification failed to send:', error.message);
        notification.status = 'FAILED';
        await notification.save();
        // re-throw to trigger BullMQ retry logic
        throw error;
    }
}, { connection });

worker.on('completed', job => {
  console.log(`${job.id} has completed!`);
});

worker.on('failed', (job, err) => {
  console.log(`${job.id} has failed with ${err.message}`);
});

module.exports = worker;
