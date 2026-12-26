/**
 * Contrôle du site généré (dist/) — pages publiques exigées par Google Auth
 * Platform (page d'accueil de l'application, politique de confidentialité),
 * accessibles sans connexion, et aucune fuite de secret dans ce qui est
 * publié. Lancé après chaque build (npm run postbuild) : un échec bloque le
 * déploiement Cloudflare au lieu de laisser partir une page légale cassée.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

export const SITE = "https://weblack.fr";
const PRIVACY_FR = "/politique-de-confidentialite";
const PRIVACY_EN = "/en/privacy-policy";
const LIMITED_USE = /Limited Use/;

/** Pages publiques requises : chemin, langue, longueur minimale de texte, exigences propres. */
export const REQUIRED_PAGES = [
  // Accueil : présentation explicite de l'application (exigence Google Auth Platform), liens vers sa page,
  // le parcours de candidature et la politique.
  { path: "/", lang: "fr", minText: 1500, privacyLink: PRIVACY_FR, links: ["/candidater/protection-des-donnees", "/candidater"], mentions: ["WEBLACK TALENTS", "La plateforme de candidature", "Google Drive"] },
  { path: "/en/", lang: "en", minText: 1500, privacyLink: PRIVACY_EN, links: ["/en/apply/data-protection", "/en/apply"], mentions: ["WEBLACK TALENTS", "application platform", "Google Drive"] },
  { path: "/candidater/protection-des-donnees/", lang: "fr", minText: 3000, privacyLink: PRIVACY_FR, limitedUse: true, mentions: ["Google Drive", "drive.file", "18 ans"] },
  { path: "/en/apply/data-protection/", lang: "en", minText: 3000, privacyLink: PRIVACY_EN, limitedUse: true, mentions: ["Google Drive", "drive.file", "18"] },
  { path: "/politique-de-confidentialite/", lang: "fr", minText: 8000, limitedUse: true, links: ["/en/privacy-policy"], ids: ["donnees-google"], mentions: ["Google Drive", "Resend", "Cloudflare", "Durées de conservation", "CNIL", "drive.file", "Conservation et suppression"] },
  { path: "/en/privacy-policy/", lang: "en", minText: 8000, limitedUse: true, links: ["/politique-de-confidentialite"], ids: ["google-user-data"], mentions: ["Google Drive", "Resend", "Cloudflare", "Retention periods", "CNIL", "drive.file", "Retention and deletion"] },
  { path: "/mentions-legales/", lang: "fr", minText: 1000, privacyLink: PRIVACY_FR },
  { path: "/en/legal-notice/", lang: "en", minText: 1000, privacyLink: PRIVACY_EN },
  { path: "/candidater/", lang: "fr", minText: 1000 },
  { path: "/en/apply/", lang: "en", minText: 1000 },
];

