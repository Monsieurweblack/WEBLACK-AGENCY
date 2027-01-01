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
  { key: "/offres/diagnostic", fr: "/offres/diagnostic-creatif", en: "/offers/creative-diagnosis" },
  { key: "/offres/conception", fr: "/offres/conception-de-programme", en: "/offers/programme-design-sprint" },
  { key: "/offres/pilote", fr: "/offres/programme-pilote", en: "/offers/pilot-programme" },
  { key: "/offres/marches", fr: "/offres/mission-acces-aux-marches", en: "/offers/market-access-assignment" },
  { key: "/offres/evaluation", fr: "/offres/suivi-evaluation-capitalisation", en: "/offers/monitoring-evaluation-learning" },
  { key: "/offres", fr: "/offres", en: "/offers" },
  { key: "/dossier", fr: "/dossier-de-capacite", en: "/capability-statement" },
  { key: "/expertises/ingenierie", fr: "/expertises/ingenierie-de-programmes", en: "/what-we-do/programme-design" },
  { key: "/expertises/entreprises", fr: "/expertises/developpement-entreprises-creatives", en: "/what-we-do/creative-enterprise-development" },
  { key: "/expertises/marches", fr: "/expertises/acces-aux-marches", en: "/what-we-do/market-access" },
  { key: "/expertises/pilotage", fr: "/expertises/pilotage-et-impact", en: "/what-we-do/programme-management-impact" },
  { key: "/expertises", fr: "/expertises", en: "/what-we-do" },
  { key: "/impact", fr: "/impact", en: "/impact-insights" },
  { key: "/projets", fr: "/projets", en: "/projects" },
  { key: "/a-propos", fr: "/a-propos", en: "/about" },
  { key: "/mentions-legales", fr: "/mentions-legales", en: "/legal-notice" },
  { key: "/politique-de-confidentialite", fr: "/politique-de-confidentialite", en: "/privacy-policy" },
  // Identiques dans les deux langues : /programmes, /talents, /journal, /showroom, /contact, /espace, /malya.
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
