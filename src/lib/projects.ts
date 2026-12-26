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

/** Le nom d'une division s'écrit dans la langue de la page, même si le Studio l'a saisi en anglais. */
export function disciplineLabels(disciplines: string[], lang: Lang): string[] {
  return disciplines.map((label) => (lang === "fr" && label === "Creative" ? "Créatif" : label));
}
