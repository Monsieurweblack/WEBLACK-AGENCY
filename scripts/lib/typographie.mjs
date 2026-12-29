/**
 * Typographie du HTML publié, appliquée une fois toutes les pages écrites :
 * les textes viennent du code, de ui.ts et de Sanity, une seule règle les
 * couvre tous. Apostrophes courbes partout ; en français, espace insécable
 * avant ? ! : ; et à l'intérieur des guillemets « ».
 *
 * Seuls le texte visible, le titre, les descriptions et les attributs lus
 * (alt, aria-label, placeholder) sont touchés : jamais un script, un style,
 * une adresse ni une valeur de formulaire.
 */
import fs from "node:fs";
import path from "node:path";

const VERBATIM = /<(script|style|textarea|pre|code)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->|<[^>]*>/g;
const READ_ATTRIBUTE = /(\s(?:alt|aria-label|placeholder)=")([^"]*)(")/g;
const META_TEXT = /^(<meta\s[^>]*(?:name|property)="(?:description|og:title|og:description|og:image:alt|twitter:title|twitter:description|twitter:image:alt)"[^>]*\scontent=")([^"]*)(")/;

export function typographie(text, french) {
  const curly = text.replace(/(\p{L})(?:'|&#39;|&#x27;)(?=\p{L})/gu, "$1’");
  return french ? curly.replace(/ ([:;?!»])(?=[\s,.)<&]|$)/g, "\u00a0$1").replace(/« /g, "«\u00a0") : curly;
}

export function typographieHtml(html, french) {
  let out = "";
  let last = 0;
  for (const tag of html.matchAll(VERBATIM)) {
    out += typographie(html.slice(last, tag.index), french);
    out += tag[1] || tag[0].startsWith("<!") ? tag[0] : tag[0].replace(META_TEXT, (_, a, v, z) => a + typographie(v, french) + z).replace(READ_ATTRIBUTE, (_, a, v, z) => a + typographie(v, french) + z);
    last = tag.index + tag[0].length;
  }
  return out + typographie(html.slice(last), french);
}

function* pages(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* pages(full);
    else if (full.endsWith(".html")) yield full;
  }
}

/** Intégration Astro. */
export function typographieFinale() {
  return {
    name: "weblack:typographie",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        let count = 0;
        for (const file of pages(path.normalize(decodeURIComponent(dir.pathname).replace(/^\/([A-Za-z]:)/, "$1")))) {
          const html = fs.readFileSync(file, "utf8");
          const out = typographieHtml(html, /<html[^>]*\slang="fr/.test(html));
          if (out !== html) {
            fs.writeFileSync(file, out);
            count++;
          }
        }
        logger.info(`Typographie : ${count} page(s) corrigée(s)`);
      },
    },
  };
}
