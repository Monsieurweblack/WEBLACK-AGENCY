/** Les quatre entrées de WEBLACK, les étapes d'une collaboration et la typographie des titres. */
import { localizedPath } from "../i18n/paths.ts";
import type { Lang } from "../i18n/ui.ts";
import type { Need, Profile } from "../../functions/lib/inquiryOptions.ts";

/**
 * Quatre étapes, affichées à un seul endroit du site : Pour les
 * organisations. Sans délai : un engagement chiffré ne s'écrit que fourni.
 */
export const PROCESS: Record<Lang, { title: string; body: string }[]> = {
  fr: [
    { title: "Brief", body: "Vous décrivez le projet en quelques minutes. Une référence vous est attribuée dès l’enregistrement." },
    { title: "Qualification", body: "L’équipe étudie la demande et revient vers vous pour préciser le cadre, les attentes et le calendrier." },
    { title: "Proposition", body: "Un périmètre, un calendrier et des conditions écrits pour votre projet, avant tout engagement." },
    { title: "Réalisation", body: "Une même équipe conduit le projet, de la direction au dernier livrable." },
  ],
  en: [
    { title: "Brief", body: "You describe the project in a few minutes. A reference is issued as soon as it is recorded." },
    { title: "Qualification", body: "The team reviews the request and comes back to you to clarify scope, expectations and timing." },
    { title: "Proposal", body: "A scope, a timeline and terms written for your project, before any commitment." },
    { title: "Delivery", body: "One team leads the project, from direction to the final deliverable." },
  ],
};

/** Les quatre intentions de /commencer/. Le talent garde son parcours de candidature et son adresse. */
export const INTENT_ROUTES = {
  talent: "/candidater",
  project: "/commencer/projet",
  opportunity: "/commencer/opportunite",
  organisation: "/commencer/organisation",
} as const;
export type StartIntent = keyof typeof INTENT_ROUTES;

export interface StartParams {
  /** Besoin d'une organisation, puis offre précise. */
  need?: Need;
  service?: string;
  profile?: Profile;
  /** Pièce du Showroom ou talent concerné. */
  ref?: string;
  talent?: string;
  from?: string;
}

/**
 * Lien vers un parcours, prérempli. Le formulaire et le serveur relisent ces
 * valeurs contre des listes fermées : une valeur inconnue est ignorée.
 */
export function startPath(lang: Lang, intent: StartIntent, params: StartParams = {}): string {
  const search = new URLSearchParams();
  for (const key of ["need", "service", "profile", "ref", "talent", "from"] as const) {
    const value = params[key];
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return `${localizedPath(lang, INTENT_ROUTES[intent])}${query ? `?${query}` : ""}`;
}

/** Typographie : apostrophes courbes, pas de ponctuation double seule en début de ligne. */
export const insecable = (texte: string): string =>
  texte.replace(/(\p{L})'/gu, "$1’").replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
