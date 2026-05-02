const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const User = require('../models/User');

function isValidObjectId(id) {
    return mongoose.Types.ObjectId.isValid(id);
}

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}, 'name email role').sort({ name: 1 });
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('user_id', 'name')
            .populate('event_id', 'title')
            .sort({ booking_date: -1 });

        res.json(bookings.map((booking) => ({
            id: booking.id,
            ticket_id: booking.ticket_id,
            booking_date: booking.booking_date,
            user_id: booking.user_id?.id || null,
            event_id: booking.event_id?.id || null,
            user_name: booking.user_id?.name || 'Unknown user',
            event_title: booking.event_id?.title || 'Deleted event'
        })));
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getAllEvents = async (req, res) => {
    try {
        const events = await Event.find().sort({ date: -1 });
        res.json(events);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateEventStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!isValidObjectId(id)) return res.status(404).json({ message: 'Event not found' });

    try {
        const event = await Event.findByIdAndUpdate(id, { status }, { new: true });
        if (!event) return res.status(404).json({ message: 'Event not found' });
        res.json({ message: 'Event status updated successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};
