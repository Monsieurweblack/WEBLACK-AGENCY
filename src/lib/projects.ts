/** Repères des études de cas : clé stable entre FR et EN, photographie à montrer en grand. */
import type { Lang } from "../i18n/utils";
import type { WorkEntry } from "./content";

const KEYS = ["ze-defile", "nuit-du-textile"] as const;

export function projectKey(slug: string): string | undefined {
  return KEYS.find((key) => slug.includes(key));
}

/**
 * La couverture, sauf si c'est un logo : la première photographie du même
 * projet passe alors devant. Rien n'est emprunté à une autre édition.
 */
export function projectPhoto(work: WorkEntry, except?: string): { url: string; alt: string; width?: number; height?: number } {
  const cover = work.data.coverImage;
  const usable = (image: { url: string }) => !/logo/i.test(image.url) && image.url !== except;
  return usable(cover) ? cover : (work.data.galleryImages?.find(usable) ?? cover);
}

/** Le Studio range encore certains projets par division : le site nomme le métier. */
const DISCIPLINE_LABELS: Record<string, Record<Lang, string>> = {
  Consulting: { fr: "Conseil stratégique", en: "Consulting" },
  Creative: { fr: "Direction créative", en: "Creative direction" },
};
/** Fiche anglaise de ZÉ DÉFILÉ : disciplines de la fiche française, qui fait foi. */
const ZE_DEFILE_EN: Record<string, string> = { Talent: "Communication strategy consulting", "Creative Production": "Editorial and art direction" };

export function disciplineLabels(disciplines: string[], lang: Lang): string[] {
  return disciplines.map((label) => DISCIPLINE_LABELS[label]?.[lang] ?? (lang === "en" ? ZE_DEFILE_EN[label] : undefined) ?? label);
}

/** Les deux projets documentés, dans l'ordre d'affichage. */
export const PROJECT_ORDER: readonly string[] = KEYS;

/**
 * Ce que chaque projet a relié, et le parcours où il mène. Uniquement ce que
 * les fiches publiées établissent : organisateur, lieu, publics nommés.
 */
export const PROJECT_LINKS: Record<string, Record<Lang, string>> = {
  "ze-defile": {
    fr: "L’association WaxFashion, qui porte l’événement, et WEBLACK, autour d’une scène parisienne où se rencontrent créateurs, mannequins, professionnels de la mode, médias et public.",
    en: "The WaxFashion association, which runs the event, and WEBLACK, around a Paris stage where designers, models, fashion professionals, media and the public meet.",
  },
  "nuit-du-textile": {
    fr: "La Maison de Couture « Marie Kaba » et WEBLACK, autour d’un événement annuel de Bamako dédié au textile africain.",
    en: "The Maison de Couture “Marie Kaba” and WEBLACK, around an annual Bamako event dedicated to African textiles.",
  },
};

/** Les résultats saisis ensemble dans le Studio : ce qui a été livré, puis ce que cela a produit. */
export function splitResults(results: string[] = []): { deliverables: string[]; outcomes: string[] } {
  const isOutcome = (text: string) => /retombées|consolidation|coverage|strengthened/i.test(text);
  const clean = results.map((text) => text.trim()).filter(Boolean);
  return { deliverables: clean.filter((text) => !isOutcome(text)), outcomes: clean.filter(isOutcome) };
}
