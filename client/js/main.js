document.addEventListener('DOMContentLoaded', () => {
    updateNav();
    loadEvents();
});

const categoryKeywords = {
    Music: ['music', 'concert', 'festival', 'dj', 'band'],
    Tech: ['tech', 'startup', 'code', 'developer', 'ai'],
    Workshops: ['workshop', 'class', 'training', 'masterclass', 'session'],
    Sports: ['sport', 'match', 'game', 'fitness', 'tournament']
};

let activeCategory = 'All';

function updateNav() {
    const authButtons = document.querySelector('.auth-buttons');
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (user) {
        let dashboardLink = '';
        if (user.role === 'Admin') dashboardLink = '<li><a href="admin.html">Admin Panel</a></li>';
        else if (user.role === 'Organizer') dashboardLink = '<li><a href="organizer-dashboard.html">Dashboard</a></li>';
        else dashboardLink = '<li><a href="bookings.html">My Bookings</a></li>';
        
        const navUl = document.querySelector('nav ul');
        
        if (user.role === 'Admin') {
            if (!navUl.innerHTML.includes('Admin Panel')) navUl.innerHTML += '<li><a href="admin.html">Admin Panel</a></li>';
        } else if (user.role === 'Organizer') {
            if (!navUl.innerHTML.includes('Dashboard')) navUl.innerHTML += '<li><a href="organizer-dashboard.html">Dashboard</a></li>';
        } else {
            if (!navUl.innerHTML.includes('My Bookings')) navUl.innerHTML += '<li><a href="bookings.html">My Bookings</a></li>';
        }
        
        authButtons.innerHTML = `
            <span style="margin-right: 1rem; font-weight: 600; color: #fff;">Hi, ${user.name}</span>
            <button onclick="logout()" class="btn" style="background: rgba(255,255,255,0.1); color: #fff; padding: 0.5rem 1rem; font-size: 0.9rem;">Logout</button>
        `;
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

let allEvents = [];

function detectCategory(event) {
    const haystack = `${event.title} ${event.description} ${event.location}`.toLowerCase();
    for (const [category, keywords] of Object.entries(categoryKeywords)) {
        if (keywords.some((keyword) => haystack.includes(keyword))) {
            return category;
        }
    }
    return 'Workshops';
}

async function loadEvents() {
    const eventList = document.getElementById('event-list');
    if (!eventList) return; // Only run on index

    try {
        const response = await fetch('/api/events');
        allEvents = (await response.json()).map((event, index) => ({
            ...event,
            category: detectCategory(event),
            thumbStyle: [
                'linear-gradient(135deg, rgba(31, 90, 73, 0.92), rgba(200, 169, 107, 0.82))',
                'linear-gradient(135deg, rgba(17, 46, 38, 0.95), rgba(70, 127, 111, 0.86))',
                'linear-gradient(135deg, rgba(21, 56, 47, 0.95), rgba(164, 137, 86, 0.86))',
                'linear-gradient(135deg, rgba(10, 33, 28, 0.95), rgba(68, 112, 98, 0.88))'
            ][index % 4]
        }));
        renderEvents(allEvents);
    } catch (err) {
        console.error('Error loading events:', err);
    }
}

function renderEvents(eventsToRender) {
    const eventList = document.getElementById('event-list');
    if (eventsToRender.length > 0) {
        eventList.innerHTML = eventsToRender.map(event => `
            <div class="event-card">
                <div class="event-thumb" style="background: ${event.thumbStyle};">
                    <span class="thumb-badge">${new Date(event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                    <span class="thumb-category">${event.category}</span>
                </div>
                <div class="event-content">
                    <div class="event-date">${new Date(event.date).toLocaleDateString()}</div>
                    <h3 class="event-title">${event.title}</h3>
                    <div class="event-location">
                        <i class="fas fa-map-marker-alt"></i> ${event.location}
                    </div>
                    <p class="card-copy">${event.description.substring(0, 100)}...</p>
                    <div class="card-actions">
                        <span class="card-meta">${event.category} event</span>
                        <a href="event-details.html?id=${event.id}" class="btn btn-primary">Book Now</a>
                    </div>
                </div>
            </div>
        `).join('');
    } else {
        eventList.innerHTML = '<p>No approved events found.</p>';
    }
}

// Search functionality
document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');
    const filterButtons = document.querySelectorAll('.filter-chip');
    
    if (searchBtn && searchInput) {
        const performSearch = () => {
            const query = searchInput.value.toLowerCase();
            const filtered = allEvents.filter(e => 
                (activeCategory === 'All' || e.category === activeCategory) &&
                (
                    e.title.toLowerCase().includes(query) || 
                    e.location.toLowerCase().includes(query) ||
                    e.description.toLowerCase().includes(query)
                )
            );
            renderEvents(filtered);
            document.getElementById('events').scrollIntoView({ behavior: 'smooth' });
        };

        searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') performSearch();
        });

        filterButtons.forEach((button) => {
            button.addEventListener('click', () => {
                filterButtons.forEach((item) => item.classList.remove('active'));
                button.classList.add('active');
                activeCategory = button.dataset.category;
                performSearch();
            });
        });
    }
});
