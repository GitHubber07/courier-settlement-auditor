const Settlement = require('../models/Settlement');
const Order = require('../models/Order');
const Job = require('../models/Job');
const { discrepancyQueue } = require('./queue');
const { v4: uuidv4 } = require('uuid');

async function runReconciliation(batchId = null) {
    const jobRecord = new Job({ jobId: uuidv4(), startTime: new Date() });
    await jobRecord.save();

    try {
        const query = { status: 'PENDING_REVIEW' };
        if (batchId) query.batchId = batchId;
        
        const pendingSettlements = await Settlement.find(query);
        let discrepanciesFound = 0;

        for (const settlement of pendingSettlements) {
            const order = await Order.findOne({ awbNumber: settlement.awbNumber });
            
            if (!order) {
                // If no order exists, it's a critical discrepancy itself, but assuming we only check vs existing
                continue;
            }

            const discrepancies = [];

            // Rule 1: COD Short-remittance
            const tolerance = Math.min(order.codAmount * 0.02, 10);
            if (settlement.settledCodAmount < (order.codAmount - tolerance)) {
                discrepancies.push({
                    type: 'COD_SHORTAGE',
                    message: `Expected COD: ${order.codAmount}, Settled: ${settlement.settledCodAmount}`
                });
            }

            // Rule 2: Weight Dispute
            if (settlement.chargedWeight > (order.declaredWeight * 1.10)) {
                discrepancies.push({
                    type: 'WEIGHT_DISPUTE',
                    message: `Declared: ${order.declaredWeight}, Charged: ${settlement.chargedWeight}`
                });
            }

            // Rule 3: Phantom RTO Charge
            if (settlement.rtoCharge > 0 && order.orderStatus === 'DELIVERED') {
                discrepancies.push({
                    type: 'PHANTOM_RTO',
                    message: 'Order was DELIVERED but RTO charge applied'
                });
            }

            if (discrepancies.length > 0) {
                settlement.status = 'DISCREPANCY';
                settlement.discrepancyDetails = discrepancies;
                discrepanciesFound++;
                
                // Publish to Queue (Hard requirement)
                await discrepancyQueue.add('NotifyDiscrepancy', {
                    awbNumber: order.awbNumber,
                    merchantId: order.merchantId,
                    discrepancies,
                    orderCod: order.codAmount,
                    settledCod: settlement.settledCodAmount
                }, {
                    attempts: 3,
                    backoff: { type: 'exponential', delay: 2000 }
                });
            } else {
                settlement.status = 'MATCHED';
                settlement.discrepancyDetails = [];
            }

            await settlement.save();
        }

        jobRecord.status = 'SUCCESS';
        jobRecord.endTime = new Date();
        jobRecord.recordsProcessed = pendingSettlements.length;
        jobRecord.discrepanciesFound = discrepanciesFound;
        await jobRecord.save();

        return { records: pendingSettlements.length, discrepancies: discrepanciesFound };
    } catch (error) {
        console.error('Reconciliation error:', error);
        jobRecord.status = 'FAILED';
        jobRecord.endTime = new Date();
        await jobRecord.save();
        throw error;
    }
}

module.exports = { runReconciliation };
