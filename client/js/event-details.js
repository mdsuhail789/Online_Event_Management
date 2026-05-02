document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');

    if (!eventId) {
        window.location.href = 'index.html';
        return;
    }

    try {
        const response = await fetch(`/api/events/${eventId}`);
        const event = await response.json();

        if (response.ok) {
            document.getElementById('event-title').textContent = event.title;
            document.getElementById('event-description').textContent = event.description;
            document.getElementById('event-date').textContent = new Date(event.date).toLocaleString();
            document.getElementById('event-location').textContent = event.location;
            document.getElementById('event-seats').textContent = event.seats;
            
            const bookBtn = document.getElementById('book-now-btn');
            bookBtn.onclick = () => {
                const token = localStorage.getItem('token');
                if (!token) {
                    window.location.href = 'login.html';
                } else {
                    bookEvent(eventId, token);
                }
            };
        }
    } catch (err) {
        console.error('Error fetching event:', err);
    }
});

async function bookEvent(eventId, token) {
    const bookBtn = document.getElementById('book-now-btn');
    const feedback = document.getElementById('booking-feedback');

    try {
        setBookingState(bookBtn, true);
        showBookingFeedback(feedback, '', '');

        const response = await fetch('/api/bookings', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ event_id: eventId })
        });

        const data = await response.json();
        if (response.ok) {
            showBookingFeedback(
                feedback,
                `Booking confirmed. Ticket ID: ${data.ticket_id}. Redirecting to your bookings...`,
                'success'
            );

            setTimeout(() => {
                window.location.assign('/bookings.html');
            }, 1400);
        } else {
            showBookingFeedback(feedback, data.message || 'Booking failed', 'error');
            setBookingState(bookBtn, false);
        }
    } catch (err) {
        showBookingFeedback(feedback, 'Server error. Please try again.', 'error');
        setBookingState(bookBtn, false);
    }
}

function showBookingFeedback(element, message, type) {
    if (!element) return;

    element.textContent = message;
    element.className = 'booking-feedback';

    if (message && type) {
        element.classList.add('show', type);
    }
}

function setBookingState(button, isLoading) {
    if (!button) return;

    button.disabled = isLoading;
    button.classList.toggle('is-loading', isLoading);
    button.textContent = isLoading ? 'Booking...' : 'Book Now';
}
