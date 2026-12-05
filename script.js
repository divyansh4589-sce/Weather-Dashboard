
// Getting HTML Elements
var form = document.getElementById("form");
var cityInput = document.getElementById("city");
var searchBtn = document.getElementById("searchBtn");
var statusText = document.getElementById("status");


// Weather Code Information
var weatherCodes = {

    0: ["Clear Sky", "☀"],
    1: ["Mainly Clear", "☀"],
    2: ["Partly Cloudy", "☁"],
    3: ["Overcast", "☁"],

    45: ["Foggy", "≋"],
    48: ["Rime Fog", "≋"],

    51: ["Light Drizzle", "☂"],
    53: ["Drizzle", "☂"],
    55: ["Heavy Drizzle", "☂"],

    61: ["Light Rain", "☂"],
    63: ["Moderate Rain", "☂"],
    65: ["Heavy Rain", "☂"],

    71: ["Light Snow", "❄"],
    73: ["Moderate Snow", "❄"],
    75: ["Heavy Snow", "❄"],

    80: ["Rain Showers", "☂"],
    81: ["Moderate Showers", "☂"],
    82: ["Heavy Showers", "☂"],

    95: ["Thunderstorm", "⚡"],
    96: ["Thunderstorm", "⚡"],
    99: ["Heavy Thunderstorm", "⚡"]

};


// Function to Find City
async function findCity(name) {

    var url = "https://geocoding-api.open-meteo.com/v1/search?count=1&name="
        + encodeURIComponent(name);

    var response = await fetch(url);

    if (!response.ok) {
        throw new Error("The search service is not responding.");
    }

    var data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please enter a valid city.");
    }

    var city = data.results[0];

    return {
        name: city.name,
        country: city.country,
        lat: city.latitude,
        lon: city.longitude
    };

}


// Function to Get Weather
async function getWeather(lat, lon) {

    var url = "https://api.open-meteo.com/v1/forecast?latitude="
        + lat
        + "&longitude=" + lon
        + "&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m"
        + "&daily=weather_code,temperature_2m_max,temperature_2m_min"
        + "&forecast_days=5"
        + "&timezone=auto";

    var response = await fetch(url);

    if (!response.ok) {
        throw new Error("Could not load the weather information.");
    }

    var data = await response.json();

    return data;

}


// Function to Display Current Weather
function displayWeather(city, weather) {

    var current = weather.current;

    var code = current.weather_code;

    var condition = weatherCodes[code];

    if (!condition) {
        condition = ["Unknown Weather", "—"];
    }

    document.getElementById("cityName").textContent = city.name;

    document.getElementById("countryName").textContent = city.country;

    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m) + "°C";

    document.getElementById("weatherDescription").textContent =
        condition[0];

    document.getElementById("weatherIcon").textContent =
        condition[1];

    document.getElementById("feelsLike").textContent =
        Math.round(current.apparent_temperature) + "°C";

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("windSpeed").textContent =
        current.wind_speed_10m + " km/h";

    document.getElementById("precipitation").textContent =
        current.precipitation + " mm";

}


// Function to Display Five Day Forecast
function displayForecast(weather) {

    var forecastContainer = document.getElementById("forecast");

    forecastContainer.innerHTML = "";

    var dates = weather.daily.time;
    var maxTemps = weather.daily.temperature_2m_max;
    var minTemps = weather.daily.temperature_2m_min;
    var codes = weather.daily.weather_code;


    for (var i = 0; i < dates.length; i++) {

        var date = new Date(dates[i] + "T12:00:00");

        var day = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        var condition = weatherCodes[codes[i]];

        if (!condition) {
            condition = ["Unknown", "—"];
        }


        // Creating Forecast Card
        var card = document.createElement("div");

        card.className = "forecast-card";


        // Creating Day
        var dayName = document.createElement("h3");

        dayName.textContent = day;


        // Creating Weather Icon
        var icon = document.createElement("div");

        icon.className = "forecast-icon";

        icon.textContent = condition[1];


        // Creating Weather Condition
        var description = document.createElement("p");

        description.textContent = condition[0];


        // Creating Maximum Temperature
        var maxTemp = document.createElement("p");

        maxTemp.className = "max-temp";

        maxTemp.textContent = "Max: "
            + Math.round(maxTemps[i]) + "°C";


        // Creating Minimum Temperature
        var minTemp = document.createElement("p");

        minTemp.className = "min-temp";

        minTemp.textContent = "Min: "
            + Math.round(minTemps[i]) + "°C";


        // Adding Elements to Card
        card.appendChild(dayName);

        card.appendChild(icon);

        card.appendChild(description);

        card.appendChild(maxTemp);

        card.appendChild(minTemp);


        // Adding Card to Forecast Container
        forecastContainer.appendChild(card);

    }

}


// Main Function to Search Weather
async function searchWeather(name) {

    if (!name) {

        statusText.textContent = "Please enter a city name.";

        return;

    }

    statusText.textContent = "Loading weather information...";

    searchBtn.disabled = true;

    try {

        // Find City
        var city = await findCity(name);

        // Get Weather
        var weather = await getWeather(city.lat, city.lon);

        // Display Information
        displayWeather(city, weather);

        displayForecast(weather);

        statusText.textContent = "Weather updated successfully!";

        // Save Last Searched City
        localStorage.setItem("lastCity", name);

    }

    catch (error) {

        statusText.textContent = error.message;

        if (error instanceof TypeError) {
            statusText.textContent =
                "Network problem. Please check your internet connection.";
        }

    }

    finally {

        searchBtn.disabled = false;

    }

}


// Search Form Event
form.addEventListener("submit", function (e) {

    e.preventDefault();

    var city = cityInput.value.trim();

    searchWeather(city);

});


// Load Last Searched City
var lastCity = localStorage.getItem("lastCity");

if (lastCity) {

    cityInput.value = lastCity;

    searchWeather(lastCity);

}
