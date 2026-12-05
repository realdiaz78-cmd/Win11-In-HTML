document.addEventListener("DOMContentLoaded", () => {
  const ICON_BASE_PATH = "public/img/taskbar/taskbar-left/";

  const weatherIcon = document.getElementById("weather-icon");
  const weatherTemp = document.getElementById("weather-temp");
  const weatherDesc = document.getElementById("weather-desc");

  function mapWeatherCode(code, isDay) {
    const isNight = isDay === 0;

    // Despejado (0)
    if (code === 0) {
      return {
        label: isNight ? "Clear" : "Sunny",
        icon: isNight ? `${ICON_BASE_PATH}moon.png` : `${ICON_BASE_PATH}sunny.png`
      };
    }

    // Principalmente despejado / algo nublado (1 - 2)
    if (code === 1 || code === 2) {
      return {
        label: "Partly Cloudy",
        icon: `${ICON_BASE_PATH}cloudy.png`
      };
    }

    // Nublado y niebla (3, 45, 48)
    if (code === 3 || code === 45 || code === 48) {
      return {
        label: code === 45 || code === 48 ? "Fog" : "Cloudy",
        icon: `${ICON_BASE_PATH}cloudy.png`
      };
    }

    // Llovizna (51 - 57) y Lluvia (61 - 67, 80 - 82)
    if (
      (code >= 51 && code <= 67) ||
      (code >= 80 && code <= 82)
    ) {
      return {
        label: code >= 51 && code <= 57 ? "Drizzle" : "Rain",
        icon: `${ICON_BASE_PATH}rain.png`
      };
    }

    // Nieve (71 - 77, 85 - 86) -> usa cloudy.png como fallback sin ícono de nieve
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
      return {
        label: "Snow",
        icon: `${ICON_BASE_PATH}cloudy.png`
      };
    }

    // Tormentas eléctricas (95, 96, 99)
    if (code >= 95) {
      const hasHail = code === 96 || code === 99;
      return {
        label: hasHail ? "Thunderstorm" : "Lightning",
        icon: hasHail ? `${ICON_BASE_PATH}storm.png` : `${ICON_BASE_PATH}lightning.png`
      };
    }

    return {
      label: "Cloudy",
      icon: `${ICON_BASE_PATH}cloudy.png`
    };
  }

  async function detectLocation() {
    try {
      const response = await fetch("https://ipapi.co/json/");
      if (!response.ok) throw new Error("Location lookup failed");
      const data = await response.json();
      return {
        lat: data.latitude,
        lon: data.longitude,
        city: data.city,
        country: data.country_name
      };
    } catch (error) {
      console.warn("No se pudo detectar la ubicación por IP, usando ubicación por defecto:", error);
      return {
        lat: -32.9468,
        lon: -60.6393,
        city: "Rosario",
        country: "Argentina"
      };
    }
  }

  async function updateWeather() {
    try {
      const location = await detectLocation();
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}&current=temperature_2m,weather_code,is_day&timezone=auto`;

      const response = await fetch(url);
      if (!response.ok) throw new Error("Open-Meteo API error");

      const data = await response.json();
      const current = data.current;
      const temp = Math.round(current.temperature_2m);
      const condition = mapWeatherCode(current.weather_code, current.is_day);

      weatherTemp.textContent = `${temp}°C`;
      weatherDesc.textContent = condition.label;
      weatherIcon.src = condition.icon;
      weatherIcon.alt = condition.label;
    } catch (error) {
      console.error("Error obteniendo el clima:", error);
      weatherTemp.textContent = "--°C";
      weatherDesc.textContent = "Unavailable";
      weatherIcon.src = `${ICON_BASE_PATH}cloudy.png`;
    }
  }

  updateWeather();
  // Actualizar automáticamente cada 15 minutos
  setInterval(updateWeather, 15 * 60 * 1000);
});
