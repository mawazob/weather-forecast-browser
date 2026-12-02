
const result = document.querySelector('#result');
const button = document.querySelector('button');
const cityInput = document.querySelector('#city');

const defaultButtonText = button.textContent;

const WEATHER_DESCRIPTIONS = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Light freezing drizzle",
    57: "Dense freezing drizzle",
    61: "Light rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",
    71: "Light snow",
    73: "Moderate snow",
    75: "Heavy snow",
    77: "Snow grains",
    80: "Light rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Light snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
};

function describeWeather(code) {
    return WEATHER_DESCRIPTIONS[code] ?? "Unknown conditions";
}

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
        current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,rain_sum,showers_sum",
        timezone: "auto",
        forecast_days: 3,
    };

    const queryString = new URLSearchParams(params).toString();
    const response = await fetch(`${url}?${queryString}`);

    if (!response.ok) {
        throw new Error(`Server replied with status ${response.status}`);
    }

    return await response.json();
}

async function getCountry(countryCode) {
    if (!countryCode) {
        throw new Error("No country code for this place.");
    }

    const url = `https://countries.dev/alpha/${countryCode}`;
    const params = {
        fields: "name,capital,population,languages,currencies,flags,flag",
    };

    const queryString = new URLSearchParams(params).toString();

    let response;
    try {
        response = await fetch(`${url}?${queryString}`);
    } catch {
        throw new Error("Could not reach the country service.");
    }

    if (response.status === 404) {
        throw new Error("No country information found for this code.");
    }

    if (!response.ok) {
        throw new Error(`Country lookup failed (status ${response.status}).`);
    }

    return await response.json();
}

function formatDay(isoDate) {
    return new Date(isoDate).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
    });
}

function round(value, decimals = 0) {
    const factor = 10 ** decimals;
    return Math.round(value * factor) / factor;
}

function buildForecastHtml(place, data) {
    const daily = data.daily;
    const units = data.daily_units;

    const localTime = new Date().toLocaleString("en-US", {
        timeZone: data.timezone,
        dateStyle: "full",
        timeStyle: "short",
    });

    const placeName = [place.name, place.admin1, place.country].filter(Boolean).join(", ");
    let html = `
        <p class="summary">
            <strong>City / Place</strong>: ${placeName}<br>
            <strong>Local date & time</strong>: ${localTime}
        </p>    

        ${buildCurrentCard(data)}
        
        <div class="table-wrap">
        <table>
            <tr>
                <th>Date</th>
                <th>Conditions</th>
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
        const conditions = describeWeather(daily.weather_code[i]);
        const tMin = round(daily.temperature_2m_min[i]);
        const tMax = round(daily.temperature_2m_max[i]);
        const sunrise = daily.sunrise[i].split("T")[1];
        const sunset = daily.sunset[i].split("T")[1];
        const rain = round(daily.rain_sum[i], 1);
        const showers = round(daily.showers_sum[i], 1);

        html += `
            <tr>
                <td>${formatDay(day)}</td>
                <td>${conditions}</td>
                <td>${tMin}${units.temperature_2m_min}</td>
                <td>${tMax}${units.temperature_2m_max}</td>
                <td>${sunrise}</td>
                <td>${sunset}</td>
                <td>${rain}${units.rain_sum}</td>
                <td>${showers}${units.showers_sum}</td>
            </tr>
        `;
    }

    html += `</table></div>`;
    return html;

}

function buildCurrentCard(data) {
    const current = data.current;
    const units = data.current_units;

    return `
        <div class="current">
            <p class="current-temp">${round(current.temperature_2m)}${units.temperature_2m}</p>
            <p class="current-desc">${describeWeather(current.weather_code)}</p>
            <p>Feels like ${round(current.apparent_temperature)}${units.apparent_temperature}</p>
            <p>Humidity: ${current.relative_humidity_2m}${units.relative_humidity_2m}</p>
            <p>Wind: ${round(current.wind_speed_10m)} ${units.wind_speed_10m}</p>
        </div>
    `;
}

function buildCountryCard(country) {
    const languages = country.languages.map(lang => lang.name).join(", ");
    const currencies = country.currencies.map(cur => `${cur.name} (${cur.code})`).join(", ");

    return `
        <div class="country">
            <img class="country-flag" src="${country.flags.svg}" alt="Flag of ${country.name}">
            <h2>${country.name}</h2>
            <p>Capital: ${country.capital || "N/A"}</p>
            <p>Population: ${country.population.toLocaleString("en-US")}</p>
            <p>Languages: ${languages || "N/A"}</p>
            <p>Currency: ${currencies || "N/A"}</p>
        </div>
    `;
}

async function showWeatherFor(cityName) {

    result.textContent = "Loading...";

    let place;
    try {
        place = await getCoordinates(cityName);
    } catch (error) {
        result.textContent = error.message;
        return;
    }

    const [forecastResult, countryResult] = await Promise.allSettled([
        getForecast(place),
        getCountry(place.country_code),
    ]);

    let html = "";

    if (forecastResult.status === "fulfilled") {
        html += buildForecastHtml(place, forecastResult.value);
    } else {
        html += `<p class="error">Could not fetch weather data: ${forecastResult.reason.message}</p>`;
    }

    if (countryResult.status === "fulfilled") {
        html += buildCountryCard(countryResult.value);
    } else {
        html += `<p class="error">Could not load country info: ${countryResult.reason.message}</p>`;
    }

    result.innerHTML = html;
}

function setBusy(isBusy) {
    button.disabled = isBusy;
    button.textContent = isBusy ? "Loading..." : defaultButtonText;
}

async function loadWeather() {
    if (button.disabled) {
        return;
    }

    const cityName = cityInput.value.trim();

    if (cityName === "") {
        result.textContent = "Please enter a city name.";
        return;
    }

    setBusy(true);
    try {
        await showWeatherFor(cityName);
    } finally {
        setBusy(false);
    }
}
    
button.addEventListener("click", loadWeather);

function handleEnter(event) {
    if (event.key === "Enter") {
        loadWeather();
    }
}

cityInput.addEventListener("keydown", handleEnter);
    

