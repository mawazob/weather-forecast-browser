// const url = "https://api.open-meteo.com/v1/forecast";
// const params = {
//     latitude: 34,
//     longitude: 24,
//     daily: "temperature_2m_max,temperature_2m_min,sunrise,sunset,rain_sum,showers_sum",
//     timezone: "auto",
//     forecast_days: 7,
// };
// console.log(params);
const response = await fetch("https://open-meteo.com/en/docs?hourly=&timezone=auto&daily=sunrise,sunset,rain_sum,showers_sum,temperature_2m_max,temperature_2m_min");
console.log(response);
const data = await response.json();

console.log(data)