/**
 * Budgets de poids, calculés sur dist/ après chaque compilation. Cible : une
 * connexion mobile lente (Afrique de l'Ouest, environ 400 Kbit/s utiles).
 * Poids Brotli, comme Cloudflare les sert. Le dépassement arrête la compilation.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const BUDGET = { html: 45, js: 40, css: 15, police: 0, image: 150 };
const PAGES = ["", "expertises", "offres", "offres/programme-pilote", "expertises/developpement-entreprises-creatives", "programmes", "programmes/creative-enterprise-programme", "projets", "impact", "journal", "a-propos", "contact", "talents", "opportunites", "candidater", "dossier-de-capacite", "en", "en/offers", "en/contact", "en/about"];
const kb = (buffer) => zlib.brotliCompressSync(buffer).length / 1024;
const local = (url) => path.join("dist", decodeURIComponent(url.split(/[?#]/)[0]));

/** Le JavaScript chargé d'emblée, imports statiques compris ; les imports à la demande n'en sont pas. */
function scripts(html) {
  const seen = new Set();
  const visit = (file) => {
    if (seen.has(file) || !fs.existsSync(file)) return;
    seen.add(file);
    for (const [, target] of fs.readFileSync(file, "utf8").matchAll(/(?:^|[;}\s])(?:import|export)[^"'()]*?["'](\.[^"']+\.js)["']/g)) visit(path.join(path.dirname(file), target));
  };
  for (const [, src] of html.matchAll(/<script[^>]+src="(\/[^"]+)"/g)) visit(local(src));
  return [...seen].reduce((sum, file) => sum + kb(fs.readFileSync(file)), 0);
}
/** L'image principale telle qu'un téléphone de 390 px à densité 2 la reçoit (première source proposée, 780 px au moins). */
function hero(html) {
  const picture = html.match(/<picture[^>]*>(?:(?!<\/picture>)[\s\S])*fetchpriority="high"[\s\S]*?<\/picture>/)?.[0];
  const set = picture?.match(/srcset="([^"]+)"/i)?.[1];
  if (!set) return 0;
  const list = set.split(", ").map((part) => part.trim().split(" ")).map(([url, width]) => ({ url, width: parseInt(width) })).sort((a, b) => a.width - b.width);
  const chosen = list.find((item) => item.width >= 702) ?? list.at(-1);
  return chosen.url.startsWith("/") && fs.existsSync(local(chosen.url)) ? fs.statSync(local(chosen.url)).size / 1024 : 0;
}

let failed = false;
const rows = PAGES.map((page) => {
  const raw = fs.readFileSync(path.join("dist", page, "index.html"));
  const html = raw.toString();
  const css = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="(\/[^"]+)"/g)].reduce((sum, [, href]) => sum + kb(fs.readFileSync(local(href))), 0);
  const row = { page: `/${page}`, html: kb(raw), js: scripts(html), css, police: (html.match(/\.woff2/g) ?? []).length, image: hero(html) };
  for (const key of Object.keys(BUDGET)) if (row[key] > BUDGET[key]) { failed = true; console.error(`Budget dépassé : ${row.page} ${key} ${row[key].toFixed(1)} > ${BUDGET[key]}`); }
  return row;
});
const max = (key) => Math.max(...rows.map((row) => row[key])).toFixed(1);
if (process.argv.includes("--detail")) console.table(rows.map((row) => Object.fromEntries(Object.entries(row).map(([key, value]) => [key, typeof value === "number" ? +value.toFixed(1) : value]))));
console.log(`Budgets : ${failed ? "DÉPASSÉS" : "OK"} (${rows.length} pages ; maximum HTML ${max("html")} Ko, JS ${max("js")} Ko, CSS externe ${max("css")} Ko, image principale ${max("image")} Ko, polices ${max("police")})`);
process.exit(failed ? 1 : 0);
