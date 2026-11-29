import { getWeatherForecast } from "@/utils/weather";
import { createClient } from "@/utils/supabase/server";

type WeatherRequest = {
  latitude?: unknown;
  longitude?: unknown;
};

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data, error: authError } = await supabase.auth.getUser();

  if (authError || !data.user) {
    return Response.json({ error: "Please sign in to request a forecast." }, { status: 401 });
  }

  let coordinates: WeatherRequest;
  try {
    coordinates = (await request.json()) as WeatherRequest;
  } catch {
    return Response.json({ error: "Invalid location coordinates." }, { status: 400 });
  }

  const { latitude, longitude } = coordinates;
  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return Response.json({ error: "Invalid location coordinates." }, { status: 400 });
  }

  try {
    const weather = await getWeatherForecast(latitude, longitude);
    return Response.json({ weather });
  } catch (weatherError) {
    console.error("Could not retrieve the requested weather forecast:", weatherError);
    return Response.json(
      { error: "Weather is temporarily unavailable. Please try again later." },
      { status: 503 },
    );
  }
}
