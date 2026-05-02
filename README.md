# Online Event Booking and Management System (TCS iON Case Study)

A full-stack responsive web application for managing event bookings.

## Tech Stack
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js, Express
- **Database**: MongoDB (localhost)
- **Authentication**: JWT (JSON Web Token) with bcrypt hashing

## Project Structure
```text
project-root/
|-- client/          # Frontend files (Pages, CSS, JS)
|-- server/          # Backend source
|   |-- config/      # DB connection
|   |-- controllers/ # API logic
|   |-- middleware/  # JWT auth
|   |-- models/      # MongoDB models
|   |-- routes/      # Endpoints
|   `-- app.js       # Entry point
|-- docs/            # Test cases & wireframes
|-- seed.js          # Demo data seeder
`-- README.md
```

## System Architecture
### User Roles
- **Guest**: Browse events.
- **User**: Register, login, book events.
- **Organizer**: Create and manage events pending admin approval.
- **Admin**: Manage users, bookings, and event approvals.

### Booking Logic
- Ticket ID format: `TKT + event suffix + user suffix + short timestamp`
- Seat availability is checked before every booking.

## Setup Instructions
1. Make sure MongoDB is installed and running locally.
2. Use this local connection string in `.env`:
   `MONGODB_URI=mongodb://127.0.0.1:27017/event_booking_db`
3. Install dependencies:
   ```bash
   npm install
   ```
4. Optional demo data:
   ```bash
   npm run seed
   ```
5. Start the app:
   ```bash
   npm start
   ```

Server runs on `http://localhost:5000`.

## Testing Users
All generated seed users use password `password123`.
