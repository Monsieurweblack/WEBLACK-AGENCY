import { sortByDateDesc } from "./content";

/**
 * Ce que l'accueil montre d'une collection. La sélection manuelle du Studio
 * gagne ; sinon les contenus mis en avant ; sinon l'ensemble. « Préférer les
 * mis en avant » ne veut jamais dire « ne rien montrer si aucun n'est coché ».
 */
export function selectBySlug<T extends { data: { slug: string; publishDate?: Date; startDate?: Date } }>(
  all: T[],
  featured: T[],
  section: { selectedSlugs: string[]; useFeaturedFallback: boolean } | undefined,
  count: number,
): T[] {
  if (section?.selectedSlugs.length) {
    const bySlug = new Map(all.map((entry) => [entry.data.slug, entry]));
    return section.selectedSlugs.flatMap((slug) => bySlug.get(slug) ?? []).slice(0, count);
  }
  const pool = (section?.useFeaturedFallback ?? true) && featured.length > 0 ? featured : all;
  return sortByDateDesc(pool).slice(0, count);
}
