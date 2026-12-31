/** Règles de publication, relecture et redirections du site. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isPublishable, publicEmail, seekingCodes } from "./talents.ts";
import { cityName, polish, polishDocument } from "./text-fixes.ts";
import { closedNow } from "../../functions/lib/opportunities.ts";

const NOW = new Date("2027-01-10T12:00:00Z");

test("profil — rien n'est publié sans statut actif ET accord écrit daté", () => {
  assert.equal(isPublishable({}, NOW), false);
  assert.equal(isPublishable({ status: "active" }, NOW), false);
  assert.equal(isPublishable({ status: "draft", consentDate: "2027-01-01" }, NOW), false);
  assert.equal(isPublishable({ status: "active", consentDate: "2027-02-01" }, NOW), false, "accord daté du futur");
  assert.equal(isPublishable({ status: "active", consentDate: "2027-01-01" }, NOW), true);
});

test("profil — l'adresse e-mail demande son propre accord ; les codes inconnus sont ignorés", () => {
  assert.equal(publicEmail({ contactEmail: "a@example.org" }, NOW), undefined);
  assert.equal(publicEmail({ contactEmail: "a@example.org", contactConsentDate: "2027-01-01" }, NOW), "a@example.org");
  assert.deepEqual(seekingCodes(["mentor", "argent"]), ["mentor"]);
});

test("opportunité — expirée d'elle-même après sa date limite", () => {
  const deadline = "2027-01-10T22:59:59.000Z";
  assert.equal(closedNow("published", deadline, NOW.getTime()), false);
  assert.equal(closedNow("published", deadline, NOW.getTime() + 24 * 3600 * 1000), true);
});

test("relecture — typographie et phrases fautives, adresses intactes", () => {
  assert.equal(polish("L'agence, ZE DEFILE, afro descendante"), "L’agence, ZÉ DÉFILÉ, afro-descendante");
  assert.deepEqual(polishDocument({ slug: "ze-defile", url: "https://example.org/l'a", title: "L'été" }), { slug: "ze-defile", url: "https://example.org/l'a", title: "L’été" });
});

const rules = readFileSync(new URL("../../public/_redirects", import.meta.url), "utf8")
  .split(/\r?\n/)
  .filter((line) => line && !line.startsWith("#"))
  .map((line) => line.trim().split(/\s+/) as [string, string, string]);
const target = (path: string) => rules.find(([from]) => from === path);

test("redirections — chaque ancienne route mène en permanence à la nouvelle", () => {
  for (const [from, to] of [
    ["/talent/", "/talents/?v=2"],
    ["/creatif/", "/expertises/"],
    ["/consulting/", "/expertises/"],
    ["/brief/", "/contact/?category=commission"],
    ["/organisations/", "/expertises/"],
    ["/commencer/", "/contact/"],
    ["/commencer/organisation/", "/contact/?category=partnership"],
    ["/en-ce-moment/", "/opportunites/"],
    ["/en/talent/", "/en/talents/?v=2"],
    ["/en/creative/", "/en/what-we-do/"],
    ["/en/consulting/", "/en/what-we-do/"],
    ["/en/brief/", "/en/contact/?category=commission"],
    ["/en/organisations/", "/en/what-we-do/"],
    ["/en/start/project/", "/en/contact/?category=commission"],
    ["/en/whats-on/", "/en/opportunities/?v=2"],
    ["/talent/:slug/", "/talents/:slug/?v=2"],
  ] as const) {
    assert.deepEqual(target(from)?.slice(1), [to, "301"], from);
    assert.ok(target(from.replace(/\/$/, "")), `${from} sans barre finale`);
  }
});

test("redirections — jamais de chaîne, de boucle ni de doublon", () => {
  const froms = rules.map(([from]) => from);
  assert.equal(new Set(froms).size, froms.length);
  for (const [from, to] of rules) assert.ok(!froms.includes(to.replace(/[?#].*$/, "")), `${from} → ${to} rebondit`);
  const firstDynamic = rules.findIndex(([from]) => /[:*]/.test(from));
  assert.ok(rules.length - firstDynamic <= 100, "plafond Cloudflare des règles dynamiques");
});

test("villes — nommées dans la langue de la page", () => {
  assert.equal(cityName("Londres", "en"), "London");
  assert.equal(cityName("London", "fr"), "Londres");
  assert.equal(cityName("Bamako", "en"), "Bamako");
  assert.equal(cityName(undefined as string | undefined, "en"), undefined);
});
