/** Repères de lecture du Journal, calculés sur le texte publié. */
const WORDS_PER_MINUTE = 200;

export function readingMinutes(html: string): number {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** Chapô d'une phrase : la première, entière. */
export function firstSentence(text: string): string {
  return text.trim().match(/^[\s\S]{40,}?[.!?…](?=\s|$)/)?.[0] ?? text.trim();
}

/** Description pour les moteurs : 160 signes au plus, coupée à une phrase entière, sinon à un mot. */
export function extrait(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const sentence = cut.match(/^[\s\S]{90,}[.!?](?=\s)/)?.[0];
  return sentence ?? `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:—-]+$/, "")}…`;
}
