const mongoose = require('mongoose');
const schemaOptions = require('./schemaOptions');

const bookingSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    event_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: true
    },
    ticket_id: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    booking_date: {
        type: Date,
        default: Date.now
    }
}, schemaOptions);

module.exports = mongoose.model('Booking', bookingSchema);
