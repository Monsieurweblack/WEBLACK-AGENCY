/** Repères des études de cas : clé stable entre FR et EN, photographie à montrer en grand. */
import type { Lang } from "../i18n/utils";
import { PROJECT_COPY } from "./project-copy";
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

/** Le nom d'une division s'écrit dans la langue de la page, même si le Studio l'a saisi en anglais. */
export function disciplineLabels(disciplines: string[], lang: Lang): string[] {
  return disciplines.map((label) => (lang === "fr" && label === "Creative" ? "Créatif" : label));
}

/** Ordre de présentation, le même partout : Paris puis Bamako, puis les autres projets par date. */
export function inOrder(works: WorkEntry[]): WorkEntry[] {
  const rank = (work: WorkEntry) => {
    const index = KEYS.findIndex((key) => work.data.slug.includes(key));
    return index === -1 ? KEYS.length : index;
  };
  return [...works].sort((a, b) => rank(a) - rank(b) || Number(b.data.year) - Number(a.data.year));
}

/** Le nom du projet, sans son sigle. */
export const projectTitle = (work: WorkEntry): string => work.data.title.replace(/\s*\(NTA\)$/, "").trim();

/** Description de la fiche dans les moteurs : le résumé, puis le lieu et l'année. */
export function projectDescription(work: WorkEntry, lang: Lang): string {
  const key = projectKey(work.data.slug);
  const summary = (key && PROJECT_COPY[key]?.[lang].summary) || work.data.context;
  return `${summary} ${lang === "fr" ? "Étude de cas" : "Case study"}, ${work.data.location.city}, ${work.data.year}.`;
}
