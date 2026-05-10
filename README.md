# Project: Weather Forecast & Alert Application

## 📁 Project Structure
- `src/`: React Frontend (Dashboard, Charts, Alerts)
- `api/`: Shared logic for weather parsing and alerts
- `server.ts`: Express backend handling API requests and geocoding
- `python_version/`: Complete Python implementation (FastAPI) for student submission

## 🚀 Getting Started
1. Run `npm install`
2. Run `npm run dev`
3. Open `http://localhost:3000`

## 📊 Tech Stack
- **Frontend**: React 19, Tailwind CSS, Recharts
- **Backend**: Express (Node.js), Open-Meteo API
- **Python Version**: FastAPI, Requests, CSV, Datetime

## 🧠 Interview Preparation
### Top 10 Questions & Answers
1. **Explain your project.**
   - I built a Weather Monitoring & Alert System that integrates with real-time APIs (Open-Meteo) to monitor environmental risks like heatwaves and storms. It computes alerts based on predefined safety thresholds.
2. **How did you handle API rate limits?**
   - I implemented a centralized fetching mechanism. In the Python version, I added error handling for 403/429 status codes to ensure the app doesn't crash during network failures.
3. **What is a "threshold-based alert"?**
   - It's a rule engine logic. For example, if `forecasted_temp > 40`, trigger `SEVERE_HEAT_ALERT`. This turns raw data into actionable insights.
4. **Why use JSON for weather data?**
   - JSON is lightweight and easier to parse than XML in both JavaScript and Python, making it the industry standard for REST APIs.
5. **How did you implement geocoding?**
   - I used a geocoding API to convert user-entered city names (e.g., "Paris") into Latitude/Longitude coordinates required by weather forecast models.
6. **How would you scale this for 1 million users?**
   - I would implement Redis caching to store weather results for 1 hour, reducing redundant API hits to external providers.
7. **What is the difference between current weather and a forecast?**
   - Current weather is observed data; forecast is a simulation-based prediction. My app handles both through different API parameters.
8. **How did you handle timezones?**
   - I used the `timezone=auto` parameter in the API and the `datetime` library in Python to ensure alerts are time-accurate for the local city.
9. **How would you send SMS alerts?**
   - I would integrate the Twilio API in the `check_alerts` logic to trigger a POST request to their SMS gateway whenever a critical alert fires.
10. **Explain your folder structure.**
    - I used a modular structure separating `api` (business logic), `src` (UI), and `python_version` (offline script) to maintain "Separation of Concerns."
