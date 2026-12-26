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
  { key: "/moment/rendez-vous", fr: "/en-ce-moment/rendez-vous", en: "/whats-on/events" },
  { key: "/moment/opportunites", fr: "/en-ce-moment/opportunites", en: "/whats-on/opportunities" },
  { key: "/moment/replays", fr: "/en-ce-moment/replays", en: "/whats-on/replays" },
  { key: "/moment", fr: "/en-ce-moment", en: "/whats-on" },
  { key: "/creative", fr: "/creatif", en: "/creative" },
  { key: "/projets", fr: "/projets", en: "/projects" },
  { key: "/a-propos", fr: "/a-propos", en: "/about" },
  { key: "/mentions-legales", fr: "/mentions-legales", en: "/legal-notice" },
  { key: "/politique-de-confidentialite", fr: "/politique-de-confidentialite", en: "/privacy-policy" },
  // Identiques dans les deux langues : /talent, /consulting, /journal, /showroom, /contact, /brief, /espace, /malya.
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
