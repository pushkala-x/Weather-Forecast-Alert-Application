import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fetch from "node-fetch";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API: Search City (Geocoding)
  app.get("/api/search", async (req, res) => {
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: "City name required" });
    
    try {
      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${q}&count=5&language=en&format=json`);
      const data = await response.json();
      res.json(data.results || []);
    } catch (error) {
      res.status(500).json({ error: "Geocoding failed" });
    }
  });

  // API: Fetch Weather & Compute Alerts
  app.get("/api/weather", async (req, res) => {
    const { lat, lon, city } = req.query;
    if (!lat || !lon) return res.status(400).json({ error: "Missing coordinates" });

    try {
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=auto`;
      const response = await fetch(weatherUrl);
      const data: any = await response.json();

      // ALERT LOGIC
      const alerts = [];
      
      // 1. Heat Alert
      const maxTemp = data.daily.temperature_2m_max[0];
      if (maxTemp > 38) {
        alerts.push({
          type: "HEAT",
          severity: "critical",
          message: `Extreme heat detected! Expected high of ${maxTemp}°C in ${city}. Stay hydrated.`
        });
      }

      // 2. Rain Alert
      const rainProb = data.daily.precipitation_probability_max[0];
      if (rainProb > 60) {
        alerts.push({
          type: "RAIN",
          severity: "warn",
          message: `High chance of rain (${rainProb}%) in ${city}. Carry an umbrella!`
        });
      }

      // 3. Wind Alert
      const windSpeed = data.current.wind_speed_10m;
      if (windSpeed > 15) {
        alerts.push({
          type: "WIND",
          severity: "info",
          message: `Strong winds at ${windSpeed} m/s in ${city}. Secure loose items.`
        });
      }

      res.json({ weather: data, alerts });
    } catch (error) {
      res.status(500).json({ error: "Weather fetch failed" });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
