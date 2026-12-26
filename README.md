# Weather app

Current weather for any city, or for your own location, in plain JavaScript.

**[Open the live app](https://nominewgit-hub.github.io/Weather-App/)**

![Weather card for Abbottabad showing temperature, humidity, wind, sunrise and sunset](docs/screenshot.png)

## What it does

- Finds a city by name, including names with accents such as São Paulo
- Uses your location only when you press the pin button
- Shows temperature, conditions, humidity, wind, cloud cover, and sunrise and sunset in the city's own time
- Changes the background with the weather, including a night version
- Explains what went wrong when a city is not found, location is blocked or the network is down

## How it works

1. The [Open-Meteo](https://open-meteo.com/) geocoding service turns the city name into coordinates.
2. The Open-Meteo forecast service returns the current weather for those coordinates.
3. `scripts.js` turns the numeric weather code into words, an icon and a background.

Open-Meteo needs no API key, so the project contains no secrets. If you search twice quickly, the app ignores the slower, older answer.

## Run it

Download the files and open `index.html` in a browser. There is nothing to install.

## Limits

- Shows current weather only, with no forecast
- Picks the best match when several cities share a name
- Temperatures are in Celsius only

## Credits

Weather data by [Open-Meteo.com](https://open-meteo.com/), licensed under CC BY 4.0. Layout uses Bootstrap and Font Awesome. This project started as a task in the Internee.pk frontend internship, 2026.

## Licence

[MIT](LICENSE)
