"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Cloud,
  Wind,
  Droplets,
  MapPin,
  Search,
  Thermometer,
} from "lucide-react";
import { Card } from "@/components/ui/card";

export default function WeatherComponent() {
  const API_KEY = "7e1c4306fa3429119bbaf14f637531a9";
  const BASE_URL = "https://api.openweathermap.org/data/2.5";
  const AIR_QUALITY_URL = "https://api.openweathermap.org/data/2.5/air_pollution";

  const [query, setQuery] = useState("");
  const [weather, setWeather] = useState<any>(null);
  const [forecast, setForecast] = useState<any[]>([]);
  const [airQuality, setAirQuality] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchLocationWeather();
  }, []);

  const fetchLocationWeather = () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        fetchWeatherDataByCoords(latitude, longitude);
      },
      () => {
        setError("Please enable location access.");
      }
    );
  };

  const fetchWeatherDataByCoords = async (lat: number, lon: number) => {
    setLoading(true);
    setError("");
    try {
      const [weatherRes, forecastRes, airRes] = await Promise.all([
        fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`),
        fetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`),
        fetch(`${AIR_QUALITY_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}`),
      ]);

      const weatherData = await weatherRes.json();
      const forecastData = await forecastRes.json();
      const airData = await airRes.json();

      setWeather({
        temp: Math.round(weatherData.main.temp),
        condition: weatherData.weather[0].main,
        humidity: weatherData.main.humidity,
        windSpeed: weatherData.wind.speed,
        location: `${weatherData.name}, ${weatherData.sys.country}`,
      });

      const dailyForecast = forecastData.list.filter((_: any, idx: number) => idx % 8 === 0);
      setForecast(dailyForecast.slice(0, 5));

      const air = airData.list[0].components;
      setAirQuality({
        co: air.co,
        no2: air.no2,
        o3: air.o3,
        pm2_5: air.pm2_5,
        pm10: air.pm10,
        so2: air.so2,
      });
    } catch (err) {
      setError("Failed to fetch weather data.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeatherByCity = async (cityName: string) => {
    if (!cityName) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${BASE_URL}/weather?q=${cityName}&appid=${API_KEY}&units=metric`);
      const data = await res.json();
      if (data.cod !== 200) throw new Error(data.message);
      const { coord } = data;
      fetchWeatherDataByCoords(coord.lat, coord.lon);
    } catch (err: any) {
      setError("City not found. Please try again.");
      console.error(err);
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchWeatherByCity(query.trim());
  };

  // 🌤️ Function to select emoji based on condition
  const getWeatherEmoji = (condition: string) => {
    switch (condition.toLowerCase()) {
      case "rain":
      case "drizzle":
        return "🌧️";
      case "thunderstorm":
        return "⛈️";
      case "clear":
        return "☀️";
      case "clouds":
        return "☁️";
      case "snow":
        return "❄️";
      case "haze":
      case "mist":
      case "fog":
        return "🌫️";
      case "smoke":
        return "💨";
      default:
        return "🌍";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700 p-6 shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Weather</h2>
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              placeholder="Search city..."
              className="bg-slate-700 text-white px-3 py-2 rounded-lg focus:outline-none"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              type="submit"
              className="p-2 bg-cyan-500 hover:bg-cyan-600 rounded-lg text-white transition"
            >
              <Search size={18} />
            </button>
          </form>
        </div>

        {loading && <p className="text-slate-400 text-sm">Fetching weather data...</p>}
        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        {/* Current Weather */}
        {weather && !loading && (
          <>
            <div className="text-center mb-6">
              {/* Animated Emoji */}
              <motion.div
                key={weather.condition}
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-6xl mb-3"
              >
                {getWeatherEmoji(weather.condition)}
              </motion.div>

              <p className="text-5xl font-bold text-white mb-1">{weather.temp}°C</p>
              <p className="text-slate-400 text-lg">{weather.condition}</p>
              <p className="text-slate-500 text-sm mt-2 flex items-center justify-center">
                <MapPin size={14} className="mr-1 text-cyan-400" />
                {weather.location}
              </p>
            </div>

            {/* Details */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <DetailCard icon={<Droplets size={18} />} label="Humidity" value={`${weather.humidity}%`} />
              <DetailCard icon={<Wind size={18} />} label="Wind" value={`${weather.windSpeed} m/s`} />
              <DetailCard icon={<Thermometer size={18} />} label="Temp" value={`${weather.temp}°C`} />
            </div>

            {/* Air Quality */}
            {airQuality && (
              <div className="mb-6 p-4 rounded-lg bg-slate-700/50 text-slate-300">
                <h3 className="text-white font-semibold mb-2 text-center">Air Quality</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm text-center">
                  <p>CO: <span className="text-white font-semibold">{airQuality.co}</span></p>
                  <p>NO₂: <span className="text-white font-semibold">{airQuality.no2}</span></p>
                  <p>O₃: <span className="text-white font-semibold">{airQuality.o3}</span></p>
                  <p>PM2.5: <span className="text-white font-semibold">{airQuality.pm2_5}</span></p>
                  <p>PM10: <span className="text-white font-semibold">{airQuality.pm10}</span></p>
                  <p>SO₂: <span className="text-white font-semibold">{airQuality.so2}</span></p>
                </div>
              </div>
            )}

            {/* Forecast */}
            <div>
              <h3 className="text-white font-semibold mb-2 text-center">5-Day Forecast</h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {forecast.map((day, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ scale: 1.05 }}
                    className="p-3 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-center"
                  >
                    <p className="text-slate-400 text-sm">
                      {new Date(day.dt * 1000).toLocaleDateString("en-US", { weekday: "short" })}
                    </p>
                    <p className="text-3xl my-2">
                      {getWeatherEmoji(day.weather[0].main)}
                    </p>
                    <p className="text-white font-bold">
                      {Math.round(day.main.temp)}°C
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </>
        )}
      </Card>
    </motion.div>
  );
}

// Reusable DetailCard
const DetailCard = ({ icon, label, value }: { icon: any; label: string; value: string }) => (
  <motion.div
    whileHover={{ scale: 1.05 }}
    className="p-3 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-center"
  >
    <div className="flex justify-center items-center gap-2 text-slate-400 text-sm mb-1">
      {icon}
      <span>{label}</span>
    </div>
    <p className="text-white text-xl font-semibold">{value}</p>
  </motion.div>
);
