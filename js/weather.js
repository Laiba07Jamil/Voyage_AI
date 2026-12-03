
document.addEventListener('DOMContentLoaded', () => {
    const weatherInput = document.getElementById('weather-input');
    const weatherBtn = document.getElementById('weather-btn');
    const weatherResults = document.getElementById('weather-results');

    if (!weatherBtn || !weatherInput || !weatherResults) return;

    weatherBtn.addEventListener('click', performWeatherLookup);
    weatherInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performWeatherLookup();
    });

    async function performWeatherLookup() {
        const city = weatherInput.value.trim();
        if (!city) return;
        weatherResults.innerHTML = `
            <div id="weather-spinner" class="spinner-container" style="display: none;">
                <div class="spinner"></div>
                <p style="color: var(--text-secondary);">Querying live OpenWeatherMap forecast...</p>
            </div>
        `;
        const fetchWeatherWithLoader = withLoadingState('weather-spinner', async (cityName) => {
            return await fetchWeather(cityName);
        });

        try {
            const data = await fetchWeatherWithLoader(city);
            renderWeatherResults(data);
        } catch (error) {
            console.error("Weather query failed:", error);
            weatherResults.innerHTML = `
                <div class="alert alert-danger" style="display: block;">
                    Could not retrieve weather forecast. Please check city name and try again.
                </div>
            `;
        }
    }

    function renderWeatherResults(data) {
        if (!data || !data.main || !data.weather) {
            weatherResults.innerHTML = `
                <div class="no-items-state">
                    <div class="no-items-icon">⚠️</div>
                    <h3>City Forecast Not Found</h3>
                    <p>Double-check the city spelling or connection status and try again.</p>
                </div>
            `;
            return;
        }

        const temp = Math.round(data.main.temp);
        const humidity = data.main.humidity;
        const windSpeed = data.wind ? data.wind.speed : 0;
        const condition = data.weather[0].description;
        const iconCode = data.weather[0].icon;
        
        const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

        const isOfflineDemo = !OPENWEATHER_API_KEY;

        weatherResults.innerHTML = `
            <div class="weather-card" style="animation: fadeIn 0.4s ease;">
                <div class="weather-city">${data.name}</div>
                
                <div class="weather-temp-container">
                    <img src="${iconUrl}" alt="${condition}" class="weather-icon" onerror="this.src='https://openweathermap.org/img/wn/02d@2x.png'">
                    <span class="weather-temp">${temp}&deg;C</span>
                </div>

                <div class="weather-cond">${condition}</div>

                <div class="weather-details">
                    <div class="info-item" style="border-right: 1px solid var(--border-color);">
                        <span class="info-label">Humidity</span>
                        <span class="info-value" style="font-size: 1.3rem;">${humidity}%</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Wind Speed</span>
                        <span class="info-value" style="font-size: 1.3rem;">${windSpeed} m/s</span>
                    </div>
                </div>

                ${isOfflineDemo ? `
                    <div style="margin-top: 1.5rem; padding: 0.6rem 0.8rem; background-color: var(--primary-light); color: var(--primary); font-size: 0.8rem; border-radius: 8px; font-weight: 500;">
                        💡 Showing simulated offline forecast. (Weather API Key not configured in api.js)
                    </div>
                ` : ''}
            </div>
        `;
    }
});
