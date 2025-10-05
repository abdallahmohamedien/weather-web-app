// 🌀 TypeScript Type for Weather Data
export type WeatherData = {
  name: string;
  sys: {
    country: string;
  };
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
  };
  wind: {
    speed: number;
  };
  weather: {
    main: string;
    description: string;
    icon: string;
  }[];
  forecast?: {
    dt: number;
    main: {
      temp: number;
    };
    weather: {
      main: string;
      description: string;
      icon: string;
    }[];
  }[];
};

// 🌦️ Main Composable Function
export async function useWeather(
  city?: string,
  lat?: number,
  lon?: number
): Promise<WeatherData | null> {
  try {
    const apiKey = "fc26ba627ee7bca2091c62ccfc63e459";

    // لو بالمدينة
    let currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    // لو بالاحداثيات
    if (lat !== undefined && lon !== undefined) {
      currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    }

    // 📌 جلب الطقس الحالي
    const res = await fetch(currentUrl);
    if (!res.ok) throw new Error("Failed to fetch current weather");
    const current = await res.json();

    // 📌 جلب التوقعات (5 أيام)
    let forecast: WeatherData["forecast"] = [];
    if (city) {
      const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;
      const forecastRes = await fetch(forecastUrl);
      if (forecastRes.ok) {
        const forecastData = await forecastRes.json();
        // بناخد توقع واحد لكل يوم (كل 24 ساعة)
        forecast = forecastData.list.filter((_: any, i: number) => i % 8 === 0);
      }
    } else if (lat && lon) {
      const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
      const forecastRes = await fetch(forecastUrl);
      if (forecastRes.ok) {
        const forecastData = await forecastRes.json();
        forecast = forecastData.list.filter((_: any, i: number) => i % 8 === 0);
      }
    }

    return { ...current, forecast };
  } catch (err) {
    console.error("Weather API Error:", err);
    return null;
  }
}
