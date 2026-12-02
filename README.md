# City Weather Dashboard

Type a city name and get its current weather, a 3-day forecast, and basic facts about its country.

**Live demo:** [mawazob.github.io/weather-forecast-browser](https://mawazob.github.io/weather-forecast-browser/)

## What it shows

- **Current weather:** temperature, feels-like temperature, conditions (such as "Partly cloudy"), humidity and wind speed.
- **3-day forecast:** a table with the conditions, minimum and maximum temperature, sunrise, sunset, rain and showers for today and the next two days.
- **Country info:** flag, capital, population, languages and currency.

## How to use it

1. Open the live demo (or see "Run it on your computer" below).
2. Type a city name, for example `Nairobi`.
3. Click **Get Forecast** or press Enter.

If several cities share a name, the app uses the first match and shows the city, region and country in the heading, so you can see which one you got.

## How it works

The app runs entirely in the browser and combines three free APIs, none of which needs an API key:

1. **[Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)** turns the city name into coordinates and a country code.
2. **[Open-Meteo Forecast API](https://open-meteo.com/en/docs)** returns the current weather and the daily forecast for those coordinates.
3. **[countries.dev](https://countries.dev/docs/api/alpha)** returns the country's details from its country code.

The forecast and country requests are sent at the same time, and each one fails independently. If the country service is down, the weather still appears, and the other way around.

## Built with

- HTML, CSS and vanilla JavaScript, with no frameworks or build step
- Hosted on GitHub Pages

## Run it on your computer

1. Download the project (green **Code** button, then **Download ZIP**) and unzip it.
2. Double-click `index.html` to open it in your browser.

An internet connection is needed, because all the data comes from the APIs above.

## Limitations

- Only the first matching city is used, with no list to choose from.
- Forecasts are model estimates, so treat them as a guide.

## Future improvements

- **Choose between cities with the same name.** Show a short list of matches (for example, the several Springfields) instead of always using the first one.
- **Temperature units.** A °C / °F toggle, since the API supports both.
- **"Use my location" button.** Fill in the weather from the browser's location, with the user's permission.
- **Search suggestions.** Offer matching city names as the user types.
- **More forecast detail.** Add the chance of rain and an hourly view for today.
- **Remember the last search.** Reopen the page with the previous city already loaded.
- **Accessibility.** Test with a keyboard and a screen reader, and improve the table markup.

## Project history

This project began as a 7-day forecast tool that took latitude and longitude. That version is kept as the [`v1-coordinates` tag](https://github.com/mawazob/weather-forecast-browser/tree/v1-coordinates). The commit history shows how it grew into the current app.

## Built by

Brian Mawazo