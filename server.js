import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { getCurrentWeatherByCity, getCurrentWeatherByCoords } from "./weather.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

// Serve everything in the project root (so /assets and index.html work)
app.use(express.static(__dirname));

// Home page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// API — /api/weather?q=Colombo  OR  /api/weather?lat=6.9271&lon=79.8612
app.get("/api/weather", async (req, res) => {
  try {
    const { q, lat, lon } = req.query;

    let data;
    if (typeof q === "string" && q.trim()) {
      data = await getCurrentWeatherByCity(q.trim());
    } else if (lat && lon) {
      data = await getCurrentWeatherByCoords(Number(lat), Number(lon));
    } else {
      data = await getCurrentWeatherByCity("Colombo");
    }

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch weather" });
  }
});

app.listen(port, () => {
  console.log(`Listening on http://localhost:${port}`);
});
