/**
 * Relecture appliquée à l'affichage aux textes saisis dans Sanity, sans rien
 * écrire dans le Studio.
 *
 * - Typographie : apostrophes courbes, espaces finales, « ZÉ DÉFILÉ » accentué.
 * - Phrases fautives connues : remplacées mot pour mot. Une phrase corrigée
 *   ou réécrite dans le Studio ne correspond plus à la liste et s'affiche
 *   donc telle quelle : le Studio garde toujours le dernier mot.
 */
const PHRASES: [string, string][] = [
  ["dédié à la mode africaine et de ses diasporas, à la création contemporaine", "dédié à la mode d’Afrique et de ses diasporas et à la création contemporaine"],
  ["afro descendante", "afro-descendante"],
  ["L’Agence WEBLACK intervient dans la direction artistique visuelle, en conseil stratégique et sur la communication.", "WEBLACK y intervient sur la direction artistique visuelle, le conseil stratégique et la communication."],
  // Fiche anglaise de ZÉ DÉFILÉ : alignée sur les faits de la fiche française (ni casting, ni production technique).
  ["A fashion show in Paris requiring casting and staging aligned with international standards.", "A fashion show in Paris calling for creative ideas and a presentation aligned with international standards."],
  ["Producing a show with demanding casting and staging requirements, aligned with international standards.", "Supporting the organising team in defining the show’s communication strategy and building its editorial image."],
  ["WEBLACK applied its selection and staging standards to raise the show’s casting quality and technical production.", "WEBLACK supported the growth of a fashion event into an editorial and cultural experience, able to give a contemporary, elegant and international image of African and Afro-descendant creation."],
  ["Model casting aligned with WEBLACK standards", "Set design concept"],
  ["Show staging and technical production", "Staging and running of the show"],
  ["Increased press coverage", "Stronger press and social media coverage"],
  // Journal : titres et phrases de l'ancien positionnement (agence à trois pôles).
  ["L’agence WEBLACK en partenariat avec La Nuit du Textile Africain à Bamako (Mali)", "WEBLACK partenaire de la Nuit du Textile Africain à Bamako"],
  ["Mode, patrimoine, stratégie et rayonnement international : l’agence WEBLACK annonce son partenariat avec la Nuit du Textile Africain, une collaboration qui entend accompagner le développement d’un rendez-vous désormais inscrit dans le paysage des industries créatives africaines.", "WEBLACK annonce son partenariat avec la Nuit du Textile Africain, rendez-vous consacré au textile et à la création, pour une mission de conseil et de communication."],
  ["WEBLACK présent sur un rendez-vous incontournable du paysage des industries créatives africaines.", "Le partenariat entre WEBLACK et la Nuit du Textile Africain à Bamako : une mission de conseil et de communication au service du textile et de la création."],
  ["WEBLACK accompagne La Nuit Textile Africain à Bamako", "WEBLACK et la Nuit du Textile Africain à Bamako"],
  ["WEBLACK, agence spécialisée dans la communication, la direction artistique, le branding et la production d’événements liés aux industries créatives.", "WEBLACK, pour une mission de conseil et de communication."],
  ["Agence dédiée à la communication, au branding, à la direction artistique et à la production événementielle, WEBLACK accompagne", "WEBLACK accompagne"],
  ["Avec ce partenariat, l’agence souhaite", "Avec ce partenariat, WEBLACK souhaite"],
  ["une agence qui revendique son expertise dans la construction d’images, de récits et d’expériences", "une structure de conseil en stratégie et en communication"],
  ["WEBLACK Consulting accompagne une nouvelle génération de marques", "Accompagner une nouvelle génération de marques de mode"],
  ["Le pôle Consulting de WEBLACK élargit son portefeuille de marques accompagnées vers l’international.", "WEBLACK accompagne des marques de mode dans leur structuration et leur développement à l’international."],
  ["dans leur structuration business et leur passage à l’international", "dans leur structuration et leur développement à l’international"],
  ["WEBLACK Consulting supports a new generation of brands", "Supporting a new generation of fashion brands"],
  ["WEBLACK’s Consulting division expands its portfolio of supported brands toward international markets.", "WEBLACK supports fashion brands in structuring their business and developing internationally."],
];

/** Apostrophe droite entre deux lettres (ou après une lettre) → courbe. Les guillemets d'attributs HTML ne sont pas concernés. */
export function polish(text: string): string {
  let out = text
    .replace(/(\p{L})'/gu, "$1’")
    .replace(/\bZ[EÉ] D[EÉ]FIL[EÉ]\b/g, "ZÉ DÉFILÉ")
    .replace(/"([^"]+)"/g, "“$1”");
  for (const [wrong, right] of PHRASES) out = out.replaceAll(wrong, right);
  return out;
}

/** Clés techniques : jamais relues. */
const SKIP = /^_|^(slug|lang|category|status|url|href|format|style|listItem|marks|publishDate|startDate|photographerUrl|instagram|portfolioUrl|email)$/i;

/** Relit toutes les chaînes d'un document ; adresses et clés techniques laissées intactes. */
export function polishDocument<T>(value: T): T {
  if (typeof value === "string") return (/^(https?:|\/|mailto:)/.test(value) ? value : polish(value)) as T;
  if (Array.isArray(value)) return value.map(polishDocument) as T;
  if (value && typeof value === "object")
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, SKIP.test(key) ? item : polishDocument(item)])) as T;
  return value;
}

/** Villes dont le nom diffère entre les deux langues : [français, anglais]. */
const CITIES = [
  ["Londres", "London"], ["Francfort", "Frankfurt"], ["Le Caire", "Cairo"], ["Genève", "Geneva"], ["Venise", "Venice"],
  ["Lisbonne", "Lisbon"], ["Bruxelles", "Brussels"], ["Copenhague", "Copenhagen"], ["Vienne", "Vienna"], ["Barcelone", "Barcelona"],
] as const;

/** Nom de la ville dans la langue de la page ; une ville inconnue de la liste reste telle que saisie. */
export function cityName<T extends string | undefined>(city: T, lang: "fr" | "en"): T {
  const pair = CITIES.find((names) => (names as readonly string[]).includes(city ?? ""));
  return (pair ? pair[lang === "en" ? 1 : 0] : city) as T;
}

/**
 * Adresses publiques du Journal quand le slug saisi dans Sanity porte l'ancien
 * positionnement : [slug du Studio, langue, adresse publiée]. Chaque ancienne
 * adresse a sa 301 dans public/_redirects.
 */
export const JOURNAL_SLUGS: [string, "fr" | "en", string][] = [
  ["l-agence-weblack-annonce-un-partenariat-avec-la-nuit-du-textile-africain-une-nouvelle-ambition-pour-la-creation-africaine", "fr", "partenariat-nuit-du-textile-africain"],
  ["weblack-consulting-nouvelle-generation-marques", "fr", "nouvelle-generation-de-marques"],
  ["weblack-consulting-nouvelle-generation-marques", "en", "new-generation-of-brands"],
];

export const journalSlug = (slug: string, lang: string): string => JOURNAL_SLUGS.find(([from, l]) => from === slug && l === lang)?.[2] ?? slug;
