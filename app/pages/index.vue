<template>
  <div
    :class="[
      'min-h-screen p-6 transition-all duration-700 relative overflow-hidden font-sans',
      backgroundClass,
      isDark ? 'text-white bg-slate-900' : 'text-slate-900',
    ]"
  >
    <div
      :class="[
        'absolute inset-0 opacity-30 bg-cover bg-center animate-bgMove',
        isDark ? '' : 'backdrop-brightness-75',
      ]"
    ></div>

    <div class="max-w-5xl mx-auto relative z-10">
      <div class="flex justify-between items-center mb-10 pt-4">
        <h1
          class="text-4xl font-extrabold tracking-tight"
          :class="isDark ? 'text-cyan-400' : 'text-indigo-600'"
        >
          Weather 🌤️
        </h1>
        <button
          @click="toggleDarkMode"
          class="px-4 py-2 rounded-full shadow-lg transition transform hover:scale-105 active:scale-95 text-sm font-medium"
          :class="
            isDark
              ? 'bg-white/20 hover:bg-white/30 text-white'
              : 'bg-slate-800/80 hover:bg-slate-900/90 text-white'
          "
        >
          <span v-if="isDark">☀️ Light Mode</span>
          <span v-else>🌙 Dark Mode</span>
        </button>
      </div>

      <div
        class="flex flex-col sm:flex-row justify-center items-center mb-12 gap-3 w-full"
      >
        <input
          v-model="searchQuery"
          @keyup.enter="fetchWeather(searchQuery)"
          type="text"
          placeholder="Enter city name..."
          class="px-5 py-3 rounded-xl shadow-2xl focus:ring-2 focus:ring-cyan-400 focus:outline-none w-full sm:w-80 text-slate-900 border border-slate-300"
        />
        <button
          @click="fetchWeather(searchQuery)"
          class="px-5 py-3 bg-indigo-500 hover:bg-indigo-600 shadow-xl text-white rounded-xl w-full sm:w-auto font-semibold transition transform hover:scale-105 active:scale-95"
        >
          <i class="fas fa-search"></i> Search
        </button>
        <button
          @click="getLocation"
          class="px-5 py-3 bg-pink-500 hover:bg-pink-600 shadow-xl text-white rounded-xl w-full sm:w-auto font-semibold transition transform hover:scale-105 active:scale-95"
        >
          <i class="fas fa-map-marker-alt"></i> My Location
        </button>
      </div>

      <div
        v-if="loading"
        class="text-center text-3xl font-extrabold tracking-wider text-cyan-400 animate-bounce"
      >
        <i class="fas fa-sun fa-spin text-5xl mb-4"></i>
        <p>Fetching forecast data...</p>
      </div>

      <div
        v-else-if="weather"
        :class="[
          'backdrop-blur-lg border border-opacity-30 rounded-3xl shadow-2xl p-8 mb-12 text-center transition animate-fadeIn animate-border-pulse',
          isDark
            ? 'bg-black/40 text-white border-cyan-400/50'
            : 'bg-white/80 text-slate-900 border-indigo-500/50',
        ]"
      >
        <h1 class="text-4xl sm:text-5xl font-extrabold mb-1 tracking-tight">
          {{ weather.name }}, {{ weather.sys.country }}
        </h1>
        <p class="text-md font-light mb-4">{{ currentDate }}</p>

        <div class="flex flex-col sm:flex-row justify-center items-center my-4">
          <img
            :src="`https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`"
            class="w-32 h-32 sm:w-40 sm:h-40"
          />
          <div class="sm:text-left">
            <p class="text-7xl sm:text-8xl font-black mb-1">
              {{ Math.round(weather.main.temp) }}°C
            </p>
            <p class="capitalize text-2xl font-semibold text-cyan-400">
              {{ weather.weather[0].description }}
            </p>
          </div>
        </div>

        <div
          class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-base font-medium mt-6"
        >
          <div
            :class="[
              'p-4 rounded-xl shadow-inner flex items-center justify-center gap-2 border',
              isDark
                ? 'bg-slate-800/60 border-cyan-400/30'
                : 'bg-slate-200/60 border-indigo-500/30',
            ]"
          >
            <i class="fas fa-tint text-blue-400 text-xl"></i>
            Humidity: <b class="text-lg">{{ weather.main.humidity }}%</b>
          </div>
          <div
            :class="[
              'p-4 rounded-xl shadow-inner flex items-center justify-center gap-2 border',
              isDark
                ? 'bg-slate-800/60 border-cyan-400/30'
                : 'bg-slate-200/60 border-indigo-500/30',
            ]"
          >
            <i class="fas fa-wind text-green-400 text-xl"></i>
            Wind:
            <b class="text-lg">{{ Math.round(weather.wind.speed) }} m/s</b>
          </div>
          <div
            :class="[
              'p-4 rounded-xl shadow-inner flex items-center justify-center gap-2 border',
              isDark
                ? 'bg-slate-800/60 border-cyan-400/30'
                : 'bg-slate-200/60 border-indigo-500/30',
            ]"
          >
            <i class="fas fa-thermometer-half text-red-400 text-xl"></i>
            Feels Like:
            <b class="text-lg">{{ Math.round(weather.main.feels_like) }}°C</b>
          </div>
        </div>
      </div>

      <h2
        v-if="forecast.length"
        class="text-2xl font-bold mb-6 mt-10 tracking-wide"
        :class="isDark ? 'text-cyan-400' : 'text-indigo-600'"
      >
        5-Day Forecast
      </h2>

      <div
        v-if="forecast.length"
        class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4"
      >
        <div
          v-for="day in forecast"
          :key="day.dt"
          :class="[
            'backdrop-blur-md p-4 rounded-xl shadow-lg text-center animate-slideUp transition hover:scale-[1.02] cursor-pointer border border-opacity-30',
            isDark
              ? 'bg-white/10 text-white border-white/20'
              : 'bg-white/70 text-slate-900 border-slate-300',
          ]"
        >
          <p class="font-bold text-lg mb-1">{{ formatDate(day.dt) }}</p>
          <img
            :src="`https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`"
            class="mx-auto w-16 h-16"
          />
          <p class="text-xl font-extrabold mt-1">
            {{ Math.round(day.main.temp) }}°C
          </p>
          <p class="text-xs capitalize mt-1 opacity-80">
            {{ day.weather[0].main }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";

import { useWeather } from "../composables/useWeather";

const city = ref("Cairo");
const searchQuery = ref("");
const weather = ref<any>(null);
const backgroundClass = ref("");
const forecast = ref<any[]>([]);
const isDark = ref(false);
const loading = ref(true);

const currentDate = new Date().toLocaleString("en-GB", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
});

