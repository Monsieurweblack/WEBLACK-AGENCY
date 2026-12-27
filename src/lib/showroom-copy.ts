/**
 * Créateur, pièce et matière, par référence : le Studio range le nom du
 * créateur dans le nom de la pièce, en français seulement. Sans entrée ici,
 * la carte affiche le nom saisi dans le Studio.
 */
import type { Lang } from "../i18n/utils";

export const PIECES: Record<string, { creator: string; name: Record<Lang, string>; material: Record<Lang, string> }> = {
  "WBL-DRESS-001": {
    creator: "Maison Marie Kaba",
    name: { fr: "Robe longue en bogolan", en: "Long bogolan dress" },
    material: { fr: "Bogolan", en: "Bogolan" },
  },
};
