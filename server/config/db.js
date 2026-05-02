const mongoose = require('mongoose');

require('dotenv').config();

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/event_booking_db';

async function connectDB() {
    try {
        await mongoose.connect(mongoUri);
        console.log(`MongoDB connected at ${mongoUri}`);
    } catch (error) {
        console.error('MongoDB connection failed:', error.message);
        process.exit(1);
    }
}

module.exports = connectDB;
