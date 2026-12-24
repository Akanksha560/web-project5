
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const currentWeather = document.getElementById("currentWeather");
const forecast = document.getElementById("forecast");
const forecastTitle = document.getElementById("forecastTitle");

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

function getWeatherIcon(code) {
    if (code === 0) return "☀️";
    if (code <= 3) return "⛅";
    if (code <= 48) return "🌫️";
    if (code <= 67) return "🌧️";
    if (code <= 77) return "❄️";
    if (code <= 82) return "🌦️";
    if (code <= 86) return "🌨️";
    if (code <= 99) return "⛈️";
    return "🌤️";
}

async function searchWeather() {
    const city = cityInput.value.trim();

    message.textContent = "";
    currentWeather.innerHTML = "";
    forecast.innerHTML = "";
    forecastTitle.textContent = "";

    if (city === "") {
        message.textContent = "Please enter a city name.";
        return;
    }

    try {
        searchBtn.disabled = true;
        message.textContent = "Loading weather...";

        const geoResponse = await fetch(
            `${GEO_URL}?name=${encodeURIComponent(city)}&count=1`
        );

        if (!geoResponse.ok) {
            throw new Error("Unable to search for the city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please try another name.");
        }

        const place = geoData.results[0];

        const weatherResponse = await fetch(
            `${WEATHER_URL}?latitude=${place.latitude}` +
            `&longitude=${place.longitude}` +
            `&current=temperature_2m,relative_humidity_2m,weather_code` +
            `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
            `&forecast_days=6&timezone=auto`
        );

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather information.");
        }

        const data = await weatherResponse.json();

        message.textContent = "";

        currentWeather.innerHTML = `
            <div class="current-card">
                <h2>${place.name}, ${place.country}</h2>
                <div class="icon">
                    ${getWeatherIcon(data.current.weather_code)}
                </div>
                <div class="temperature">
                    ${data.current.temperature_2m}°C
                </div>
                <p>Humidity: ${data.current.relative_humidity_2m}%</p>
            </div>
        `;

        forecastTitle.textContent = "5-Day Forecast";

        for (let i = 1; i <= 5; i++) {
            const date = new Date(data.daily.time[i] + "T00:00:00");

            forecast.innerHTML += `
                <div class="day-card">
                    <h3>${date.toLocaleDateString("en", {
                        weekday: "short"
                    })}</h3>
                    <div class="icon">
                        ${getWeatherIcon(data.daily.weather_code[i])}
                    </div>
                    <p>Max: ${data.daily.temperature_2m_max[i]}°C</p>
                    <p>Min: ${data.daily.temperature_2m_min[i]}°C</p>
                </div>
            `;
        }

    } catch (error) {
        message.textContent = error.message;
    } finally {
        searchBtn.disabled = false;
    }
}

searchBtn.addEventListener("click", searchWeather);

cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchWeather();
    }
});
