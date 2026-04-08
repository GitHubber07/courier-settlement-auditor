const cron = require('node-cron');
const { runReconciliation } = require('./reconciliation');

// Schedule job every night at 2:00 AM IST
cron.schedule('0 2 * * *', async () => {
    console.log('Running daily scheduled reconciliation job (IST)');
    try {
        await runReconciliation();
    } catch (e) {
        console.error('Failed scheduled reconciliation:', e);
    }
}, {
    scheduled: true,
    timezone: "Asia/Kolkata"
});

console.log('Cron job initialized for 2:00 AM IST');
