import { cookies } from "next/headers";
import { HomeLanding } from "@/components/home-landing";
import { readLocalePreference } from "@/utils/locale";

export default async function HomePage() {
  const cookieStore = await cookies();
  const initialLocale = readLocalePreference(cookieStore.get("digifarm_locale")?.value);

  return <HomeLanding initialLocale={initialLocale} />;
}
