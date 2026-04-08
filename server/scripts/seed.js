const mongoose = require('mongoose');
const fs = require('fs');
const Order = require('../models/Order');

async function seedData() {
    await mongoose.connect('mongodb://localhost:27017/cleverbooks');
    
    // Clear existing for a fresh test
    await Order.deleteMany({});
    await mongoose.connection.collection('settlements').deleteMany({});
    await mongoose.connection.collection('jobs').deleteMany({});
    await mongoose.connection.collection('notifications').deleteMany({});
    
    const orders = [];
    const csvRows = ['awbNumber,settledCodAmount,chargedWeight,forwardCharge,rtoCharge,codHandlingFee,settlementDate,batchId'];
    
    const couriers = ['shiprocket', 'delhivery', 'bluedart', 'dtdc'];
    
    console.log('Generating 50 mock orders and matching settlement CSV...');
    for (let i = 1; i <= 50; i++) {
        const awbNumber = `AWB776${10000 + i}`;
        const codAmount = Math.floor(Math.random() * 2000) + 500;
        const weight = (Math.random() * 2 + 0.5).toFixed(2);
        const orderStatus = Math.random() > 0.1 ? 'DELIVERED' : 'RTO';
        
        const order = new Order({
            awbNumber,
            merchantId: 'M12345',
            courierPartner: couriers[Math.floor(Math.random() * couriers.length)],
            orderStatus,
            codAmount,
            declaredWeight: Number(weight),
            orderDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
            deliveryDate: orderStatus === 'DELIVERED' ? new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) : null
        });
        orders.push(order);

        // Intentionally create some discrepancies
        let settledCodAmount = codAmount;
        let chargedWeight = Number(weight);
        let rtoCharge = orderStatus === 'RTO' ? 150 : 0;
        
        if (i % 5 === 0) {
            // COD Shortage Discrepancy
            settledCodAmount = codAmount - 50; 
        } else if (i % 6 === 0) {
            // Weight Dispute Discrepancy
            chargedWeight = Number(weight) + 2.5; 
        } else if (i % 7 === 0 && orderStatus === 'DELIVERED') {
            // Phantom RTO Charge
            rtoCharge = 200;
        }

        const forwardCharge = 60;
        const codHandlingFee = codAmount * 0.02;

        csvRows.push(`${awbNumber},${settledCodAmount},${chargedWeight},${forwardCharge},${rtoCharge},${codHandlingFee.toFixed(2)},2024-05-01,BATCH-TEST-001`);
    }

    await Order.insertMany(orders);
    
    fs.writeFileSync('seed_settlements.csv', csvRows.join('\n'));
    console.log('Successfully seeded DB and created seed_settlements.csv');
    process.exit(0);
}

seedData().catch(console.error);
