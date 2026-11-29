export type DailyWeather = {
  date: string;
  weatherCode: number;
  temperatureMax: number;
  temperatureMin: number;
  precipitationProbability: number | null;
};

export type FarmWeather = {
  location: string;
  timezone: string;
  days: DailyWeather[];
};

type ForecastResponse = {
  timezone?: string;
  daily?: {
    time?: string[];
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    precipitation_probability_max?: number[];
  };
};

export async function getWeatherForecast(
  latitude: number,
  longitude: number,
): Promise<FarmWeather> {
  const apiKey = process.env.OPEN_METEO_API_KEY;
  const useCommercialApi = Boolean(apiKey);

  if (process.env.NODE_ENV === "production" && !apiKey) {
    throw new Error("Weather forecasts need an Open-Meteo API key in production.");
  }

  const forecastUrl = new URL(
    useCommercialApi
      ? "https://customer-api.open-meteo.com/v1/forecast"
      : "https://api.open-meteo.com/v1/forecast",
  );
  const forecastParams = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    forecast_days: "7",
    timezone: "auto",
  });
  if (apiKey) forecastParams.set("apikey", apiKey);
  forecastUrl.search = forecastParams.toString();

  const response = await fetch(forecastUrl, {
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) {
    throw new Error(`Weather service returned ${response.status}.`);
  }

  const forecast = (await response.json()) as ForecastResponse;
  const daily = forecast.daily;
  const dates = daily?.time;
  const codes = daily?.weather_code;
  const highs = daily?.temperature_2m_max;
  const lows = daily?.temperature_2m_min;
  const rain = daily?.precipitation_probability_max;

  if (
    !dates ||
    !codes ||
    !highs ||
    !lows ||
    dates.length < 7 ||
    codes.length < 7 ||
    highs.length < 7 ||
    lows.length < 7
  ) {
    throw new Error("Weather service returned incomplete forecast data.");
  }

  return {
    location: "Your location",
    timezone: forecast.timezone ?? "UTC",
    days: dates.slice(0, 7).map((date, index) => ({
      date,
      weatherCode: codes[index],
      temperatureMax: highs[index],
      temperatureMin: lows[index],
      precipitationProbability: rain?.[index] ?? null,
    })),
  };
}
