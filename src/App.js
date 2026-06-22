 import { useState } from "react";

const API_KEY = "cb6acc50ff0050828a9113e585c39136"; 

const weatherIcons = {
  sunny: "☀️", clear: "☀️", cloudy: "☁️", overcast: "☁️",
  rain: "🌧️", drizzle: "🌦️", storm: "⛈️", snow: "❄️",
  fog: "🌫️", windy: "💨", haze: "🌫️", mist: "🌫️",
  thunderstorm: "⛈️", "partly cloudy": "⛅",
};

function getWeatherIcon(desc = "") {
  const lower = desc.toLowerCase();
  for (const [key, icon] of Object.entries(weatherIcons)) {
    if (lower.includes(key)) return icon;
  }
  return "🌡️";
}

function kelvinToCelsius(k) {
  return Math.round(k - 273.15);
}

function formatTime(unix, offset) {
  const date = new Date((unix + offset) * 1000);
  return date.toUTCString().slice(17, 22);
}

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchWeather() {
    if (!city.trim()) return;
    setLoading(true);
    setError("");
    setWeather(null);
    setForecast([]);

    try {
      // Current weather
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}`
      );
      if (!res.ok) throw new Error(res.status === 404 ? "City not found" : "API error");
      const data = await res.json();

      setWeather({
        city: data.name,
        country: data.sys.country,
        temperature: kelvinToCelsius(data.main.temp),
        feels_like: kelvinToCelsius(data.main.feels_like),
        humidity: data.main.humidity,
        wind_speed: Math.round(data.wind.speed * 3.6),
        description: data.weather[0].description,
        visibility: Math.round((data.visibility || 10000) / 1000),
        pressure: data.main.pressure,
        sunrise: formatTime(data.sys.sunrise, data.timezone),
        sunset: formatTime(data.sys.sunset, data.timezone),
      });

      // 3-day forecast
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}`
      );
      const forecastData = await forecastRes.json();

      const days = {};
      forecastData.list.forEach((item) => {
        const date = new Date(item.dt * 1000);
        const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
        if (!days[dayName]) {
          days[dayName] = { highs: [], lows: [], desc: item.weather[0].description };
        }
        days[dayName].highs.push(kelvinToCelsius(item.main.temp_max));
        days[dayName].lows.push(kelvinToCelsius(item.main.temp_min));
      });

      const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
      const nextDays = Object.entries(days)
        .filter(([d]) => d !== today)
        .slice(0, 3)
        .map(([day, v]) => ({
          day,
          high: Math.max(...v.highs),
          low: Math.min(...v.lows),
          description: v.desc,
        }));

      setForecast(nextDays);
    } catch (err) {
      setError(err.message || "Failed to fetch weather. Check your API key.");
    } finally {
      setLoading(false);
    }
  }

  const icon = weather ? getWeatherIcon(weather.description) : null;

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #1e3a5f 0%, #2d6a9f 50%, #1e3a5f 100%)", fontFamily: "system-ui, sans-serif", padding: "2rem 1rem" }}>
      <div style={{ maxWidth: 680, margin: "0 auto" }}>

        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h1 style={{ color: "#fff", fontSize: "2rem", fontWeight: 700, margin: 0 }}>🌤️ WeatherNow</h1>
          <p style={{ color: "rgba(255,255,255,0.7)", marginTop: 8, fontSize: "0.95rem" }}>Real-time weather for any city in the world</p>
        </div>

        <div style={{ display: "flex", gap: 10, marginBottom: "1.5rem" }}>
          <input
            type="text"
            value={city}
            onChange={e => setCity(e.target.value)}
            onKeyDown={e => e.key === "Enter" && fetchWeather()}
            placeholder="Enter city name (e.g. Tokyo, Paris, Mumbai...)"
            style={{ flex: 1, padding: "0.85rem 1.25rem", borderRadius: 12, border: "none", fontSize: "1rem", outline: "none", background: "rgba(255,255,255,0.15)", color: "#fff" }}
          />
          <button
            onClick={fetchWeather}
            disabled={loading || !city.trim()}
            style={{ padding: "0.85rem 1.5rem", borderRadius: 12, border: "none", background: loading ? "rgba(255,255,255,0.3)" : "#fff", color: loading ? "#fff" : "#1e3a5f", fontWeight: 700, fontSize: "0.95rem", cursor: loading ? "not-allowed" : "pointer" }}
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        {error && (
          <div style={{ background: "rgba(255,80,80,0.25)", borderRadius: 12, padding: "1rem 1.25rem", color: "#fff", marginBottom: "1.5rem" }}>
            ⚠️ {error}
          </div>
        )}

        {loading && (
          <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 20, padding: "2rem", textAlign: "center", color: "rgba(255,255,255,0.7)" }}>
            <div style={{ fontSize: "3rem", marginBottom: 8 }}>🔍</div>
            <p>Fetching weather for <strong style={{ color: "#fff" }}>{city}</strong>...</p>
          </div>
        )}

        {weather && !loading && (
          <div>
            <div style={{ background: "rgba(255,255,255,0.12)", borderRadius: 24, padding: "2rem", marginBottom: "1rem", border: "1px solid rgba(255,255,255,0.2)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
                <div>
                  <h2 style={{ color: "#fff", fontSize: "1.75rem", fontWeight: 700, margin: 0 }}>{weather.city}, {weather.country}</h2>
                  <p style={{ color: "rgba(255,255,255,0.75)", margin: "4px 0 0", fontSize: "1rem", textTransform: "capitalize" }}>{icon} {weather.description}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "4rem", fontWeight: 700, color: "#fff", lineHeight: 1 }}>{weather.temperature}°C</div>
                  <div style={{ color: "rgba(255,255,255,0.65)", fontSize: "0.9rem" }}>Feels like {weather.feels_like}°C</div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 12, marginTop: "1.75rem" }}>
                {[
                  { label: "Humidity", value: `${weather.humidity}%`, icon: "💧" },
                  { label: "Wind", value: `${weather.wind_speed} km/h`, icon: "💨" },
                  { label: "Visibility", value: `${weather.visibility} km`, icon: "👁️" },
                  { label: "Pressure", value: `${weather.pressure} hPa`, icon: "🌡️" },
                  { label: "Sunrise", value: weather.sunrise, icon: "🌅" },
                  { label: "Sunset", value: weather.sunset, icon: "🌇" },
                ].map(({ label, value, icon: i }) => (
                  <div key={label} style={{ background: "rgba(255,255,255,0.1)", borderRadius: 14, padding: "0.85rem 1rem" }}>
                    <div style={{ fontSize: "1.2rem", marginBottom: 4 }}>{i}</div>
                    <div style={{ color: "#fff", fontWeight: 600, fontSize: "1rem" }}>{value}</div>
                    <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem" }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {forecast.length > 0 && (
              <div style={{ background: "rgba(255,255,255,0.12)", borderRadius: 20, padding: "1.5rem", border: "1px solid rgba(255,255,255,0.2)" }}>
                <h3 style={{ color: "#fff", margin: "0 0 1rem", fontSize: "1rem", fontWeight: 600, opacity: 0.85 }}>3-DAY FORECAST</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                  {forecast.map((f) => (
                    <div key={f.day} style={{ background: "rgba(255,255,255,0.1)", borderRadius: 14, padding: "1rem", textAlign: "center" }}>
                      <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.85rem", marginBottom: 6 }}>{f.day}</div>
                      <div style={{ fontSize: "1.75rem", margin: "4px 0" }}>{getWeatherIcon(f.description)}</div>
                      <div style={{ color: "rgba(255,255,255,0.65)", fontSize: "0.8rem", marginBottom: 6, textTransform: "capitalize" }}>{f.description}</div>
                      <div style={{ color: "#fff", fontWeight: 700, fontSize: "0.95rem" }}>
                        {f.high}° <span style={{ color: "rgba(255,255,255,0.5)", fontWeight: 400 }}>{f.low}°</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {!weather && !loading && !error && (
          <div style={{ textAlign: "center", color: "rgba(255,255,255,0.5)", marginTop: "3rem" }}>
            <div style={{ fontSize: "4rem", marginBottom: 12 }}>🌍</div>
            <p>Search for any city to see current weather</p>
          </div>
        )}
      </div>
      <style>{`input::placeholder{color:rgba(255,255,255,0.45)}input:focus{background:rgba(255,255,255,0.2)!important;box-shadow:0 0 0 2px rgba(255,255,255,0.4)}`}</style>
    </div>
  );
}