const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/cleverbooks')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error(err));

// Routes
const settlementRoutes = require('./routes/settlements');
const jobRoutes = require('./routes/jobs');
const notificationRoutes = require('./routes/notifications');

app.use('/api/settlements', settlementRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/notifications', notificationRoutes);

// Initialize Cron
require('./services/cron');
// Initialize Worker
require('./services/worker');

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
