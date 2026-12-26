/**
 * CSS embarqué : chaque page reçoit la feuille entière du site
 * (inlineStylesheets: 'always'), alors qu'elle n'en utilise qu'une partie.
 * Ce module retire, page par page, les règles qui ne peuvent PAS s'y
 * appliquer. Règle de prudence : au moindre doute, la règle reste.
 *
 * Une règle est retirée seulement si une classe (ou une portée Astro
 * data-astro-cid-…) qu'elle exige n'apparaît ni dans le HTML de la page, ni
 * dans aucun script du site : une classe ajoutée au vol par un script est
 * donc toujours conservée. Les classes citées entre parenthèses (:is, :not,
 * :where, :has) ne sont jamais considérées comme exigées.
 */
import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";

const STYLE = /(<style[^>]*>)([\s\S]*?)(<\/style>)/g;

/** Découpe une liste de sélecteurs sur les virgules de premier niveau. */
export function splitSelectors(selector) {
  const out = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < selector.length; i++) {
    const c = selector[i];
    if (c === "\\") i++;
    else if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === "," && depth === 0) {
      out.push(selector.slice(start, i));
      start = i + 1;
    }
  }
  out.push(selector.slice(start));
  return out;
}

/** Classes et portées Astro sans lesquelles ce sélecteur ne peut rien viser. */
export function requiredTokens(selector) {
  const tokens = [];
  let depth = 0;
  for (let i = 0; i < selector.length; i++) {
    const c = selector[i];
    if (c === "\\") {
      i++;
    } else if (c === "(") {
      depth++;
    } else if (c === ")") {
      depth--;
    } else if (c === "[") {
      const end = selector.indexOf("]", i);
      const cid = selector.slice(i + 1, end).match(/^data-astro-cid-[\w-]+$/);
      if (cid && depth === 0) tokens.push(cid[0]);
      i = end;
    } else if (c === "." && depth === 0) {
      let name = "";
      let j = i + 1;
      while (j < selector.length) {
        if (selector[j] === "\\") {
          // Échappement hexadécimal (« \32 ») : décodé, espace final compris.
          const hex = selector.slice(j + 1).match(/^([0-9a-f]{1,6})\s?/i);
          if (hex) {
            name += String.fromCodePoint(parseInt(hex[1], 16));
            j += 1 + hex[0].length;
          } else {
            name += selector[j + 1];
            j += 2;
          }
        } else if (/[\w-]|[^\x00-\x7f]/.test(selector[j])) {
          name += selector[j++];
        } else break;
      }
      tokens.push(name);
      i = j - 1;
    }
  }
  return tokens;
}

const decode = (html) =>
  html
    .replace(/&(?:lt|#60|#x3c);/gi, "<")
    .replace(/&(?:gt|#62|#x3e);/gi, ">")
    .replace(/&(?:quot|#34|#x22);/gi, '"')
    .replace(/&(?:#39|#x27|apos);/gi, "'")
    .replace(/&(?:amp|#38|#x26);/gi, "&");

/** CSS réduit à ce que `has(token)` déclare possible. */
export function pruneCss(root, has) {
  const copy = root.clone();
  copy.walkRules((rule) => {
    // Étapes d'une @keyframes (« from », « 50% ») : ce ne sont pas des sélecteurs.
    if (rule.parent?.type === "atrule" && /keyframes$/.test(rule.parent.name)) return;
    const all = splitSelectors(rule.selector);
    const kept = all.filter((s) => requiredTokens(s).every(has));
    if (kept.length === 0) rule.remove();
    else if (kept.length < all.length) rule.selector = kept.join(",");
  });
  // Conteneurs vidés, du plus profond au plus haut. Un @layer sans bloc
  // déclare l'ordre des couches : `nodes` y est absent, il reste.
  let removed = true;
  while (removed) {
    removed = false;
    copy.walkAtRules(/^(media|supports|container|layer)$/, (at) => {
      if (at.nodes && at.nodes.length === 0 && at.name !== "layer") {
        at.remove();
        removed = true;
      }
    });
  }
  return copy.toString();
}

export function pruneHtml(html, scriptsText, cache = new Map()) {
  const page = decode(html.replace(STYLE, ""));
  const memo = new Map();
  const has = (token) => {
    let known = memo.get(token);
    if (known === undefined) memo.set(token, (known = page.includes(token) || scriptsText.includes(token)));
    return known;
  };
  return html.replace(STYLE, (_, open, css, close) => {
    let root = cache.get(css);
    if (!root) cache.set(css, (root = postcss.parse(css)));
    return open + pruneCss(root, has) + close;
  });
}

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

/** Intégration Astro : s'exécute une fois toutes les pages écrites. */
export function pruneInlineCss() {
  return {
    name: "weblack:prune-inline-css",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const files = [...walk(path.normalize(decodeURIComponent(dir.pathname).replace(/^\/([A-Za-z]:)/, "$1")))];
        const scriptsText = files
          .filter((f) => /\.m?js$/.test(f))
          .map((f) => fs.readFileSync(f, "utf8"))
          .join("\n");
        const cache = new Map();
        let before = 0;
        let after = 0;
        for (const file of files.filter((f) => f.endsWith(".html"))) {
          const html = fs.readFileSync(file, "utf8");
          const out = pruneHtml(html, scriptsText, cache);
          before += html.length;
          after += out.length;
          if (out !== html) fs.writeFileSync(file, out);
        }
        logger.info(`CSS embarqué réduit : ${Math.round((before - after) / 1024)} Ko retirés sur ${Math.round(before / 1024)} Ko de HTML`);
      },
    },
  };
}
