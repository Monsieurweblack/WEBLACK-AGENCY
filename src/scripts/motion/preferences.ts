/** Ce que le visiteur et son appareil acceptent : lu à chaque usage, le réglage peut changer en cours de visite. */
type Link = { saveData?: boolean; effectiveType?: string };

export const reducedMotion = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Mouvement réduit, économie de données ou réseau lent : aucun film, aucune matière calculée. */
export function frugal(): boolean {
  const link = (navigator as Navigator & { connection?: Link }).connection;
  return reducedMotion() || link?.saveData === true || /2g|3g/.test(link?.effectiveType ?? "");
}
