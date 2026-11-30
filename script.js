
const result = document.querySelector('#result');
const button = document.querySelector('button');
const cityInput = document.querySelector('#city');

async function getCoordinates(cityName) {
    const url = "https://geocoding-api.open-meteo.com/v1/search";
    const params = {
        name: cityName,
        count: 1,
        language: "en",
        format: "json",
    };

    const queryString = new URLSearchParams(params).toString();

    let response;
    try {
        response = await fetch(`${url}?${queryString}`);
    } catch {
        throw new Error("Could not reach the location service. Check your internet connection.");
    }

    if (!response.ok) {
        throw new Error(`Location search failed (status ${response.status}).`);
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error(`No city found called "${cityName}". Check the spelling and try again.`);
    }

    return data.results[0];
}

async function getForecast(place) {
    const url = "https://api.open-meteo.com/v1/forecast";
    const params = {
        latitude: place.latitude,
        longitude: place.longitude,
        current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m",
        daily: "temperature_2m_max,temperature_2m_min,sunrise,sunset,rain_sum,showers_sum",
        timezone: "auto",
        forecast_days: 7,
    };

    const queryString = new URLSearchParams(params).toString();
    const response = await fetch(`${url}?${queryString}`);

    if (!response.ok) {
        throw new Error(`Server replied with status ${response.status}`);
    }

    return await response.json();
}

function renderForecast(place, data) {
    const daily = data.daily;
    const units = data.daily_units;

    const localTime = new Date().toLocaleString("en-GB", {
        timeZone: data.timezone,
        dateStyle: "full",
        timeStyle: "short",
    });

    const placeName = [place.name, place.admin1, place.country].filter(Boolean).join(", ");
    let html = `
        <p class="summary">
            Forecast for ${placeName}<br>
            Local time: ${localTime}
        </p>    
        
        ${buildCurrentCard(data)}
               
        <table>
            <tr>
                <th>Date</th>
                <th>Min</th>
                <th>Max</th>
                <th>Sunrise</th>
                <th>Sunset</th>
                <th>Rain</th>
                <th>Showers</th>
            </tr>
    `;

    for (let i = 0; i < daily.time.length; i++) {
        const day = daily.time[i];
        const tMin = daily.temperature_2m_min[i];
        const tMax = daily.temperature_2m_max[i];
        const sunrise = daily.sunrise[i].split("T")[1];
        const sunset = daily.sunset[i].split("T")[1];
        const rain = daily.rain_sum[i];
        const showers = daily.showers_sum[i];

        html += `
            <tr>
                <td>${day}</td>
                <td>${tMin}${units.temperature_2m_min}</td>
                <td>${tMax}${units.temperature_2m_max}</td>
                <td>${sunrise}</td>
                <td>${sunset}</td>
                <td>${rain}${units.rain_sum}</td>
                <td>${showers}${units.showers_sum}</td>
            </tr>
        `;
    }

    html += `</table>`;
    result.innerHTML = html;

}

function buildCurrentCard(data) {
    const current = data.current;
    const units = data.current_units;

    return `
        <div class="current">
            <p class="current-temp">${current.temperature_2m}${units.temperature_2m}</p>
            <p>Feels like ${current.apparent_temperature}${units.apparent_temperature}</p>
            <p>Humidity: ${current.relative_humidity_2m}${units.relative_humidity_2m}</p>
            <p>Wind: ${current.wind_speed_10m} ${units.wind_speed_10m}</p>
        </div>
    `;
}

async function loadWeather() {
    const cityName = cityInput.value.trim();

    if (cityName === "") {
        result.textContent = "Please enter a city name.";
        return;
    }

    result.textContent = "Loading...";

    let place;
    try {
        place = await getCoordinates(cityName);
    } catch (error) {
        result.textContent = error.message;
        return;
    }

    try {
        const data = await getForecast(place);
        renderForecast(place, data);
    } catch (error) {
        result.textContent = `Could not fetch weather data: ${error.message}`;
    }
}
    
button.addEventListener("click", loadWeather);

function handleEnter(event) {
    if (event.key === "Enter") {
        loadWeather();
    }
}

cityInput.addEventListener("keydown", handleEnter);
    