/** Motifs de secrets qui ne doivent jamais apparaître dans un fichier publié. */
export const SECRET_PATTERNS = [
  [/GOCSPX-[A-Za-z0-9_-]{10,}/, "secret client OAuth Google"],
  [/ya29\.[A-Za-z0-9_-]{20,}/, "jeton d'accès Google"],
  [/\b1\/\/0[A-Za-z0-9_-]{20,}/, "jeton de renouvellement Google"],
  [/\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{8,}/, "clé API Resend"],
  [/\bsk[A-Za-z]{0,2}[A-Za-z0-9]{40,}/, "jeton Sanity"],
  [/(ADMIN_PASSWORD|ADMIN_SESSION_SECRET|NEWSLETTER_API_KEY|GOOGLE_DRIVE_REFRESH_TOKEN|GOOGLE_OAUTH_CLIENT_SECRET)\s*[=:]\s*["'][^"']{6,}/, "affectation de secret"],
];

/**
 * Pages où la raison sociale « WEBLACK AFRICA » est admise, chacune avec sa
 * raison. Toute autre page qui l'afficherait fait échouer le contrôle.
 */
export const BRAND_EXCEPTIONS = [
  { path: "/mentions-legales/", reason: "mentions légales (règle CLAUDE.md)" },
  { path: "/en/legal-notice/", reason: "mentions légales, version anglaise" },
  ...["/a-propos/", "/en/about/", "/contact/", "/en/contact/"].map((path) => ({ path, reason: "phrase marque / entité légale (demande du responsable, 26/12/2026)" })),
  { path: "/en/apply/", reason: "notice de confidentialité Sanity, version anglaise" },
  { path: "/candidater/", reason: "notice de confidentialité Sanity : identification légale du responsable du traitement" },
];

function fileFor(dist, path) {
  return join(dist, ...path.split("/").filter(Boolean), "index.html");
}

export function textOf(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

export function checkPage(html, page) {
  const problems = [];
  const lang = html.match(/<html[^>]*\blang="([^"]+)"/i)?.[1] ?? "";
  if (!lang.startsWith(page.lang)) problems.push(`langue <html lang="${lang}"> au lieu de ${page.lang}`);
  if (!/<h1[\s>]/i.test(html)) problems.push("aucun titre <h1>");
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
  if (canonical !== `${SITE}${page.path}`) problems.push(`canonical ${canonical ?? "absent"} au lieu de ${SITE}${page.path}`);
  if (/<meta name="robots" content="[^"]*noindex/i.test(html)) problems.push("page marquée noindex");
  if (/type="password"/i.test(html)) problems.push("champ de mot de passe sur une page publique");
  if (/http-equiv="refresh"[^>]*(admin|login|connexion)/i.test(html)) problems.push("redirection vers une connexion");
  const text = textOf(html);
  if (text.length < page.minText) problems.push(`contenu trop court (${text.length} caractères < ${page.minText})`);
  if (page.privacyLink && !new RegExp(`href="${page.privacyLink}/?"`).test(html)) problems.push(`aucun lien vers ${page.privacyLink}`);
  if (page.limitedUse && !LIMITED_USE.test(text)) problems.push("déclaration Google « Limited Use » absente");
  for (const link of page.links ?? []) if (!new RegExp(`href="${link}/?"`).test(html)) problems.push(`aucun lien vers ${link}`);
  for (const id of page.ids ?? []) if (!new RegExp(`id="${id}"`).test(html)) problems.push(`ancre #${id} absente`);
  for (const word of page.mentions ?? []) if (!text.includes(word)) problems.push(`mention absente : ${word}`);
  return problems;
}

/**
 * Données structurées d'une page : chaque bloc JSON-LD doit être du JSON
 * valide ; chaque Event doit porter name, startDate et location ; tout
 * organisateur déclaré doit avoir une url absolue https (anomalie Search
 * Console « url manquant dans organizer »).
 */
export function checkStructuredData(html) {
  const problems = [];
  let events = 0;
  let organizers = 0;
  for (const match of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data;
    try {
      data = JSON.parse(match[1]);
    } catch {
      problems.push("bloc JSON-LD invalide");
      continue;
    }
    const visit = (node) => {
      if (Array.isArray(node)) return node.forEach(visit);
      if (!node || typeof node !== "object") return;
      const types = [].concat(node["@type"] ?? []);
      if (types.includes("Event")) {
        events += 1;
        for (const key of ["name", "startDate", "location"]) if (!node[key]) problems.push(`Event sans ${key}`);
      }
      if (node.organizer !== undefined) {
        for (const org of [].concat(node.organizer)) {
          organizers += 1;
          if (!org || typeof org !== "object" || !org.name) problems.push("organizer sans name");
          else if (typeof org.url !== "string" || !/^https:\/\/[^\s/]+/.test(org.url)) problems.push(`organizer « ${org.name} » sans url https`);
        }
      }
      for (const value of Object.values(node)) if (value && typeof value === "object") visit(value);
    };
    visit(data);
  }
  return { events, organizers, problems };
}

/** Renvoie la liste des problèmes trouvés dans dist/ (vide = conforme). */
export function checkPublicPages(dist) {
  const problems = [];
  if (!existsSync(dist)) return [`dossier introuvable : ${dist}`];
  for (const page of REQUIRED_PAGES) {
    const file = fileFor(dist, page.path);
    if (!existsSync(file)) {
      problems.push(`${page.path} : page absente du build`);
      continue;
    }
    for (const problem of checkPage(readFileSync(file, "utf8"), page)) problems.push(`${page.path} : ${problem}`);
  }

  for (const file of walk(dist)) {
    if (!/\.(html|js|mjs|css|json|txt|xml)$/i.test(file)) continue;
    const content = readFileSync(file, "utf8");
    const rel = `/${relative(dist, file).split(sep).join("/")}`;
    for (const [pattern, label] of SECRET_PATTERNS) if (pattern.test(content)) problems.push(`${rel} : ${label} détecté`);
    if (rel.endsWith(".html")) for (const problem of checkStructuredData(content).problems) problems.push(`${rel} : données structurées — ${problem}`);
    // Contact données personnelles unique : weblackconsulting@gmail.com (décision du responsable,
    // 20/10/2026). security.txt (signalement de failles, fonction distincte) n'est pas une page HTML.
    if (rel.endsWith(".html") && /weblackmedias@gmail\.com/.test(content)) problems.push(`${rel} : ancienne adresse de contact weblackmedias@gmail.com`);
    // Marque : la raison sociale n'apparaît que dans les mentions légales (CLAUDE.md).
    if (rel.endsWith(".html") && !BRAND_EXCEPTIONS.some(({ path }) => rel.includes(path)) && /WEBLACK AFRICA/.test(textOf(content))) {
      problems.push(`${rel} : « WEBLACK AFRICA » hors des mentions légales`);
    }
  }
  return problems;
}
