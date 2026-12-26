/* Weather data: Open-Meteo (https://open-meteo.com), no API key needed. */
const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

/* ================= WEATHER CODES (WMO) ================= */
const CONDITIONS = {
  0: ['Clear sky', 'clear'],
  1: ['Mostly clear', 'clear'],
  2: ['Partly cloudy', 'clouds'],
  3: ['Overcast', 'clouds'],
  45: ['Fog', 'fog'],
  48: ['Freezing fog', 'fog'],
  51: ['Light drizzle', 'rain'],
  53: ['Drizzle', 'rain'],
  55: ['Heavy drizzle', 'rain'],
  56: ['Light freezing drizzle', 'rain'],
  57: ['Freezing drizzle', 'rain'],
  61: ['Light rain', 'rain'],
  63: ['Rain', 'rain'],
  65: ['Heavy rain', 'rain'],
  66: ['Light freezing rain', 'rain'],
  67: ['Freezing rain', 'rain'],
  71: ['Light snow', 'snow'],
  73: ['Snow', 'snow'],
  75: ['Heavy snow', 'snow'],
  77: ['Snow grains', 'snow'],
  80: ['Light showers', 'rain'],
  81: ['Showers', 'rain'],
  82: ['Heavy showers', 'rain'],
  85: ['Light snow showers', 'snow'],
  86: ['Heavy snow showers', 'snow'],
  95: ['Thunderstorm', 'storm'],
  96: ['Thunderstorm with hail', 'storm'],
  99: ['Severe thunderstorm with hail', 'storm']
};

const ICONS = { clear: '☀️', clouds: '☁️', fog: '🌫️', rain: '🌧️', snow: '❄️', storm: '⛈️' };

/* ================= DOM ================= */
const $ = id => document.getElementById(id);

function show(section) {
  $('welcome').hidden = section !== 'welcome';
  $('weatherCard').hidden = section !== 'card';
  $('errorMessage').hidden = section !== 'error';
  $('loadingSpinner').hidden = section !== 'loading';
}

function showError(message) {
  $('errorMessage').textContent = message;
  show('error');
}

function render(place, { current, daily }) {
  const [description, group] = CONDITIONS[current.weather_code] || ['Unknown conditions', 'clouds'];
  const isNight = current.is_day === 0;

  $('cityName').textContent = place;
  $('temperature').textContent = `${Math.round(current.temperature_2m)}°C`;
  $('weatherIcon').textContent = group === 'clear' && isNight ? '🌙' : ICONS[group];
  $('description').textContent = description;
  $('humidity').textContent = `${current.relative_humidity_2m}%`;
  $('windSpeed').textContent = `${current.wind_speed_10m.toFixed(1)} m/s`;
  $('cloudiness').textContent = `${current.cloud_cover}%`;
  // Times arrive in the city's own time zone, for example "2026-12-26T07:11"
  $('localTime').textContent = current.time.slice(11, 16);
  $('sunrise').textContent = daily.sunrise[0].slice(11, 16);
  $('sunset').textContent = daily.sunset[0].slice(11, 16);

  document.body.dataset.weather = group === 'clear' && isNight ? 'night' : group;
  show('card');
}

/* ================= API ================= */
async function getJSON(url, params) {
  const response = await fetch(`${url}?${new URLSearchParams(params)}`);
  if (!response.ok) throw new Error('The weather service is not responding. Please try again.');
  return response.json();
}

async function findCity(name) {
  const { results } = await getJSON(GEOCODE_URL, { name, count: 1, language: 'en', format: 'json' });
  if (!results) throw new Error(`No city found for "${name}". Check the spelling and try again.`);
  const [{ latitude, longitude, name: city, country }] = results;
  return { latitude, longitude, label: [city, country].filter(Boolean).join(', ') };
}

function getWeather({ latitude, longitude }) {
  return getJSON(FORECAST_URL, {
    latitude,
    longitude,
    current: 'temperature_2m,relative_humidity_2m,is_day,weather_code,cloud_cover,wind_speed_10m',
    daily: 'sunrise,sunset',
    timezone: 'auto',
    forecast_days: 1,
    wind_speed_unit: 'ms'
  });
}

let latestRequest = 0;

// Ignores a slow earlier search if a newer one has started
async function load(getPlace) {
  const request = ++latestRequest;
  show('loading');
  try {
    const place = await getPlace();
    const weather = await getWeather(place);
    if (request === latestRequest) render(place.label, weather);
  } catch (error) {
    if (request !== latestRequest) return;
    const offline = error instanceof TypeError; // fetch() throws this when the network fails
    showError(offline ? 'Could not reach the weather service. Check your connection.' : error.message);
  }
}

/* ================= LOCATION ================= */
function getPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Your browser does not support location. Search for a city instead.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude, label: 'Your location' }),
      ({ code }) => reject(new Error(code === 1
        ? 'Location access was denied. Search for a city instead.'
        : 'Your location is unavailable. Search for a city instead.')),
      { timeout: 10000 }
    );
  });
}

/* ================= EVENTS ================= */
$('cityForm').addEventListener('submit', event => {
  event.preventDefault();
  const city = $('cityInput').value.trim();
  if (city.length < 2) {
    showError('Please enter a city name.');
    $('cityInput').focus();
    return;
  }
  load(() => findCity(city));
});

$('locationBtn').addEventListener('click', () => load(getPosition));
