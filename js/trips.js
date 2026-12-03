const user = auth.getCurrentUser();
const userEmail = user ? user.email : 'guest';

function confirmAction(message, onConfirm) {
    const approved = confirm(message);
    if (approved) {
        onConfirm(); 
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const tripsContainer = document.getElementById('trips-list');
    const favoritesContainer = document.getElementById('favorites-list');

    if (tripsContainer) {
        renderTrips(tripsContainer);
    }

    if (favoritesContainer) {
        renderFavorites(favoritesContainer);
    }
});

function renderTrips(container) {
    const key = `voyageai_trips_${userEmail}`;
    const trips = JSON.parse(localStorage.getItem(key) || '[]');

    if (trips.length === 0) {
        container.innerHTML = `
            <div class="no-items-state" style="grid-column: 1 / -1;">
                <div class="no-items-icon">📁</div>
                <h3>No Saved Trips</h3>
                <p>You haven't saved any AI travel itineraries yet. Go to AI Chat to generate and save one!</p>
                <a href="chat.html" class="btn btn-primary btn-sm" style="margin-top: 1.5rem;">Draft Itinerary</a>
            </div>
        `;
        return;
    }

    const cardsHTML = trips.map(trip => {
        return `
            <div class="saved-card" id="trip-card-${trip.id}" style="animation: fadeIn 0.3s ease;">
                <div>
                    <div class="saved-card-title">${trip.destination}</div>
                    <div class="saved-card-meta">${trip.days} Days &bull; Budget: $${trip.budget} &bull; Saved on ${trip.savedAt}</div>
                    <div class="saved-card-body" style="margin-top: 1rem; max-height: 200px; overflow-y: auto; padding-right: 0.5rem;">
                        ${formatItineraryText(trip.itinerary)}
                    </div>
                </div>
                <div class="saved-card-actions">
                    <button class="btn btn-outline btn-sm" onclick="exportTripText(${trip.id})">📋 Copy</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteSavedTrip(${trip.id})">🗑️ Delete</button>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = cardsHTML;
}

window.deleteSavedTrip = function(id) {
    const key = `voyageai_trips_${userEmail}`;
    const trips = JSON.parse(localStorage.getItem(key) || '[]');
    confirmAction("Are you sure you want to permanently delete this itinerary?", () => {
        const updatedTrips = trips.filter(trip => trip.id !== id);
        localStorage.setItem(key, JSON.stringify(updatedTrips));
        
        const container = document.getElementById('trips-list');
        if (container) renderTrips(container);
    });
};

window.exportTripText = function(id) {
    const key = `voyageai_trips_${userEmail}`;
    const trips = JSON.parse(localStorage.getItem(key) || '[]');
    const trip = trips.find(t => t.id === id);
    if (trip) {
        navigator.clipboard.writeText(trip.itinerary)
            .then(() => alert("Itinerary copied to clipboard!"))
            .catch(() => alert("Failed to copy itinerary text."));
    }
};

function formatItineraryText(text) {
    let html = text.replace(/###\s+(.*)/g, '<strong style="display:block; margin-top: 0.8rem; color: var(--secondary);">$1</strong>');
    return html.split('\n').map(line => {
        const trimmed = line.trim();
        if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
            return `<div style="padding-left: 0.8rem;">&bull; ${trimmed.substring(1).trim()}</div>`;
        }
        return trimmed !== '' ? `<p style="margin-bottom: 0.4rem;">${trimmed}</p>` : '';
    }).join('');
}

function renderFavorites(container) {
    const key = `voyageai_favs_${userEmail}`;
    const favorites = JSON.parse(localStorage.getItem(key) || '[]');

    if (favorites.length === 0) {
        container.innerHTML = `
            <div class="no-items-state" style="grid-column: 1 / -1;">
                <div class="no-items-icon">❤️</div>
                <h3>No Favorites Bookmarked</h3>
                <p>Bookmark search results inside Destination Search to save countries here!</p>
                <a href="search.html" class="btn btn-primary btn-sm" style="margin-top: 1.5rem;">Search Countries</a>
            </div>
        `;
        return;
    }

    const cardsHTML = favorites.map(fav => {
        return `
            <div class="saved-card" id="fav-card-${fav.id}" style="animation: fadeIn 0.3s ease;">
                <div>
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                        <h3 class="saved-card-title">${fav.name}</h3>
                        ${fav.flag ? `<img src="${fav.flag}" alt="" style="width: 40px; height: 26px; object-fit: cover; border-radius: 2px;">` : ''}
                    </div>
                    <div class="saved-card-meta">Capital: ${fav.capital} &bull; Pop: ${fav.population}</div>
                    <div class="saved-card-meta">Currency: ${fav.currency} &bull; Lang: ${fav.languages}</div>
                    <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.8rem; line-height: 1.5;">
                        ${fav.description}
                    </p>
                </div>
                <div class="saved-card-actions">
                    <button class="btn btn-danger btn-sm" onclick="deleteFavorite(${fav.id})">🗑️ Remove</button>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = cardsHTML;
}

window.deleteFavorite = function(id) {
    const key = `voyageai_favs_${userEmail}`;
    const favorites = JSON.parse(localStorage.getItem(key) || '[]');

    confirmAction("Remove this destination from your favorites?", () => {
        const updatedFavs = favorites.filter(fav => fav.id !== id);
        localStorage.setItem(key, JSON.stringify(updatedFavs));
        
        const container = document.getElementById('favorites-list');
        if (container) renderFavorites(container);
    });
};
