import os
import requests
import json
import csv
from datetime import datetime
from fastapi import FastAPI, HTTPException

# --------------------------------------------------
# CONFIG & SETTINGS
# --------------------------------------------------
app = FastAPI(title="Weather Forecast & Alert API")

# Default Thresholds
TEMP_THRESHOLD = 38.0  # Celsius
RAIN_THRESHOLD = 60.0  # Percentage
WIND_THRESHOLD = 15.0  # m/s

# --------------------------------------------------
# WEATHER SERVICE (Simulation Mode)
# --------------------------------------------------
class WeatherService:
    def __init__(self, use_simulation=False):
        self.use_simulation = use_simulation

    def get_weather(self, city_name: str):
        if self.use_simulation:
            # Simulated data for student project proof-of-work
            return {
                "city": city_name,
                "current_temp": 40.5,
                "humidity": 12,
                "wind_speed": 18.2,
                "forecast": [
                    {"day": "Monday", "max_temp": 41, "rain_prob": 10},
                    {"day": "Tuesday", "max_temp": 39, "rain_prob": 85},
                ]
            }
        else:
            # Real API call to Open-Meteo
            try:
                # 1. Geocode
                geo_url = f"https://geocoding-api.open-meteo.com/v1/search?name={city_name}&count=1"
                geo_data = requests.get(geo_url).json()
                if not geo_data.get('results'):
                    raise Exception("City not found")
                
                loc = geo_data['results'][0]
                lat, lon = loc['latitude'], loc['longitude']

                # 2. Fetch Weather
                weather_url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,wind_speed_10m&daily=temperature_2m_max,precipitation_probability_max&timezone=auto"
                data = requests.get(weather_url).json()

                return {
                    "city": city_name,
                    "current_temp": data['current']['temperature_2m'],
                    "wind_speed": data['current']['wind_speed_10m'],
                    "daily_max": data['daily']['temperature_2m_max'],
                    "rain_prob": data['daily']['precipitation_probability_max']
                }
            except Exception as e:
                print(f"Error fetching real weather: {e}")
                return None

# --------------------------------------------------
# ALERT ENGINE
# --------------------------------------------------
def check_alerts(weather_data):
    alerts = []
    if weather_data['current_temp'] > TEMP_THRESHOLD:
        alerts.append("HEAT ALERT: Current temperature exceeds threshold!")
    
    if weather_data['wind_speed'] > WIND_THRESHOLD:
        alerts.append("WIND ALERT: High wind speeds detected!")
        
    for i, prob in enumerate(weather_data.get('rain_prob', [])):
        if prob > RAIN_THRESHOLD:
            day = "Today" if i == 0 else f"Day {i}"
            alerts.append(f"RAIN ALERT: {prob}% chance of rain on {day}!")
            
    return alerts

# --------------------------------------------------
# REPORT GENERATION
# --------------------------------------------------
def generate_csv_report(weather_data, alerts):
    filename = f"weather_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
    with open(filename, mode='w', newline='') as file:
        writer = csv.writer(file)
        writer.writerow(["City", "Temp", "Wind", "Alerts"])
        writer.writerow([
            weather_data['city'], 
            weather_data['current_temp'], 
            weather_data['wind_speed'], 
            " | ".join(alerts)
        ])
    return filename

# --------------------------------------------------
# FASTAPI ENDPOINTS
# --------------------------------------------------
@app.get("/weather/{city}")
def read_weather(city: str, simulate: bool = False):
    service = WeatherService(use_simulation=simulate)
    data = service.get_weather(city)
    if not data:
        raise HTTPException(status_code=404, detail="City not found")
    
    alerts = check_alerts(data)
    report_file = generate_csv_report(data, alerts)
    
    return {
        "status": "success",
        "data": data,
        "alerts": alerts,
        "report_generated": report_file
    }

# --------------------------------------------------
# MAIN BLOCK (For terminal execution)
# --------------------------------------------------
if __name__ == "__main__":
    print("-" * 30)
    print(" WEATHER ALERT SYSTEM SIMULATOR ")
    print("-" * 30)
    
    user_city = input("Enter city: ").strip() or "New York"
    choice = input("Run Real API or Simulation? (real/sim): ").lower()
    
    service = WeatherService(use_simulation=(choice == 'sim'))
    weather = service.get_weather(user_city)
    
    if weather:
        found_alerts = check_alerts(weather)
        print(f"\n[+] Processing weather for {user_city}...")
        print(f"    Current Temp: {weather['current_temp']}°C")
        
        if found_alerts:
            print("\n[!] ALERTS DETECTED:")
            for a in found_alerts:
                print(f"    - {a}")
        else:
            print("\n[✓] No dangerous weather detected.")
            
        report = generate_csv_report(weather, found_alerts)
        print(f"\n[✓] Report generated: {report}")
    else:
        print("\n[X] Error: Could not process weather data.")
