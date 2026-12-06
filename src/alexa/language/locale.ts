import type { AlexaDevice, Language, SkillLocale } from "../types.ts";
import { DEFAULT_SKILL_LOCALE, LOCALES, SKILL_LOCALES } from "./constants.ts";

const BY_LOWER_CASE = new Map<string, SkillLocale>(
  SKILL_LOCALES.map((locale) => [locale.toLowerCase(), locale]),
);

export function normalizeLocale(value: unknown): SkillLocale | null {
  if (typeof value !== "string") return null;
  const first = value.split(",")[0].trim().replace("_", "-").toLowerCase();
  return BY_LOWER_CASE.get(first) ?? null;
}

export function resolveLocale(
  deviceLocale: SkillLocale | null | undefined,
  override: SkillLocale | undefined,
): SkillLocale {
  return override ?? deviceLocale ?? DEFAULT_SKILL_LOCALE;
}

export function languageOf(locale: SkillLocale): Language {
  return LOCALES[locale].language;
}

export function skillLocales(
  devices: AlexaDevice[],
  selectedSerials: string[],
  override: SkillLocale | undefined,
): SkillLocale[] {
  const selected = devices.filter((device) => selectedSerials.includes(device.serial));
  const relevant = selected.length ? selected : devices;
  const locales = relevant.map((device) => resolveLocale(device.locale, override));
  return locales.length ? [...new Set(locales)] : [resolveLocale(null, override)];
}
