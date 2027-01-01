/**
 * Les sept rubriques publiques du Journal. Le champ `category` de Sanity
 * garde ses anciennes valeurs : aucun document n'est migré. La rubrique se
 * lit ici, article par article pour ceux déjà publiés, puis d'après
 * l'ancienne catégorie pour les suivants.
 */
import type { JournalEntry } from "./content";

export const JOURNAL_THEMES = ["creative-economy", "fashion-industry", "design-craft", "entrepreneurship", "market-development", "cultural-cooperation", "industry-insights"] as const;
export type JournalTheme = (typeof JOURNAL_THEMES)[number];

/** Début du slug, commun aux versions française et anglaise. */
const BY_SLUG: [string, JournalTheme][] = [
  ["nordic-fashion-industry-summit", "fashion-industry"],
  ["partenariat-nuit-du-textile-africain", "cultural-cooperation"],
  ["crise-du-luxe", "market-development"],
  ["ze-defile", "fashion-industry"],
  ["nouvelle-generation-de-marques", "entrepreneurship"],
  ["new-generation-of-brands", "entrepreneurship"],
];
const BY_CATEGORY: Record<string, JournalTheme> = {
  news: "industry-insights",
  fashion: "fashion-industry",
  designers: "entrepreneurship",
  "industry-perspectives": "creative-economy",
  culture: "cultural-cooperation",
  interviews: "industry-insights",
  insights: "creative-economy",
  reports: "industry-insights",
  projects: "cultural-cooperation",
};

export function themeOf({ data }: Pick<JournalEntry, "data">): JournalTheme {
  return BY_SLUG.find(([start]) => data.slug.startsWith(start))?.[1] ?? BY_CATEGORY[data.category] ?? "industry-insights";
}
