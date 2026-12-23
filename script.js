const cityInput = document.getElementById("cityInput");

async function getWeather() {

    const city = cityInput.value.trim();

    const error = document.getElementById("error");

    if (city === "") {
        error.innerText = "Please enter a city name!";
        return;
    }

    error.innerText = "";

    try {

        // Get city latitude and longitude
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("Unable to search for city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Try another city.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Get current weather and 3-day forecast
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=3&timezone=auto`
        );

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather data.");
        }

        const data = await weatherResponse.json();

        const current = data.current;

        // Display city name
        document.getElementById("cityName").innerText =
            location.name + ", " + (location.country || "");

        // Display temperature
        document.getElementById("temperature").innerText =
            Math.round(current.temperature_2m) + "°C";

        // Display humidity
        document.getElementById("humidity").innerText =
            current.relative_humidity_2m + "%";

        // Display wind speed
        document.getElementById("wind").innerText =
            current.wind_speed_10m + " km/h";

        // Display weather condition
        const weather = getWeatherCondition(current.weather_code);

        document.getElementById("condition").innerText =
            weather.text;

        document.getElementById("weatherIcon").innerText =
            weather.icon;

        // Display 3-day forecast
        displayForecast(data.daily);

    } catch (err) {

        error.innerText = err.message;

    }
}

// Convert weather code into condition and icon
function getWeatherCondition(code) {

    if (code === 0) {
        return { text: "Clear Sky", icon: "☀️" };
    }

    if (code <= 3) {
        return { text: "Cloudy", icon: "☁️" };
    }

    if (code <= 48) {
        return { text: "Foggy", icon: "🌫️" };
    }

    if (code <= 67 || (code >= 80 && code <= 82)) {
        return { text: "Rainy", icon: "🌧️" };
    }

    if (code <= 77) {
        return { text: "Snowy", icon: "❄️" };
    }

    if (code >= 95) {
        return { text: "Thunderstorm", icon: "⛈️" };
    }

    return { text: "Cloudy", icon: "☁️" };
}

// Display 3-day forecast
function displayForecast(daily) {

    const forecast = document.getElementById("forecast");

    forecast.innerHTML = "";

    for (let i = 0; i < 3; i++) {

        const weather = getWeatherCondition(
            daily.weather_code[i]
        );

        const day = new Date(
            daily.time[i] + "T12:00:00"
        );

        const dayName = day.toLocaleDateString(
            "en-US",
            { weekday: "short" }
        );

        const card = document.createElement("div");

        card.className = "forecast-day";

        card.innerHTML = `
            <h3>${dayName}</h3>
            <div class="icon">${weather.icon}</div>
            <p>${weather.text}</p>
            <p>${Math.round(daily.temperature_2m_max[i])}°C</p>
            <p>${Math.round(daily.temperature_2m_min[i])}°C</p>
        `;

        forecast.appendChild(card);
    }
}

// Search when Enter key is pressed
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});