/**
 * Registre des adresses publiques — seul endroit où une URL s'écrit.
 *
 * Chaque rubrique a une clé interne stable et une adresse par langue :
 * française sur le site français, anglaise sur le site anglais. Tout lien
 * interne passe par `localizedPath(lang, clé)` ; le sélecteur de langue et les
 * hreflang passent par `switchLocalePath`, qui lit la même table dans l'autre
 * sens. Changer une adresse : une ligne ici, le fichier de page
 * correspondant, et une 301 dans public/_redirects.
 */
export type RouteLang = "fr" | "en";

/** Du plus précis au plus général : la première clé qui préfixe le chemin gagne. */
export const ROUTES = [
  { key: "/candidater/donnees", fr: "/candidater/protection-des-donnees", en: "/apply/data-protection" },
  { key: "/candidater", fr: "/candidater", en: "/apply" },
  { key: "/opportunites/rendez-vous", fr: "/opportunites/rendez-vous", en: "/opportunities/events" },
  { key: "/opportunites", fr: "/opportunites", en: "/opportunities" },
  { key: "/commencer/projet", fr: "/commencer/projet", en: "/start/project" },
  { key: "/commencer/opportunite", fr: "/commencer/opportunite", en: "/start/opportunity" },
  { key: "/commencer/organisation", fr: "/commencer/organisation", en: "/start/organisation" },
  { key: "/commencer", fr: "/commencer", en: "/start" },
  { key: "/projets", fr: "/projets", en: "/projects" },
  { key: "/a-propos", fr: "/a-propos", en: "/about" },
  { key: "/mentions-legales", fr: "/mentions-legales", en: "/legal-notice" },
  { key: "/politique-de-confidentialite", fr: "/politique-de-confidentialite", en: "/privacy-policy" },
  // Identiques dans les deux langues : /talents, /organisations, /journal, /showroom, /contact, /espace, /malya.
] as const;

const matches = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`) || path.startsWith(`${prefix}#`) || path.startsWith(`${prefix}?`);

/** Clé interne → adresse publiée dans la langue (sans préfixe /en). */
export function routeFor(lang: RouteLang, path: string): string {
  const route = ROUTES.find(({ key }) => matches(path, key));
  return route ? route[lang] + path.slice(route.key.length) : path;
}

/** Adresse publiée (sans préfixe /en) → clé interne. */
export function keyFor(lang: RouteLang, path: string): string {
  const route = ROUTES.find((entry) => matches(path, entry[lang]));
  return route ? route.key + path.slice(route[lang].length) : path;
}
