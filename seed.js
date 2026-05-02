const bcrypt = require('bcryptjs');
const connectDB = require('./server/config/db');
const Booking = require('./server/models/Booking');
const Event = require('./server/models/Event');
const User = require('./server/models/User');

async function seedDatabase() {
    try {
        await connectDB();
        console.log('Starting database seeding...');

        await Promise.all([
            Booking.deleteMany({}),
            Event.deleteMany({}),
            User.deleteMany({})
        ]);

        const users = [];
        const roles = ['Guest', 'User', 'Organizer', 'Admin'];
        const passwordHash = await bcrypt.hash('password123', 10);

        for (let i = 1; i <= 20; i++) {
            const role = roles[i % roles.length];
            users.push({
                name: `User ${i}`,
                email: `user${i}@example.com`,
                password: passwordHash,
                role
            });
        }

        const insertedUsers = await User.insertMany(users);
        console.log('Inserted 20 users.');

        const organizers = insertedUsers.filter((user) => ['Organizer', 'Admin'].includes(user.role));
        const events = [];
        const statuses = ['Pending', 'Approved', 'Approved', 'Approved', 'Rejected'];
        const locations = ['New York', 'Los Angeles', 'London', 'Tokyo', 'Berlin', 'Sydney', 'Paris', 'Toronto'];

        for (let i = 1; i <= 20; i++) {
            const orgId = organizers[i % organizers.length].id;
            const status = statuses[i % statuses.length];
            const loc = locations[i % locations.length];
            const date = new Date();
            date.setDate(date.getDate() + (i * 2));

            events.push({
                title: `Event ${i}: Awesome Gathering`,
                description: `This is a detailed description for event ${i}. Join us for an amazing experience with great people.`,
                date,
                location: loc,
                seats: Math.floor(Math.random() * 400) + 50,
                organizer_id: orgId,
                status
            });
        }

        const insertedEvents = await Event.insertMany(events);
        console.log('Inserted 20 events.');

        const approvedEvents = insertedEvents.filter((event) => event.status === 'Approved');
        const bookings = [];

        for (let i = 1; i <= 20; i++) {
            const userId = insertedUsers[i % insertedUsers.length].id;
            const eventId = approvedEvents[i % approvedEvents.length].id;
            const ticketId = `TKT${eventId.slice(-4)}${userId.slice(-4)}${Date.now().toString().slice(-4)}${i}`;

            bookings.push({
                user_id: userId,
                event_id: eventId,
                ticket_id: ticketId
            });
        }

        await Booking.insertMany(bookings);
        console.log('Inserted 20 bookings.');

        console.log('Database seeded successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Seeding failed:', err);
        process.exit(1);
    }
}

seedDatabase();
