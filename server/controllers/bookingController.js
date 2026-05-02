const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Event = require('../models/Event');

function isValidObjectId(id) {
    return mongoose.Types.ObjectId.isValid(id);
}

exports.createBooking = async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: 'Please login to book an event' });
    }

    const { event_id } = req.body;
    const user_id = req.user.id;

    if (!isValidObjectId(event_id)) {
        return res.status(404).json({ message: 'Event not found' });
    }

    try {
        const event = await Event.findById(event_id).select('seats');
        if (!event) return res.status(404).json({ message: 'Event not found' });

        const bookingCount = await Booking.countDocuments({ event_id });
        if (bookingCount >= event.seats) {
            return res.status(400).json({ message: 'No seats available' });
        }

        const ticket_id = `TKT${event_id.slice(-4)}${user_id.slice(-4)}${Date.now().toString().slice(-4)}`;

        await Booking.create({ user_id, event_id, ticket_id });

        res.status(201).json({
            message: 'Booking successful',
            ticket_id,
            booking_details: { event_id, user_id, ticket_id }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getUserBookings = async (req, res) => {
    const user_id = req.user.id;

    try {
        const bookings = await Booking.find({ user_id })
            .populate('event_id', 'title date location')
            .sort({ booking_date: -1 });

        res.json(bookings.map((booking) => ({
            id: booking.id,
            ticket_id: booking.ticket_id,
            booking_date: booking.booking_date,
            event_id: booking.event_id?.id || null,
            title: booking.event_id?.title || 'Event deleted',
            date: booking.event_id?.date || null,
            location: booking.event_id?.location || 'N/A'
        })));
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};