const toggleDarkMode = () => {
  isDark.value = !isDark.value;
  localStorage.setItem("darkMode", JSON.stringify(isDark.value));
};

const fetchWeather = async (location: string) => {
  if (!location) return;
  loading.value = true;
  weather.value = null;
  forecast.value = [];

  const data = await useWeather(location);

  loading.value = false;

  if (!data) {
    return;
  }

  weather.value = data;
  forecast.value = data.forecast ? data.forecast.slice(0, 5) : [];
  backgroundClass.value = getBackground(data.weather?.[0]?.main || "Clear");
};

const getLocation = () => {
  if (navigator.geolocation) {
    loading.value = true;
    weather.value = null;
    forecast.value = [];
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const data = await useWeather("", lat, lon);
        loading.value = false;

        if (data) {
          weather.value = data;
          forecast.value = data.forecast ? data.forecast.slice(0, 5) : [];
          backgroundClass.value = getBackground(
            data.weather?.[0]?.main || "Clear"
          );
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        loading.value = false;
      }
    );
  } else {
    console.warn("Geolocation is not supported by this browser.");
  }
};

const getBackground = (condition: string) => {
  switch (condition) {
    case "Clouds":
      return "bg-clouds";
    case "Rain":
      return "bg-rain";
    case "Snow":
    case "Mist":
      return "bg-snow";
    case "Clear":
      return "bg-clear";
    case "Thunderstorm":
    case "Drizzle":
    case "Smoke":
    case "Haze":
    case "Dust":
    case "Fog":
    case "Sand":
    case "Ash":
    case "Squall":
    case "Tornado":
      return "bg-stormy";
    default:
      return "bg-default";
  }
};

