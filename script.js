
const result = document.querySelector('#result');
const button = document.querySelector('button');
const lat = document.querySelector('#lat');
const lon = document.querySelector('#lon');

async function loadWeather() {

    if (lat.value === "" || lon.value === "") {
        result.textContent = "Please enter both a latitude and longitude.";
        return;
    }

    const latitude = Number(lat.value);
    const longitude = Number(lon.value);

    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
        result.textContent = `Latitude must range from -90 to 90, and longitude must range from -180 to 180.\n 
        Your values: ${latitude} | ${longitude}.`;
        return;
    }

    const url = "https://api.open-meteo.com/v1/forecast";
    const params = {
        latitude: latitude,
        longitude: longitude,
        daily: "temperature_2m_max,temperature_2m_min,sunrise,sunset,rain_sum,showers_sum",
        timezone: "auto",
        forecast_days: 7,
    };

    const queryString = new URLSearchParams(params).toString();

    result.textContent = "Loading...";

    try {
        const response = await fetch(`${url}?${queryString}`);

        if (!response.ok) {
            throw new Error(`Server replied with status ${response.status}`);
        }

        const data = await response.json();
        const daily = data.daily;
        const units = data.daily_units;

        const localTime = new Date().toLocaleString("en-GB", {
            timeZone: data.timezone,
            dateStyle: "full",
            timeStyle: "short",
        });

        let html = `
            <p class="summary">
                Forecast for (${data.timezone})<br>
                Local time: ${localTime}
            </p>            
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

lat.addEventListener("keydown", handleEnter);
lon.addEventListener("keydown", handleEnter);

