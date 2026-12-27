/** Du brief à la réalisation : étapes communes, avertissement Talent, liens vers le brief. */
import type { Lang } from "../i18n/utils";
import type { Division, Profile } from "../../functions/lib/inquiryOptions.ts";

/** Quatre étapes, sans délai. Publiées sur l'accueil seulement ; les autres pages y renvoient (PROCESS_LINK). */
export const PROCESS: Record<Lang, { title: string; body: string }[]> = {
  fr: [
    { title: "Brief", body: "Vous décrivez votre projet ; une référence lui est attribuée." },
    { title: "Qualification", body: "Nous étudions la demande et cadrons le besoin, ensemble." },
    { title: "Proposition", body: "Périmètre, calendrier, conditions : tout est écrit avant l’engagement." },
    { title: "Réalisation", body: "La même équipe, du premier échange au dernier livrable." },
  ],
  en: [
    { title: "Brief", body: "You describe your project; it is given a reference." },
    { title: "Qualification", body: "We study the request and frame the need, together." },
    { title: "Proposal", body: "Scope, timeline, terms: everything is in writing before you commit." },
    { title: "Delivery", body: "The same team, from the first conversation to the final deliverable." },
  ],
};

/** Une ligne et un lien, à la place du détail des étapes. */
export const PROCESS_LINK: Record<Lang, { text: string; link: string }> = {
  fr: { text: "Du brief à la réalisation, chaque projet avance en quatre temps.", link: "Voir la méthode" },
  en: { text: "From brief to delivery, every project moves in four stages.", link: "See how we work" },
};

export const OTHER_SERVICE: Record<Lang, string> = {
  fr: "Autre besoin, à préciser",
  en: "Another need, to be specified",
};

/** Avertissement Talent : une fois sur la page Talent, une fois (autrement dit) avant l'envoi d'une candidature. */
export const TALENT_TERMS: Record<Lang, string> = {
  fr: "WEBLACK ne finance pas la participation des talents et ne garantit ni représentation ni sélection. Ce que nous garantissons : un dossier examiné, une réponse, et aucun profil publié sans accord écrit.",
  en: "WEBLACK does not fund talent participation and guarantees neither representation nor selection. What we do guarantee: an application reviewed, an answer, and no profile published without written consent.",
};
export const APPLICATION_TERMS: Record<Lang, string> = {
  fr: "Une candidature ouvre un examen, pas un engagement. WEBLACK ne prend pas en charge la participation aux événements ; toute collaboration se décide ensuite, au cas par cas, et s’écrit.",
  en: "An application opens a review, not a commitment. WEBLACK does not cover the cost of taking part in events; any collaboration is decided afterwards, case by case, and put in writing.",
};

/**
 * Lien vers le brief prérempli. Le formulaire et le serveur relisent ces
 * valeurs contre des listes fermées : une valeur inconnue est ignorée.
 */
export function briefPath(
  lang: Lang,
  params: { division?: Division; service?: string; profile?: Profile; ref?: string; from?: string } = {},
): string {
  const search = new URLSearchParams();
  for (const key of ["division", "service", "profile", "ref", "from"] as const) {
    const value = params[key];
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return `${lang === "fr" ? "" : `/${lang}`}/brief/${query ? `?${query}` : ""}`;
}

/** Typographie : pas de ponctuation double seule en début de ligne, pas de coupe dans « afro-descendant ». */
export const insecable = (texte: string): string =>
  texte.replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/afro-(descendant|diasporique)/gi, (mot) => mot.replace("-", "\u2060-\u2060"));
