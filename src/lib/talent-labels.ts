/** Libellés des profils du réseau, FR et EN. */
import type { Lang } from "../i18n/ui.ts";
import type { Availability } from "./talents.ts";

export const AVAILABILITY_LABELS: Record<Lang, Record<Availability, string>> = {
  fr: { available: "Disponible", soon: "Disponible prochainement", unavailable: "Indisponible pour le moment" },
  en: { available: "Available", soon: "Available soon", unavailable: "Unavailable for now" },
};

export function languageName(code: string, lang: Lang): string {
  const name = new Intl.DisplayNames([lang], { type: "language" }).of(code) ?? code;
  return name.charAt(0).toLocaleUpperCase(lang) + name.slice(1);
}
