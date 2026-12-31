
const API_KEY = 'weather-secret-123';

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const message = document.getElementById('message');
const weatherResult = document.getElementById('weatherResult');

searchBtn.addEventListener('click', getWeather);

cityInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    getWeather();
  }
});

async function getWeather() {
  const city = cityInput.value.trim();

  if (!city) {
    message.textContent = 'Please enter a city name.';
    weatherResult.hidden = true;
    return;
  }

  message.textContent = 'Loading weather...';
  weatherResult.hidden = true;
  searchBtn.disabled = true;

  try {
    const response = await fetch(
      `/weather?city=${encodeURIComponent(city)}`,
      {
        headers: {
          'x-api-key': API_KEY,
        },
      },
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message?.message || 'Unable to fetch weather.',
      );
    }

    const weather = result.data;

    document.getElementById('cityName').textContent =
      `${weather.city}, ${weather.country}`;

    document.getElementById('temperature').textContent =
      `${weather.current.temperature_2m} ${weather.units.temperature_2m}`;

    document.getElementById('feelsLike').textContent =
      `${weather.current.apparent_temperature} ${weather.units.apparent_temperature}`;

    document.getElementById('humidity').textContent =
      `${weather.current.relative_humidity_2m}%`;

    document.getElementById('windSpeed').textContent =
      `${weather.current.wind_speed_10m} ${weather.units.wind_speed_10m}`;

    document.getElementById('condition').textContent =
      `Weather code: ${weather.current.weather_code}`;

    message.textContent = '';
    weatherResult.hidden = false;

  } catch (error) {
    message.textContent = error.message;
  } finally {
    searchBtn.disabled = false;
  }
}