const getForecastIconUrl = (
  iconCode: string,
  weatherMain: string,
  type: "current" | "forecast"
) => {
  const size = type === "current" ? "@4x" : "@2x";

  const url = `https://openweathermap.org/img/w/${iconCode}${size}.png`;

  if (weatherMain === "Clear") {
    if (!iconCode || (iconCode !== "01d" && iconCode !== "01n")) {
      const fallbackIconCode = "01d";
      const fallbackUrl = `https://openweathermap.org/img/w/${fallbackIconCode}${size}.png`;
      console.warn(
        `[FIX APPLIED] Clear weather reported. Original Icon Code: "${iconCode}". Using forced fallback icon: "${fallbackIconCode}".`
      );
      return fallbackUrl;
    }
    console.log(
      `[DEBUG - ${type.toUpperCase()} Icon] Clear weather detected! Icon Code: "${iconCode}", Generated URL: "${url}"`
    );
  }

  return url;
};

const handleImageError = (
  event: Event,
  iconCode: string,
  weatherMain: string,
  type: "current" | "forecast"
) => {
  const target = event.target as HTMLImageElement;
  console.error(
    `[ERROR - ${type.toUpperCase()} Icon] Failed to load icon for "${weatherMain}" (code: "${iconCode}"). Original URL attempted: "${
      target.src
    }"`
  );
  target.alt = `Failed to load ${weatherMain} icon`;
};

const formatDate = (dt: number) => {
  return new Date(dt * 1000).toLocaleDateString("en-GB", {
    weekday: "short",
  });
};

// 🔄 On Mount
onMounted(() => {
  const savedMode = localStorage.getItem("darkMode");
  if (savedMode) isDark.value = JSON.parse(savedMode);

  backgroundClass.value = getBackground("Default");

  fetchWeather(city.value);
});
</script>
<style>
/* ✨ Animations */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(15px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.animate-fadeIn {
  animation: fadeIn 0.8s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.animate-slideUp {
  animation: slideUp 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94) both;
}

@keyframes border-pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(110, 231, 183, 0.5);
  }
  50% {
    box-shadow: 0 0 0 10px rgba(110, 231, 183, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(110, 231, 183, 0);
  }
}
.animate-border-pulse {
  animation: border-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) 1;
}

@keyframes bgMove {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.bg-clouds {
  background: linear-gradient(-45deg, #78909c, #455a64, #90a4ae, #546e7a);
  background-size: 400% 400%;
  animation: bgMove 18s ease infinite;
}
.bg-rain {
  background: linear-gradient(-45deg, #4c5a69, #1a237e, #0d47a1, #1e3a8a);
  background-size: 400% 400%;
  animation: bgMove 14s ease infinite;
}
.bg-snow {
  background: linear-gradient(-45deg, #e0f7fa, #ffffff, #b2ebf2, #80deea);
  background-size: 400% 400%;
  animation: bgMove 22s ease infinite;
}
.bg-clear {
  /* FIXED: More vibrant sky-blue gradient with a touch of sun yellow */
  background: linear-gradient(-45deg, #38bdf8, #60a5fa, #93c5fd, #facc15);
  background-size: 400% 400%;
  animation: bgMove 10s ease infinite;
}
.bg-stormy {
  background: linear-gradient(-45deg, #263238, #37474f, #1e1b4b, #111827);
  background-size: 400% 400%;
  animation: bgMove 16s ease infinite;
}
.bg-default {
  background: linear-gradient(-45deg, #9ca3af, #6b7280, #4b5563, #374151);
  background-size: 400% 400%;
  animation: bgMove 20s ease infinite;
}
</style>
