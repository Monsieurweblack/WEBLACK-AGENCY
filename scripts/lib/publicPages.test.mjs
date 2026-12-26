/**
 * Le contrôle post-build des pages publiques détecte bien ce qu'il doit
 * détecter — testé sur des sites miniatures générés dans un dossier temporaire.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkPage, checkPublicPages, REQUIRED_PAGES, SITE } from "./publicPages.mjs";

const filler = (n) => "Texte descriptif réel de la page. ".repeat(Math.ceil(n / 33));

function pageHtml(page, { extra = "", canonical = `${SITE}${page.path}`, noindex = false } = {}) {
  const privacy = page.privacyLink ? `<a href="${page.privacyLink}">Politique</a>` : "";
  const links = (page.links ?? []).map((l) => `<a href="${l}">lien</a>`).join("") + (page.ids ?? []).map((i) => `<h2 id="${i}">x</h2>`).join("");
  const required = [...(page.mentions ?? []), page.limitedUse ? "including the Limited Use requirements" : ""].join(" ");
  return `<!doctype html><html lang="${page.lang}"><head><link rel="canonical" href="${canonical}">${noindex ? '<meta name="robots" content="noindex">' : ""}</head><body><h1>Titre</h1><p>${filler(page.minText)} ${required}</p>${privacy}${links}${extra}</body></html>`;
}

function buildSite(mutate = () => undefined) {
  const dist = mkdtempSync(join(tmpdir(), "weblack-dist-"));
  for (const page of REQUIRED_PAGES) {
    const dir = join(dist, ...page.path.split("/").filter(Boolean));
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), mutate(page) ?? pageHtml(page));
  }
  return dist;
}

test("un site conforme passe le contrôle", () => {
  assert.deepEqual(checkPublicPages(buildSite()), []);
});

test("page publique absente, noindex, mauvais canonical ou contenu trop court : signalés", () => {
  const plateforme = REQUIRED_PAGES.find((p) => p.path === "/candidater/protection-des-donnees/");
  assert.ok(checkPage(pageHtml(plateforme, { noindex: true }), plateforme).some((p) => p.includes("noindex")));
  assert.ok(checkPage(pageHtml(plateforme, { canonical: "https://www.weblack.fr/candidater/protection-des-donnees/" }), plateforme).some((p) => p.includes("canonical")));
  assert.ok(checkPage(`<html lang="fr"><h1>x</h1></html>`, plateforme).some((p) => p.includes("contenu trop court")));
  const missing = checkPublicPages(buildSite((page) => (page.path === "/en/privacy-policy/" ? "" : undefined)));
  assert.ok(missing.some((p) => p.startsWith("/en/privacy-policy/")));
});

test("page derrière une connexion (champ mot de passe ou redirection) : signalée", () => {
  const home = REQUIRED_PAGES[0];
  assert.ok(checkPage(pageHtml(home, { extra: '<input type="password">' }), home).some((p) => p.includes("mot de passe")));
  assert.ok(checkPage(pageHtml(home, { extra: '<meta http-equiv="refresh" content="0;url=/admin/candidatures/">' }), home).some((p) => p.includes("connexion")));
});

test("lien vers la politique de confidentialité et déclaration Limited Use exigés", () => {
  const plateforme = REQUIRED_PAGES.find((p) => p.path === "/candidater/protection-des-donnees/");
  const html = pageHtml(plateforme).replace(`href="${plateforme.privacyLink}"`, 'href="/ailleurs"').replace("Limited Use", "usage");
  const problems = checkPage(html, plateforme);
  assert.ok(problems.some((p) => p.includes("aucun lien vers /politique-de-confidentialite")));
  assert.ok(problems.some((p) => p.includes("Limited Use")));
});

test("secret publié ou raison sociale hors mentions légales : bloquant", () => {
  const dist = buildSite();
  mkdirSync(join(dist, "_astro"), { recursive: true });
  writeFileSync(join(dist, "_astro", "app.js"), 'const s = "GOCSPX-abcdefghijklmnopqrstuv";');
  writeFileSync(join(dist, "fuite.json"), '{"t":"1//0gAbCdEfGhIjKlMnOpQrStUvWxYz"}');
  mkdirSync(join(dist, "journal"), { recursive: true });
  writeFileSync(join(dist, "journal", "index.html"), "<html><body>WEBLACK AFRICA</body></html>");
  mkdirSync(join(dist, "deo-gratias-kpodo"), { recursive: true });
  writeFileSync(join(dist, "deo-gratias-kpodo", "index.html"), "<html><body>Fondateur de WEBLACK AFRICA</body></html>");
  mkdirSync(join(dist, "contact"), { recursive: true });
  writeFileSync(join(dist, "contact", "index.html"), '<a href="mailto:weblackmedias@gmail.com">x</a>');
  mkdirSync(join(dist, ".well-known"), { recursive: true });
  writeFileSync(join(dist, ".well-known", "security.txt"), "Contact: mailto:weblackmedias@gmail.com");
  const problems = checkPublicPages(dist);
  assert.ok(problems.some((p) => p.includes("/deo-gratias-kpodo/") && p.includes("WEBLACK AFRICA")), "la page fondateur n'est plus une exception");
  assert.ok(problems.some((p) => p.includes("/contact/index.html") && p.includes("weblackmedias")));
  assert.ok(!problems.some((p) => p.includes("security.txt")), "security.txt : fonction distincte, non concerné");
  assert.ok(problems.some((p) => p.includes("/_astro/app.js") && p.includes("OAuth")));
  assert.ok(problems.some((p) => p.includes("/fuite.json") && p.includes("renouvellement")));
  assert.ok(problems.some((p) => p.includes("/journal/index.html") && p.includes("WEBLACK AFRICA")));
});

test("accueil sans lien vers la page de l'application WEBLACK TALENTS : signalé", () => {
  const home = REQUIRED_PAGES[0];
  const html = pageHtml(home).replace('href="/candidater/protection-des-donnees"', 'href="/ailleurs"');
  assert.ok(checkPage(html, home).some((p) => p.includes("/candidater/protection-des-donnees")));
});

test("accueil sans présentation de WEBLACK TALENTS, ou politique sans section Google ancrée : signalés", () => {
  const home = REQUIRED_PAGES[0];
  assert.ok(checkPage(pageHtml(home).replace(/WEBLACK TALENTS/g, "WEBLACK"), home).some((p) => p.includes("WEBLACK TALENTS")));
  assert.ok(checkPage(pageHtml(home).replace('href="/candidater"', 'href="/x"'), home).some((p) => p.includes("/candidater")));
  const policy = REQUIRED_PAGES.find((p) => p.path === "/en/privacy-policy/");
  assert.ok(checkPage(pageHtml(policy).replace('id="google-user-data"', 'id="x"'), policy).some((p) => p.includes("#google-user-data")));
});

test("données structurées : organisateur sans url, Event incomplet ou JSON-LD invalide → bloquant", async () => {
  const { checkStructuredData } = await import("./publicPages.mjs");
  const block = (data) => `<script type="application/ld+json">${typeof data === "string" ? data : JSON.stringify(data)}</script>`;
  const event = { "@context": "https://schema.org", "@type": "Event", name: "Expo", startDate: "2026-11-01", location: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: "Paris" } } };
  assert.deepEqual(checkStructuredData(block(event)), { events: 1, organizers: 0, problems: [] });
  assert.deepEqual(checkStructuredData(block({ ...event, organizer: { "@type": "Organization", name: "MoMu", url: "https://www.momu.be/" } })).problems, []);
  assert.ok(checkStructuredData(block({ ...event, organizer: { "@type": "Organization", name: "MoMu" } })).problems.some((p) => p.includes("sans url")));
  assert.ok(checkStructuredData(block({ ...event, organizer: { "@type": "Organization", name: "X", url: "/relative" } })).problems.some((p) => p.includes("sans url")));
  assert.ok(checkStructuredData(block({ "@graph": [{ ...event, startDate: undefined }] })).problems.some((p) => p.includes("startDate")));
  assert.ok(checkStructuredData(block("{invalide")).problems.includes("bloc JSON-LD invalide"));
});
