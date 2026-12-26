/** Du brief à la réalisation : étapes communes, avertissement Talent, liens vers le brief. */
import type { Lang } from "../i18n/utils";
import type { Division, Profile } from "../../functions/lib/inquiryOptions.ts";

/** Quatre étapes, sans délai : un engagement chiffré ne s'écrit que fourni par l'agence. */
export const PROCESS: Record<Lang, { title: string; body: string }[]> = {
  fr: [
    { title: "Brief", body: "Vous décrivez le projet en quelques minutes. Une référence vous est attribuée dès que la demande est enregistrée." },
    { title: "Qualification", body: "L'équipe étudie la demande et revient vers vous pour en préciser le cadre, les attentes et le calendrier." },
    { title: "Proposition", body: "Un périmètre, un calendrier et des conditions construits pour votre projet, avant tout engagement." },
    { title: "Réalisation", body: "Une même équipe conduit le projet, de la direction au dernier livrable." },
  ],
  en: [
    { title: "Brief", body: "You describe the project in a few minutes. A reference is issued as soon as the request is recorded." },
    { title: "Qualification", body: "The team reviews the request and comes back to you to clarify scope, expectations and timing." },
    { title: "Proposal", body: "A scope, timeline and terms built for your project, before any commitment." },
    { title: "Delivery", body: "One team leads the project, from direction to the final deliverable." },
  ],
};

export const OTHER_SERVICE: Record<Lang, string> = {
  fr: "Autre besoin, à préciser",
  en: "Another need, to be specified",
};

/** Avertissement Talent — jamais de financement, de frais cachés ni de représentation garantie. */
export const TALENT_TERMS: Record<Lang, string> = {
  fr: "WEBLACK ne finance pas la participation des talents aux événements et ne garantit ni représentation ni engagement. Chaque collaboration est étudiée, puis proposée et contractualisée au cas par cas, selon les prestations effectivement fournies par WEBLACK.",
  en: "WEBLACK does not fund talent participation in events and guarantees neither representation nor bookings. Each collaboration is reviewed, then proposed and contracted case by case, based on the services WEBLACK actually provides.",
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
