import React, { useState, useEffect } from 'react';
import { 
  Cloud, 
  Search, 
  AlertTriangle, 
  Thermometer, 
  Droplets, 
  Wind, 
  Navigation,
  Download,
  Calendar,
  Waves
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  CartesianGrid 
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Helper for tailwind class merging
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [cityInfo, setCityInfo] = useState<any>(null);
  const [error, setError] = useState('');

  // Default: New York
  useEffect(() => {
    fetchWeather(40.7128, -74.006, "New York");
  }, []);

  const searchCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.trim()) return;
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(search)}`);
      const results = await res.json();
      if (results && results.length > 0) {
        const top = results[0];
        setCityInfo(top);
        fetchWeather(top.latitude, top.longitude, top.name);
      } else {
        setError('City not found');
      }
    } catch (err) {
      setError('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const fetchWeather = async (lat: number, lon: number, city: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}&city=${city}`);
      const data = await res.json();
      setWeatherData(data.weather);
      setAlerts(data.alerts);
      if (!cityInfo) setCityInfo({ name: city });
    } catch (err) {
      setError('Failed to fetch weather');
    } finally {
      setLoading(false);
    }
  };

  // Extract chart data
  const hourlyData = weatherData?.hourly?.time?.slice(0, 24).map((time: string, i: number) => ({
    time: new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    temp: weatherData.hourly.temperature_2m[i],
    rain: weatherData.hourly.precipitation_probability[i],
  })) || [];

  return (
    <div className="min-h-screen bg-[#0a0c10] text-gray-100 font-sans selection:bg-blue-500/30">
      {/* Header */}
      <header className="border-b border-gray-800 bg-[#0a0c10]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Cloud className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">WeatherAlert Pro</span>
          </div>

          <form onSubmit={searchCity} className="relative w-full max-w-md hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search city (e.g. London, Delhi)..." 
              className="w-full bg-gray-900 border border-gray-800 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>

          <button className="flex items-center gap-2 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors">
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        
        {/* Alerts Section */}
        {alerts.length > 0 && (
          <div className="space-y-3">
            {alerts.map((alert, i) => (
              <div 
                key={i} 
                className={cn(
                  "p-4 rounded-xl border flex items-start gap-4 animate-in fade-in slide-in-from-top-4 duration-500",
                  alert.severity === 'critical' ? "bg-red-500/10 border-red-500/20 text-red-400" : "bg-amber-500/10 border-amber-500/20 text-amber-400"
                )}
              >
                <AlertTriangle className={cn("w-6 h-6 shrink-0", alert.severity === 'critical' ? "text-red-500" : "text-amber-500")} />
                <div>
                  <h4 className="font-bold text-sm uppercase tracking-wider">{alert.type} ALERT</h4>
                  <p className="text-sm opacity-90">{alert.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Current Info Grids */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Card */}
          <div className="lg:col-span-2 bg-gray-900/50 border border-gray-800 rounded-3xl p-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
              <Cloud className="w-48 h-48" />
            </div>

            <div className="relative z-10">
              <div className="flex items-center gap-3 text-gray-400 mb-2">
                <Navigation className="w-4 h-4" />
                <span className="text-sm font-medium">{cityInfo?.name || "Loading..."}</span>
                <span className="bg-gray-800 px-2 py-0.5 rounded text-[10px] uppercase">{cityInfo?.country_code || "INT"}</span>
              </div>
              
              <div className="flex items-baseline gap-2">
                <h1 className="text-7xl font-light tracking-tighter leading-none">
                  {weatherData?.current?.temperature_2m ?? "--"}°
                </h1>
                <span className="text-2xl text-gray-500">C</span>
              </div>

              <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-gray-500 text-xs">
                    <Thermometer className="w-3 h-3" /> Real Feel
                  </div>
                  <div className="font-semibold">{weatherData?.current?.temperature_2m ?? "--"}°C</div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-gray-500 text-xs">
                    <Droplets className="w-3 h-3" /> Humidity
                  </div>
                  <div className="font-semibold">{weatherData?.current?.relative_humidity_2m ?? "--"}%</div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-gray-500 text-xs">
                    <Wind className="w-3 h-3" /> Wind Speed
                  </div>
                  <div className="font-semibold">{weatherData?.current?.wind_speed_10m ?? "--"} m/s</div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-gray-500 text-xs">
                    <Waves className="w-3 h-3" /> Pressure
                  </div>
                  <div className="font-semibold">1012 hPa</div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Summary */}
          <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-sm">Tomorrow's Forecast</h3>
                <Calendar className="w-4 h-4 text-gray-500" />
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">High / Low</span>
                  <span className="text-sm font-medium">
                    {weatherData?.daily?.temperature_2m_max[1] ?? "--"}° / {weatherData?.daily?.temperature_2m_min[1] ?? "--"}°
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Rain Prob.</span>
                  <span className="text-sm font-medium">
                    {weatherData?.daily?.precipitation_probability_max[1] ?? "0"}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Wind Gusts</span>
                  <span className="text-sm font-medium">Moderate</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-800">
              <div className="text-xs text-gray-500 mb-2">Weekly Summary</div>
              <p className="text-xs text-gray-400 leading-relaxed">
                Intermittent cloud cover expected over the next 48 hours. Minimal risk of precipitation until Wednesday.
              </p>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-6">
            <h3 className="text-sm font-semibold mb-6 flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              Temperature Trend (24h)
            </h3>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={hourlyData}>
                  <defs>
                    <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <XAxis dataKey="time" hide />
                  <YAxis hide domain={['auto', 'auto']} />
                  <Line 
                    type="monotone" 
                    dataKey="temp" 
                    stroke="#3b82f6" 
                    strokeWidth={3} 
                    dot={false}
                    animationDuration={1500}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-6">
            <h3 className="text-sm font-semibold mb-6 flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              Precipitation Probability (%)
            </h3>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={hourlyData}>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '12px' }}
                  />
                  <XAxis dataKey="time" hide />
                  <YAxis hide />
                  <Area 
                    type="step" 
                    dataKey="rain" 
                    stroke="#10b981" 
                    fill="#10b98120"
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

      </main>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-[#0a0c10]/60 backdrop-blur-sm z-[100] flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
            <span className="text-sm font-medium animate-pulse">Syncing weather data...</span>
          </div>
        </div>
      )}
    </div>
  );
}
