// Node 18+ has fetch built in
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const GEOCODE_URL  = "https://geocoding-api.open-meteo.com/v1/search";

/** Fetch current weather by coordinates */
export async function getCurrentWeatherByCoords(lat, lon) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    timezone: "auto",
    current: "temperature_2m,relative_humidity_2m,wind_speed_10m,uv_index"
  });

  const resp = await fetch(`${FORECAST_URL}?${params.toString()}`);
  if (!resp.ok) throw new Error(`Open-Meteo ${resp.status}: ${await resp.text()}`);
  const data = await resp.json();

  const c = data.current ?? {};
  return {
    location: data.timezone ?? "Local time",
    coords: { lat, lon },
    time: c.time || null,
    temperature_2m: c.temperature_2m ?? null,
    relative_humidity_2m: c.relative_humidity_2m ?? null,
    wind_speed_10m: c.wind_speed_10m ?? null,
    uv_index: c.uv_index ?? null
  };
}

/** Geocode a city name, then fetch current weather */
export async function getCurrentWeatherByCity(cityName) {
  const gp = new URLSearchParams({ name: cityName, count: "1", language: "en", format: "json" });
  const g = await fetch(`${GEOCODE_URL}?${gp.toString()}`);
  if (!g.ok) throw new Error(`Geocoding ${g.status}: ${await g.text()}`);
  const gj = await g.json();
  if (!gj.results || gj.results.length === 0) throw new Error(`City not found: ${cityName}`);

  const place = gj.results[0];
  const lat = place.latitude;
  const lon = place.longitude;

  const wx = await getCurrentWeatherByCoords(lat, lon);
  wx.location = [place.name, place.admin1, place.country].filter(Boolean).join(", ");
  wx.coords = { lat, lon };
  return wx;
}
