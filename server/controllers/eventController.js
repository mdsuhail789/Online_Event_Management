const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Event = require('../models/Event');

function isValidObjectId(id) {
    return mongoose.Types.ObjectId.isValid(id);
}

exports.getAllEvents = async (req, res) => {
    try {
        const events = await Event.find({ status: 'Approved' }).sort({ date: 1 });
        res.json(events);
    } catch (err) {
        console.error('GET /api/events ERROR:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getOrganizerEvents = async (req, res) => {
    try {
        const events = await Event.find({ organizer_id: req.user.id }).sort({ date: -1 });
        res.json(events);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getEventById = async (req, res) => {
    const { id } = req.params;
    if (!isValidObjectId(id)) return res.status(404).json({ message: 'Event not found' });

    try {
        const event = await Event.findById(id);
        if (!event) return res.status(404).json({ message: 'Event not found' });
        res.json(event);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.createEvent = async (req, res) => {
    const { role, id: organizer_id } = req.user;
    if (role !== 'Organizer' && role !== 'Admin') {
        return res.status(403).json({ message: 'Unauthorized. Only organizers can create events.' });
    }

    const { title, description, date, location, seats } = req.body;
    const status = role === 'Admin' ? 'Approved' : 'Pending';

    try {
        const event = await Event.create({
            title,
            description,
            date,
            location,
            seats,
            organizer_id,
            status
        });

        res.status(201).json({ message: 'Event created successfully', eventId: event.id });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateEvent = async (req, res) => {
    const { id } = req.params;
    const { title, description, date, location, seats } = req.body;
    const { id: userId, role } = req.user;
    if (!isValidObjectId(id)) return res.status(404).json({ message: 'Event not found' });

    try {
        const event = await Event.findById(id);
        if (!event) return res.status(404).json({ message: 'Event not found' });

        if (event.organizer_id.toString() !== userId && role !== 'Admin') {
            return res.status(403).json({ message: 'Unauthorized to update this event' });
        }

        event.title = title;
        event.description = description;
        event.date = date;
        event.location = location;
        event.seats = seats;
        await event.save();

        res.json({ message: 'Event updated successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteEvent = async (req, res) => {
    const { id } = req.params;
    const { id: userId, role } = req.user;
    if (!isValidObjectId(id)) return res.status(404).json({ message: 'Event not found' });

    try {
        const event = await Event.findById(id);
        if (!event) return res.status(404).json({ message: 'Event not found' });

        if (event.organizer_id.toString() !== userId && role !== 'Admin') {
            return res.status(403).json({ message: 'Unauthorized to delete this event' });
        }

        await Booking.deleteMany({ event_id: id });
        await Event.findByIdAndDelete(id);
        res.json({ message: 'Event deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};
