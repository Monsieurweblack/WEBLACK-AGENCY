/**
 * Ponctuation du site, en un seul endroit : appliquée à chaque page rendue par
 * src/middleware.ts, donc aussi aux textes venus de Sanity.
 *
 * - apostrophe courbe, dans les deux langues, titres d'onglet compris ;
 * - en français, espace insécable avant ? ! : ; et à l'intérieur de « ».
 *
 * Scripts, styles, données structurées et adresses ne sont jamais touchés.
 */
const APOSTROPHE = /(?<=[\p{L}\p{N}])(?:'|&#39;|&#x27;|&apos;)/gu;
const NBSP = "\u00a0";

/** Un texte seul (HTML échappé ou non). */
export function ponctuation(texte: string, lang: string): string {
  const courbe = texte.replace(APOSTROPHE, "’");
  if (!lang.startsWith("fr")) return courbe;
  return courbe
    // « Un projet ? » : l'espace est posée si elle manque, insécable si elle existe.
    .replace(/(?<=[\p{L}\p{N}»)])[ \u202f]*([?!])(?=[\s<.…»]|$)/gu, `${NBSP}$1`)
    .replace(/(?<=\S) ([:;»])(?=[\s<,.)]|$)/gu, `${NBSP}$1`)
    .replace(/«[ \u202f]?(?=\S)/gu, `«${NBSP}`)
    .replace(new RegExp(`«${NBSP}+`, "gu"), `«${NBSP}`)
    .replace(/(?<=[\p{L}\p{N}.?!…])»/gu, `${NBSP}»`);
}

const BLOCS = /(<!--[\s\S]*?-->|<(script|style|textarea|code|pre)\b[\s\S]*?<\/\2>|<[a-z!/](?:"[^"]*"|'[^']*'|[^>"'])*>)/gi;
const ATTRIBUTS = /\s(alt|aria-label|placeholder|title|content|label|data-copy-[a-z-]+|data-pause|data-play)="([^"]*)"/gi;

/** Une page entière : textes et attributs lus ou affichés, rien d'autre. */
export function ponctuationHtml(html: string, lang: string): string {
  let sortie = "";
  let position = 0;
  for (const bloc of html.matchAll(BLOCS)) {
    sortie += ponctuation(html.slice(position, bloc.index), lang);
    sortie += bloc[2] || bloc[0].startsWith("<!--")
      ? bloc[0]
      : bloc[0].replace(ATTRIBUTS, (tout, nom: string, valeur: string) => (/^(https?:|\/)/.test(valeur) ? tout : ` ${nom}="${ponctuation(valeur, lang)}"`));
    position = bloc.index + bloc[0].length;
  }
  return sortie + ponctuation(html.slice(position), lang);
}
