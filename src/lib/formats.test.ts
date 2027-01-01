import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { OFFERS, OFFER_KEYS, OFFER_ROUTES, OFFER_SERVICES } from "./formats.ts";
import { DOCUMENTS, DOCUMENT_KEYS, DOSSIER } from "./dossier.ts";
import { PENDING } from "./contact.ts";
import { establishedRows, proofMatrix } from "./projects.ts";
import { SERVICE_ROUTES } from "./services.ts";
import { BRIEF_OPTIONS } from "./start-options.ts";
import { contactPath } from "./offers.ts";
import { localizedPath } from "../i18n/paths.ts";
import { fingerprint } from "../../scripts/documents/content.mjs";

test("les cinq offres sont complètes et parallèles en français et en anglais", () => {
  for (const lang of ["fr", "en"] as const) {
    assert.deepEqual(OFFERS[lang].map((offer) => offer.key), [...OFFER_KEYS]);
    for (const offer of OFFERS[lang]) {
      for (const [key, value] of Object.entries(offer)) assert.ok(value.length > 0, `${lang} ${offer.key} ${key}`);
      assert.ok(offer.seoDescription.length <= 165, `${lang} ${offer.key} ${offer.seoDescription.length}`);
      const other = OFFERS[lang === "fr" ? "en" : "fr"].find((item) => item.key === offer.key)!;
      for (const key of ["scope", "steps", "deliverables", "indicators", "prerequisites"] as const) assert.equal(offer[key].length, other[key].length, `${offer.key} ${key}`);
      assert.equal(BRIEF_OPTIONS[lang].offer[offer.key], offer.name);
    }
  }
});

test("une offre n'annonce ni durée, ni effectif, ni budget tant qu'ils ne sont pas validés", () => {
  assert.deepEqual(PENDING.offers, {});
  for (const lang of ["fr", "en"] as const) assert.doesNotMatch(JSON.stringify(OFFERS[lang]), /\d|€/);
});

test("chaque offre a sa page, son expertise et son lien de contact", () => {
  for (const key of OFFER_KEYS) {
    assert.ok(OFFER_SERVICES[key].every((route) => (SERVICE_ROUTES as readonly string[]).includes(route)));
    for (const lang of ["fr", "en"] as const) assert.ok(fs.existsSync(`src/pages${localizedPath(lang, OFFER_ROUTES[key]).replace(/\/$/, "")}.astro`), key);
  }
  assert.ok(SERVICE_ROUTES.every((route) => OFFER_KEYS.some((key) => OFFER_SERVICES[key].includes(route))));
  assert.equal(contactPath("fr", { category: "commission", offer: "pilot", from: "offers" }), "/contact/?category=commission&offer=pilot&from=offers");
});

test("la matrice de preuve ne publie que les lignes établies pour les deux missions", () => {
  for (const lang of ["fr", "en"] as const) assert.deepEqual(establishedRows(proofMatrix(lang)), ["nature", "frame", "role", "deliverables"]);
});

test("les documents à télécharger sont à jour avec les textes du site (sinon : npm run documents)", () => {
  const manifest = JSON.parse(fs.readFileSync("scripts/documents/manifest.json", "utf8"));
  for (const lang of ["fr", "en"] as const)
    for (const key of DOCUMENT_KEYS) {
      const item = DOCUMENTS[lang].find((document) => document.key === key)!;
      assert.ok(fs.existsSync(`public${item.file}`), item.file);
      assert.equal(manifest[item.file], fingerprint(lang, key), item.file);
    }
  assert.doesNotMatch(JSON.stringify([DOSSIER, DOCUMENTS]), /\[[^"\]{]*(à fournir|à confirmer|TBC)/i);
});
