export type AppLocale = "en" | "ne";

export function readLocalePreference(value: unknown): AppLocale {
  return value === "ne" ? "ne" : "en";
}

export function readUserLocale(metadata: unknown): AppLocale {
  if (typeof metadata !== "object" || metadata === null || Array.isArray(metadata)) {
    return "en";
  }

  return readLocalePreference((metadata as Record<string, unknown>).locale);
}
