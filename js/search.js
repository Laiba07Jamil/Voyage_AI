
let currentSearchDestination = null;

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const searchResults = document.getElementById('search-results');

    if (!searchBtn || !searchInput || !searchResults) return;

    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });

    async function performSearch() {
        const query = searchInput.value.trim();
        if (!query) return;
        searchResults.innerHTML = `
            <div id="search-spinner" class="spinner-container" style="display: none;">
                <div class="spinner"></div>
                <p style="color: var(--text-secondary);"> Querying countries and wikipedia databases...</p>
            </div>
        `;

        const searchWithLoader = withLoadingState('search-spinner', async (searchQuery) => {
            const [country, wiki] = await Promise.all([
                fetchCountryInfo(searchQuery),
                fetchWikipediaSummary(searchQuery)
            ]);

            return { country, wiki };
        });

        try {
            const data = await searchWithLoader(query);
            renderSearchResults(data.country, data.wiki);
        } catch (error) {
            console.error("Search failed:", error);
            searchResults.innerHTML = `
                <div class="alert alert-danger" style="display: block;">
                    Could not retrieve destination data. Please check your spelling and connection.
                </div>
            `;
        }
    }

    function renderSearchResults(country, wiki) {
        if (!country) {
            searchResults.innerHTML = `
                <div class="no-items-state">
                    <div class="no-items-icon">⚠️</div>
                    <h3>Destination Not Found</h3>
                    <p>We couldn't find details for that destination. Try searching for a country name (e.g. France, Canada).</p>
                </div>
            `;
            return;
        }

        let currencyInfo = "N/A";
        if (country.currencies) {
            const currencyKeys = Object.keys(country.currencies);
            if (currencyKeys.length > 0) {
                const currency = country.currencies[currencyKeys[0]];
                currencyInfo = `${currency.name} (${currency.symbol || ''})`;
            }
        }

        const languagesInfo = country.languages ? Object.values(country.languages).join(', ') : "N/A";
        const timezoneInfo = country.timezones ? country.timezones[0] : "N/A";
        const capitalInfo = country.capital ? country.capital[0] : "N/A";
        const populationInfo = country.population ? country.population.toLocaleString() : "N/A";

        currentSearchDestination = {
            name: country.name.common,
            capital: capitalInfo,
            currency: currencyInfo,
            languages: languagesInfo,
            population: populationInfo,
            flag: country.flags ? (country.flags.png || country.flags.svg) : '',
            timezone: timezoneInfo,
            description: wiki.extract || 'No overview available.'
        };

        searchResults.innerHTML = `
            <div class="info-card" style="animation: fadeIn 0.4s ease;">
                <div class="info-card-header">
                    <div>
                        <h2>${currentSearchDestination.name}</h2>
                        <p style="color: var(--text-secondary); font-size: 0.9rem;">Capital: ${currentSearchDestination.capital}</p>
                    </div>
                    ${currentSearchDestination.flag ? `<img src="${currentSearchDestination.flag}" alt="Flag of ${currentSearchDestination.name}" class="country-flag">` : ''}
                </div>

                <div class="info-grid">
                    <div class="info-item">
                        <span class="info-label">Currency</span>
                        <span class="info-value">${currentSearchDestination.currency}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Languages</span>
                        <span class="info-value">${currentSearchDestination.languages}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Population</span>
                        <span class="info-value">${currentSearchDestination.population}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Timezone</span>
                        <span class="info-value">${currentSearchDestination.timezone}</span>
                    </div>
                </div>

                <h3 style="margin-bottom: 0.5rem; font-size: 1.1rem; color: var(--secondary);">About & History</h3>
                <p class="wiki-extract">${currentSearchDestination.description}</p>

                <div style="display: flex; gap: 1rem; border-top: 1px solid var(--border-color); padding-top: 1.2rem;">
                    <button class="btn btn-secondary btn-sm" onclick="favoriteCurrentDestination()">
                        ❤️ Add to Favorites
                    </button>
                </div>
            </div>
        `;
    }
});

window.favoriteCurrentDestination = function() {
    if (!currentSearchDestination) return;
    const user = auth.getCurrentUser();
    if (!user) return;

    const email = user.email;
    const key = `voyageai_favs_${email}`;
    const favorites = JSON.parse(localStorage.getItem(key) || '[]');

    const isDuplicate = favorites.some(fav => fav.name.toLowerCase() === currentSearchDestination.name.toLowerCase());
    if (isDuplicate) {
        alert("This destination is already in your favorites!");
        return;
    }

    favorites.push({
        id: Date.now(),
        ...currentSearchDestination
    });

    localStorage.setItem(key, JSON.stringify(favorites));
    alert(`${currentSearchDestination.name} has been added to your favorites!`);
};
