"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FarmWeather } from "@/utils/weather";

type CalendarEvent = {
  id: string;
  date: string;
  label: string;
  detail: string;
  priority: "low" | "normal" | "high";
  href: string;
  kind: "task" | "crop";
};

function getWeatherLabel(code: number) {
  if (code === 0) return "Clear";
  if (code <= 3) return "Partly cloudy";
  if (code === 45 || code === 48) return "Fog";
  if (code >= 51 && code <= 57) return "Drizzle";
  if (code >= 61 && code <= 67) return "Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Showers";
  if (code >= 85 && code <= 86) return "Snow showers";
  if (code >= 95) return "Thunderstorm";
  return "Weather";
}

function getWeatherSymbol(code: number) {
  if (code === 0) return "☀";
  if (code <= 3) return "☁";
  if (code === 45 || code === 48) return "≋";
  if (code >= 71 && code <= 77) return "❄";
  if (code >= 95) return "⚡";
  return "☂";
}

function formatWeekday(date: string) {
  return new Intl.DateTimeFormat("en-NP", {
    weekday: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

function formatDay(date: string) {
  return new Intl.DateTimeFormat("en-NP", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function CalendarWeather({
  initialToday,
  events,
}: {
  initialToday: string;
  events: CalendarEvent[];
}) {
  const [weather, setWeather] = useState<FarmWeather | null>(null);
  const [today, setToday] = useState(initialToday);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const locationRequested = useRef(false);

  const requestLocationWeather = useCallback(() => {
    setError("");

    if (!navigator.geolocation) {
      setError("Location access is not available in this browser.");
      setLoading(false);
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const response = await fetch("/api/weather", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            cache: "no-store",
            body: JSON.stringify({
              latitude: coords.latitude,
              longitude: coords.longitude,
            }),
          });
          const result = (await response.json()) as {
            weather?: FarmWeather;
            error?: string;
          };

          if (!response.ok || !result.weather) {
            throw new Error(result.error ?? "Weather is temporarily unavailable.");
          }

          setWeather(result.weather);
          setToday(
            new Intl.DateTimeFormat("en-CA", {
              timeZone: result.weather.timezone,
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            }).format(new Date()),
          );
        } catch (weatherError) {
          console.error("Could not load weather for the current location:", weatherError);
          setError(
            weatherError instanceof Error
              ? weatherError.message
              : "Weather is temporarily unavailable. Reload the dashboard to try again.",
          );
        } finally {
          setLoading(false);
        }
      },
      (locationError) => {
        setLoading(false);
        setError(
          locationError.code === locationError.PERMISSION_DENIED
            ? "Location permission was denied. Allow location access in your browser settings, then reload the dashboard."
            : locationError.code === locationError.POSITION_UNAVAILABLE
              ? "Your location could not be determined. Check your device location settings, then reload the dashboard."
              : "Location took too long to respond. Reload the dashboard to try again.",
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 },
    );
  }, []);

  useEffect(() => {
    if (locationRequested.current) return;
    locationRequested.current = true;
    requestLocationWeather();
  }, [requestLocationWeather]);

  const dates =
    weather?.days.map((day) => day.date) ??
    Array.from({ length: 7 }, (_, index) => {
      const date = new Date(`${today}T00:00:00Z`);
      date.setUTCDate(date.getUTCDate() + index);
      return date.toISOString().slice(0, 10);
    });

  return (
    <section className="calendar-weather" aria-labelledby="week-heading">
      <div className="calendar-weather-heading">
        <div>
          <p className="eyebrow">Plan around the weather</p>
          <h2 id="week-heading">Your week</h2>
        </div>
        {weather && (
          <p className="calendar-weather-location">
            7-day forecast · {weather.location}
          </p>
        )}
      </div>

      <p className="calendar-location-privacy">
        Your browser may ask for location access when this page loads. Coordinates go to Open-Meteo for the forecast and aren&apos;t saved to your farm profile.
      </p>

      {error && (
        <p className="calendar-weather-message" role="status">
          {error}
        </p>
      )}

      <div className="calendar-week-grid">
        {dates.map((date) => {
          const forecast = weather?.days.find((day) => day.date === date);
          const dayEvents = events.filter((event) => event.date === date);

          return (
            <article
              className={`calendar-day${date === today ? " is-today" : ""}`}
              key={date}
            >
              <div className="calendar-day-date">
                <span>{date === today ? "Today" : formatWeekday(date)}</span>
                <strong>{formatDay(date)}</strong>
              </div>

              {forecast ? (
                <div
                  className="calendar-day-weather"
                  aria-label={`${getWeatherLabel(forecast.weatherCode)}, high ${Math.round(forecast.temperatureMax)} degrees, low ${Math.round(forecast.temperatureMin)} degrees`}
                >
                  <span className="calendar-weather-symbol" aria-hidden="true">
                    {getWeatherSymbol(forecast.weatherCode)}
                  </span>
                  <span className="calendar-weather-condition">
                    {getWeatherLabel(forecast.weatherCode)}
                  </span>
                  <strong>
                    {Math.round(forecast.temperatureMax)}°
                    <span> / {Math.round(forecast.temperatureMin)}°</span>
                  </strong>
                  {forecast.precipitationProbability !== null && (
                    <span className="calendar-rain">
                      Rain {forecast.precipitationProbability}%
                    </span>
                  )}
                </div>
              ) : (
                <p className="calendar-weather-unavailable">
                  {loading ? "Loading forecast..." : "Forecast unavailable"}
                </p>
              )}

              <div className="calendar-day-events">
                {dayEvents.length > 0 ? (
                  dayEvents.map((event) => (
                    <Link
                      className="calendar-event"
                      href={event.href}
                      key={event.id}
                      title={`${event.label} · ${event.detail}`}
                    >
                      <span className="calendar-event-marker" aria-hidden="true" />
                      <span>{event.label}</span>
                    </Link>
                  ))
                ) : (
                  <span className="calendar-no-events">No planned work</span>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <p className="calendar-weather-attribution">
        Forecast by Open-Meteo
      </p>
    </section>
  );
}
