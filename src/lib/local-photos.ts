/**
 * Variantes responsives des photographies locales (public/photos/),
 * générées à la compilation par l'outil d'images d'Astro.
 *
 * Règles (PR 0, photographie de mode sur fond #0A0A0A) :
 *  - l'original est la variante maximale : aucune largeur au-delà ;
 *  - qualités : AVIF 76 et WebP 82, les plus hautes qui gardent chaque
 *    variante sous 300 Ko (mesuré sur les photos les plus lourdes le
 *    26/12/2026). La PR 0 employait 90 et 95 : jusqu'à 517 Ko par image.
 */

/** Paliers de largeur proposés au navigateur (mobile → grand écran). */
export const WIDTH_LADDER = [480, 800, 1200, 1600, 2400] as const;

export const LOCAL_PHOTO_QUALITY = { avif: 76, webp: 82 } as const;

/** Largeurs à générer pour un original : paliers strictement inférieurs, puis l'original lui-même. */
export function localVariantWidths(originalWidth: number): number[] {
  if (!Number.isFinite(originalWidth) || originalWidth <= 0) return [];
  const widths = WIDTH_LADDER.filter((w) => w < originalWidth);
  return [...widths, Math.round(originalWidth)];
}

/**
 * Jusqu'à 800 px, la variante est affichée sur un écran de téléphone dense :
 * AVIF 62 y est indiscernable et fait gagner un tiers du poids de l'image
 * d'ouverture (premier affichage mobile sous 2,5 s).
 */
export function localPhotoQuality(format: keyof typeof LOCAL_PHOTO_QUALITY, width: number): number {
  return format === "avif" && width <= 800 ? 62 : LOCAL_PHOTO_QUALITY[format];
}
