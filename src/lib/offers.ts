/** Lien vers le formulaire de contact, prérempli, et typographie des titres. */
import { localizedPath } from "../i18n/paths.ts";
import type { Lang } from "../i18n/ui.ts";
import type { OfferKey } from "./formats.ts";
import type { ContactCategory } from "../../functions/lib/inquiryOptions.ts";

export interface ContactParams {
  category?: ContactCategory;
  /** Offre concernée (lib/formats.ts). */
  offer?: OfferKey;
  /** Pièce du Showroom ou talent concerné. */
  ref?: string;
  talent?: string;
  from?: string;
}

/**
 * Le formulaire et le serveur relisent ces valeurs contre des listes
 * fermées : une valeur inconnue est ignorée.
 */
export function contactPath(lang: Lang, params: ContactParams = {}): string {
  const search = new URLSearchParams();
  for (const key of ["category", "offer", "ref", "talent", "from"] as const) {
    const value = params[key];
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return `${localizedPath(lang, "/contact")}${query ? `?${query}` : ""}`;
}

/** Typographie : apostrophes courbes, pas de ponctuation double seule en début de ligne. */
export const insecable = (texte: string): string =>
  texte.replace(/(\p{L})'/gu, "$1’").replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
