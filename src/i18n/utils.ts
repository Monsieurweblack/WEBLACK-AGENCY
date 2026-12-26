import { ui, defaultLang, languages, type Lang, type UiKey } from "./ui";
import { LOCALE_CODES } from "./locales";
import { keyFor, routeFor } from "./routes";
import { withTrailingSlash } from "../lib/trailing-slash";

export { languages, defaultLang };
export type { Lang, UiKey };

export function getLangFromUrl(url: URL): Lang {
  const [, maybeLang] = url.pathname.split("/");
  if (maybeLang in languages) return maybeLang as Lang;
  return defaultLang;
}

export function useTranslations(lang: Lang) {
  return function t(key: UiKey): string {
    return ui[lang][key] ?? ui[defaultLang][key];
  };
}

/** Every published locale other than the given one, in registry order. */
export function otherLocales(lang: Lang): Lang[] {
  return LOCALE_CODES.filter((code) => code !== lang);
}

/**
 * Même page, autre langue : /creatif/ -> /en/creative/, /en/apply/ -> /candidater/.
 * Résolution par défaut du sélecteur de langue et des hreflang, quand la page
 * ne fournit pas sa propre carte `translations`.
 */
export function switchLocalePath(pathname: string, targetLang: Lang): string {
  const segments = pathname.split("/").filter(Boolean);
  const from: Lang = segments[0] in languages ? (segments.shift() as Lang) : defaultLang;
  if (!segments.length) return localizedPath(targetLang, "/");
  return localizedPath(targetLang, keyFor(from, `/${segments.join("/")}`));
}

/** Clé interne (voir routes.ts) -> adresse publiée dans la langue, barre finale comprise. */
export function localizedPath(lang: Lang, path: string): string {
  const clean = withTrailingSlash(routeFor(lang, path.startsWith("/") ? path : `/${path}`));
  return lang === defaultLang ? clean : `/${lang}${clean}`;
}

/**
 * Explicit, per-locale map of "this exact content's URL in that locale" —
 * supplied by a route only when the naive same-slug swap above doesn't hold
 * (e.g. a Journal article whose FR and EN slugs differ, or one that isn't
 * published in every locale). A locale absent from this map has no known
 * translation: never fabricate one.
 *
 * The distinction that matters to `resolveTranslations` below:
 * - `undefined` (the prop simply not passed) — this route never checks
 *   per-locale availability; assume the naive same-slug swap is valid for
 *   every locale. Correct default for static pages.
 * - `{}` (an explicit, empty map) — this route DID check, and found no
 *   translation anywhere. Every locale is reported unavailable. This is
 *   NOT the same as `undefined` — passing `undefined` here by mistake for
 *   a page that has no translation silently resurrects the naive swap and
 *   produces exactly the broken hreflang this mechanism exists to prevent
 *   (a real regression caught once already — see journal/[slug].astro).
 *   Any route that computes translations must always pass a map, even an
 *   empty one, never `undefined`, once it has actually looked.
 */
export type TranslationMap = Partial<Record<Lang, string>>;

export interface ResolvedTranslation {
  lang: Lang;
  /** Locale-prefixed relative path (e.g. "/en/journal/foo/"), ready to use as an href. */
  path: string;
}

/**
 * Resolves this page's known translations to a path per locale, or omits a
 * locale entirely when no translation is known.
 * - No `translations` map supplied at all: naive slug-swap to the other
 *   locale — safe because every static page exists in both FR and EN.
 * - `translations` supplied: authoritative. A locale missing from the map
 *   is reported as unavailable, full stop, never guessed.
 */
export function resolveTranslations(
  lang: Lang,
  pathname: string,
  translations?: TranslationMap,
): ResolvedTranslation[] {
  if (translations) {
    return (Object.keys(translations) as Lang[])
      .filter((targetLang) => targetLang !== lang)
      .map((targetLang): ResolvedTranslation => ({ lang: targetLang, path: translations[targetLang]! }));
  }
  return otherLocales(lang).map((targetLang): ResolvedTranslation => ({
    lang: targetLang,
    path: switchLocalePath(pathname, targetLang),
  }));
}
