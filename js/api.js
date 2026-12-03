


function withLoadingState(spinnerId, asyncFn) {
    return async function(...args) {
        const spinner = document.getElementById(spinnerId);
        if (spinner) {
            spinner.style.display = 'flex';
        }
        try {
            return await asyncFn(...args);
        } catch (error) {
            console.error("Error in withLoadingState operation:", error);
            throw error; 
        } finally {
            if (spinner) {
                spinner.style.display = 'none';
            }
        }
    };
}

async function fetchCountryInfo(countryName) {
 
    try {
        const response = await fetch(url);
        console.log("countries.dev status:", response.status);
 
        if (!response.ok) {
            const errorBody = await response.text();
            console.error("countries.dev error body:", errorBody);
            throw new Error(`Country API failed: ${response.status}`);
        }
 
        const data = await response.json(); // returns an ARRAY of matches
        console.log("countries.dev data:", data);
 
        if (!data || data.length === 0) {
            throw new Error("No matching country found");
        }
 
        const c = data[0];
        return {
            name: { common: c.name },
            capital: c.capital ? [c.capital] : ["N/A"],
            currencies: (c.currencies || []).reduce((acc, cur) => {
                acc[cur.code] = { name: cur.name, symbol: cur.symbol };
                return acc;
            }, {}),
            languages: (c.languages || []).reduce((acc, lang) => {
                acc[lang.iso639_1] = lang.name;
                return acc;
            }, {}),
            population: c.population,
            flags: { png: c.flags?.png || "" },
            timezones: c.timezones || ["Unknown"],
        };
 
    } catch (error) {
        console.error("fetchCountryInfo caught error:", error);
        return getFallbackCountryData(countryName);
    }
}
 
async function fetchWikipediaSummary(title) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Wikipedia API failed: ${response.statusText}`);
        }
        return await response.json();
    } catch (error) {
        console.warn("Wikipedia API error, returning fallback summary:", error);
        return {
            extract: `${title} is a world-renowned travel destination offering a blend of history, culture, and unique attractions.`
        };
    }
}

async function fetchWeather(city) {
    if (!OPENWEATHER_API_KEY) {
        console.warn("OpenWeatherMap API Key is missing. Using local fallback weather.");
        return getLocalFallbackWeather(city);
    }
    
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Weather API returned status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.warn("Weather API call failed, using local fallback:", error);
        return getLocalFallbackWeather(city);
    }
}

// Fetches AI response from Google Gemini REST API
async function fetchGeminiItinerary(destination, days, budget) {

    if (!GEMINI_API_KEY) {
        console.warn("Gemini API Key is missing. Using offline template generator.");
        return getFallbackItinerary(destination, days, budget);
    }


    const prompt = `
You are VoyageAI, an AI travel planner.

The user wants to travel to **${destination}**.

IMPORTANT:
- Use ONLY ${destination} as the destination.
- Do NOT change the destination.
- Do NOT assume another country or city.
- Show places relevant to the ${destination}. 
- Do NOT use ** just bold where it is necessary to differ from normal text and give a precise description.

Duration: ${days} days
Budget: $${budget}

Generate:

### Suggested Itinerary

### Travel Tips & Advice

### Budget Advice

### Best Attractions
`;
    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-goog-api-key": GEMINI_API_KEY
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            {
                                text: prompt
                            }
                        ]
                    }
                ]
            })
        });
        const data = await response.json();
        console.log(data);
        if (!response.ok) {
            throw new Error(data.error?.message || "Gemini API Error");
        }
        return data.candidates[0].content.parts[0].text;
    } catch (error) {
        console.error("Gemini Error:", error);
        return getFallbackItinerary(destination, days, budget);
    }
}

function getFallbackItinerary(destination, days, budget) {
    const dailyBudget = Math.round(budget / days);
    return console.log("Sorry I've encountered a problem");
}

const getFallbackItineraryArrow = (destination, days, budget) => {
    return `Arrow function definition for ${destination}`;
};

function getFallbackCountryData(name) {
    return {
        name: { common: name.charAt(0).toUpperCase() + name.slice(1) },
        capital: ["Could not reach country API — check your internet connection"],
        currencies: {},
        languages: {},
        population: null,
        flags: { png: "" },
        timezones: ["Unknown"],
    };
}

function getLocalFallbackWeather(city) {
    const key = city.toLowerCase().trim();
    const cityWeather = {
        tokyo: { temp: 22, cond: "partly cloudy", humidity: 60, wind: 4.5, icon: "03d" },
        paris: { temp: 18, cond: "light rain", humidity: 80, wind: 3.2, icon: "10d" },
        london: { temp: 15, cond: "overcast clouds", humidity: 85, wind: 5.1, icon: "04d" },
        new_york: { temp: 25, cond: "clear sky", humidity: 50, wind: 2.1, icon: "01d" }
    };
    
    const matched = cityWeather[key] || { temp: 20, cond: "scattered clouds", humidity: 65, wind: 3.8, icon: "02d" };
    
    return {
        name: city.charAt(0).toUpperCase() + city.slice(1),
        main: {
            temp: matched.temp,
            humidity: matched.humidity
        },
        weather: [{
            description: matched.cond,
            icon: matched.icon
        }],
        wind: {
            speed: matched.wind
        }
    };
}
