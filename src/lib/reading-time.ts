/** Temps de lecture d'un article, compté sur son texte publié (200 mots par minute). */
import { ui, type Lang } from "../i18n/ui.ts";

export function readingTime(html: string, lang: Lang): string {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return ui[lang]["journal.readingTime"].replace("{n}", String(Math.max(1, Math.round(words / 200))));
}
