/** Clé interne (voir routes.ts) → adresse publiée dans la langue, barre finale comprise. */
import { defaultLocale, type LocaleCode } from "./locales.ts";
import { routeFor } from "./routes.ts";
import { withTrailingSlash } from "../lib/trailing-slash.ts";

export function localizedPath(lang: LocaleCode, path: string): string {
  const clean = withTrailingSlash(routeFor(lang, path.startsWith("/") ? path : `/${path}`));
  return lang === defaultLocale ? clean : `/${lang}${clean}`;
}
