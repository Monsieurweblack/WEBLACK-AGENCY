/**
 * Contrôle du site compilé (dist/), sans réseau : liens internes, anciennes
 * adresses, un H1 et des titres sans saut, titres et descriptions uniques,
 * image de partage, canonical, hreflang réciproques, sitemap.
 *
 *   npm run build && npm run audit:site
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const DIST = resolve("dist");
const ORIGIN = "https://weblack.fr";
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (name === "index.html") files.push(path);
  }
})(DIST);

const urlOf = (file) => file.slice(DIST.length).replaceAll("\\", "/").replace(/index\.html$/, "");
const decode = (s) => s?.replaceAll("&amp;", "&").replaceAll("&#38;", "&").replaceAll("&#39;", "'").replaceAll("&quot;", '"');
const redirects = readFileSync(join(DIST, "_redirects"), "utf8")
  .split("\n")
  .filter((line) => line.trim() && !line.startsWith("#"))
  .map((line) => line.trim().split(/\s+/));
const matchers = redirects.map(([from, to]) => ({ to, re: new RegExp(`^${from.replace(/[.]/g, "\\.").replace(/:\w+/g, "[^/]+").replace(/\*/g, ".*")}$`) }));

const problems = [];
const pages = new Map();
for (const file of files) {
  const url = urlOf(file);
  if (url.startsWith("/admin/")) continue;
  const html = readFileSync(file, "utf8");
  const body = html.replace(/<(script|style|template)\b[\s\S]*?<\/\1>/g, "");
  const attr = (re) => decode(html.match(re)?.[1]);
  pages.set(url, {
    body,
    ids: new Set([...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])),
    title: attr(/<title>([^<]*)<\/title>/),
    description: attr(/<meta name="description" content="([^"]*)"/),
    canonical: attr(/<link rel="canonical" href="([^"]*)"/),
    ogImage: attr(/<meta property="og:image" content="([^"]*)"/),
    twitter: attr(/<meta name="twitter:card" content="([^"]*)"/),
    noindex: /<meta name="robots" content="[^"]*noindex/.test(html),
    lang: attr(/<html[^>]*\slang="([^"]*)"/),
    alternates: Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]])),
    headings: [...body.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1])),
    imagesWithoutAlt: [...body.matchAll(/<img\b[^>]*>/g)].filter((m) => !/\salt(=|\s|>)/.test(m[0])).length,
  });
}

let links = 0;
for (const [url, page] of pages) {
  for (const [, raw] of page.body.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)) {
    const target = new URL(decode(raw), ORIGIN + url);
    if (target.origin !== ORIGIN) continue;
    links++;
    const path = target.pathname;
    if (matchers.some((m) => m.re.test(path))) problems.push(`${url} : lien vers une ancienne adresse ${path}`);
    else if (!pages.has(path) && !existsSync(join(DIST, decodeURIComponent(path))) && !existsSync(join(DIST, `${path.replace(/\/$/, "")}.html`))) problems.push(`${url} : lien cassé ${path}`);
    else if (target.hash && pages.has(path) && !pages.get(path).ids.has(decodeURIComponent(target.hash.slice(1)))) problems.push(`${url} : ancre absente ${path}${target.hash}`);
  }
  if (page.headings.filter((h) => h === 1).length !== 1) problems.push(`${url} : ${page.headings.filter((h) => h === 1).length} H1`);
  page.headings.forEach((h, i) => i && h > page.headings[i - 1] + 1 && problems.push(`${url} : saut de titre H${page.headings[i - 1]} → H${h}`));
  if (page.imagesWithoutAlt) problems.push(`${url} : ${page.imagesWithoutAlt} image(s) sans alt`);
  if (page.noindex) continue;
  if (!page.title) problems.push(`${url} : titre absent`);
  if (!page.description) problems.push(`${url} : description absente`);
  if (!page.ogImage || !page.twitter) problems.push(`${url} : image de partage ou carte Twitter absente`);
  if (page.canonical !== ORIGIN + url) problems.push(`${url} : canonical ${page.canonical}`);
  for (const [code, href] of Object.entries(page.alternates)) {
    const other = pages.get(new URL(href).pathname);
    if (!other) problems.push(`${url} : hreflang ${code} vers une page absente`);
    else if (!Object.values(other.alternates).includes(ORIGIN + url)) problems.push(`${url} : hreflang ${code} non réciproque`);
  }
  if (Object.keys(page.alternates).length && !page.alternates["x-default"]) problems.push(`${url} : x-default absent`);
}

const indexable = [...pages].filter(([, page]) => !page.noindex);
for (const field of ["title", "description"]) {
  const seen = new Map();
  for (const [url, page] of indexable) {
    const key = `${page.lang}|${page[field]}`;
    if (seen.has(key)) problems.push(`${field} en double : ${seen.get(key)} et ${url}`);
    else seen.set(key, url);
  }
}

const sitemap = readFileSync(join(DIST, "sitemap-0.xml"), "utf8");
const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
for (const path of listed) if (!pages.has(path) || pages.get(path).noindex) problems.push(`sitemap : ${path} absente ou noindex`);
for (const [url] of indexable) if (!listed.has(url)) problems.push(`sitemap : ${url} manque`);
for (const [from, to] of redirects) {
  const path = to.split(/[?#]/)[0];
  if (path.startsWith("/") && !path.includes(":") && !pages.has(path) && !existsSync(join(DIST, path))) problems.push(`redirection ${from} → ${to} : cible absente`);
  if (path.startsWith("/") && matchers.some((m) => m.re.test(path))) problems.push(`redirection en chaîne ${from} → ${to}`);
}

// Cloudflare compte comme dynamique toute règle placée après la première règle à variable, et en ignore au-delà de 100.
const firstDynamic = redirects.findIndex(([from]) => /[:*]/.test(from));
if (firstDynamic >= 0 && redirects.length - firstDynamic > 100) problems.push(`_redirects : ${redirects.length - firstDynamic} règles comptées comme dynamiques (100 au plus) : placer les règles fixes en tête`);

console.log(`${pages.size} pages, ${links} liens internes, ${listed.size} adresses au sitemap (${(sitemap.match(/<lastmod>/g) ?? []).length} lastmod), ${redirects.length} redirections`);
for (const problem of [...new Set(problems)]) console.log(`- ${problem}`);
console.log(problems.length ? `${new Set(problems).size} problème(s)` : "Aucun problème");
process.exitCode = problems.length ? 1 : 0;
