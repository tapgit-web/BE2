require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const config = require('./config/settings');
const activateRoute = require('./routes/activate');
const dbUtility = require('./utils/db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
if (config.MONGODB_URI) {
    console.log('⏳ Connecting to MongoDB...');
    mongoose.connect(config.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000 // 5 seconds timeout
    })
        .then(() => console.log('✅ Connected to MongoDB Atlas'))
        .catch(err => {
            console.error('❌ MongoDB Connection Error!');
            console.error('Possible Reason: Your IP might not be whitelisted in MongoDB Atlas.');
            console.error('Error Details:', err.message);
        });
} else {
    console.warn('⚠️ WARNING: MONGODB_URI not found in environment variables.');
}

// Routes
app.use('/', activateRoute);

// Better health check to help debugging connection issues
app.get('/health', (req, res) => {
    res.json({
        status: 'running',
        dbConnectivity: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
        dbState: mongoose.connection.readyState, // 0=disconnected, 1=connected, 2=connecting, 3=disconnecting
        timestamp: new Date().toISOString()
    });
});

// Secret Admin Route to view licenses
app.get('/admin/licenses', async (req, res) => {
    try {
        const licenses = await dbUtility.readLicenses();
        res.json({
            total: licenses.length,
            available: licenses.filter(l => l.status === 'new').length,
            activated: licenses.filter(l => l.status === 'active').length,
            data: licenses
        });
    } catch (error) {
        res.status(500).json({ success: false, msg: "Failed to fetch licenses" });
    }
});

// Route to add a new license key
app.post('/admin/add', async (req, res) => {
    const { key } = req.body;

    if (!key) {
        return res.status(400).json({ success: false, msg: "Key is required" });
    }

    try {
        const added = await dbUtility.addLicense(key.toUpperCase());
        if (added) {
            res.json({ success: true, msg: `License ${key} added successfully` });
        } else {
            res.status(400).json({ success: false, msg: "License key already exists" });
        }
    } catch (error) {
        res.status(500).json({ success: false, msg: "Failed to add license" });
    }
});

app.listen(config.PORT, () => {
    console.log(`License Activation Server running on port ${config.PORT}`);
    console.log(`Endpoint ready: POST /activate`);
});
