/**
 * Formulaire de contact, anciens parcours encore acceptés et candidature de talent, de l'envoi à
 * l'administration, contre une base SQLite en mémoire portant les migrations
 * du dépôt. Aucun appel réel : Sanity et Resend sont simulés.
 */
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { onRequestPost as submitInquiry } from "../api/business-inquiry.ts";
import { onRequestPost as submitTalent } from "../api/talent-application/submit.ts";
import { onRequestGet as list } from "../api/admin/inquiries.ts";
import { createSessionCookie } from "./adminSession.ts";
import { TEST_PHOTO_IDS, validPayload } from "./testFixtures.ts";
import { FakeKV, network, seedPhotos, SqliteD1 } from "./testDoubles.ts";

const SECRET = "test-session-secret-0123456789abcdef";
let ip = 0;
const makeEnv = () => ({
  DB: new SqliteD1(),
  PHOTOS: new FakeKV(),
  SANITY_PROJECT_ID: "test",
  SANITY_DATASET: "test",
  NEWSLETTER_API_KEY: "test-key",
  RESEND_FROM: "WEBLACK <talents@weblack.test>",
  BUSINESS_INQUIRY_NOTIFY_EMAIL: "equipe@example.com",
  ADMIN_SESSION_SECRET: SECRET,
  APP_ENV: "preview",
});
type Env = ReturnType<typeof makeEnv>;

async function send(handler: unknown, env: Env, path: string, body: unknown) {
  ip += 1;
  const request = new Request(`https://weblack.test${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": `10.42.0.${ip}` },
    body: JSON.stringify(body),
  });
  const response = await (handler as (ctx: unknown) => Promise<Response>)({ request, env, params: {} });
  return { status: response.status, body: (await response.json()) as Record<string, unknown> };
}
const inquire = (env: Env, body: unknown) => send(submitInquiry, env, "/api/business-inquiry", body);
const apply = (env: Env, body: unknown) => send(submitTalent, env, "/api/talent-application/submit", body);
const fieldsOf = (body: Record<string, unknown>) => (body.errors as { field: string; reason: string }[]).map((e) => `${e.field}:${e.reason}`).sort();

const person = {
  lang: "fr",
  fullName: "Test Exemple",
  email: "test@example.org",
  country: "FR",
  description: "Une description de test assez longue pour être acceptée par le serveur.",
  website: "",
};
const project = { ...person, intent: "project", details: { projectKind: "exhibition", disciplines: ["artist", "photographer"], stage: "preparation", seeking: ["collaborators", "venue"], city: "Lyon", links: ["example.org/projet"] } };
const opportunity = { ...person, intent: "opportunity", details: { opportunityKind: "residency", disciplines: ["designer"], city: "Lisbonne", deadline: "2999-01-31", conditions: "Atelier et logement fournis." } };
const organisation = { ...person, intent: "organisation", organisation: "Maison Exemple", details: { need: "casting" } };
const partnership = { ...person, intent: "partnership", organisation: "Fondation Exemple", details: { sectors: ["fashion", "craft"], region: "Afrique de l’Ouest" } };
const commission = { ...partnership, intent: "commission" };
const cooperation = { ...partnership, intent: "cooperation" };
const expert = { ...person, intent: "expert", details: { expertise: "Évaluation de programmes", links: ["example.org/cv"] } };
const general = { ...person, intent: "general", details: {} };

beforeEach(() => network.reset());

for (const [name, body, division] of [
  ["projet", project, "unsure"],
  ["opportunité", opportunity, "unsure"],
  ["organisation", organisation, "talent"],
  ["partenariat", partnership, "unsure"],
  ["commande de programme", commission, "unsure"],
  ["coopération", cooperation, "unsure"],
  ["expert", expert, "unsure"],
  ["demande générale", general, "unsure"],
] as const) {
  test(`parcours ${name} — référence, réponses structurées, notification interne et accusé de réception`, async () => {
    const env = makeEnv();
    const { status, body: reply } = await inquire(env, body);
    assert.equal(status, 200);
    assert.match(String(reply.reference), /^WBL-[0-9A-F]{8}$/);
    const [row] = env.DB.rows<Record<string, string>>(`SELECT * FROM business_inquiries`);
    assert.equal(row!.intent, body.intent);
    assert.equal(row!.division, division);
    const details = JSON.parse(row!.details!) as Record<string, unknown>;
    for (const key of Object.keys(body.details)) assert.ok(key in details, key);
    assert.deepEqual(network.sent.map((m) => m.to), ["equipe@example.com", "test@example.org"]);
    assert.ok(network.sent.every((m) => JSON.stringify(m).includes(String(reply.reference))), "la référence est dans les deux messages");
  });
}

test("parcours talent — référence, réponses de mise en relation et accords enregistrés séparément", async () => {
  const env = makeEnv();
  await seedPhotos(env.PHOTOS, Object.values(TEST_PHOTO_IDS));
  const { status, body } = await apply(
    env,
    validPayload({ ambition: "Monter une collection capsule.", seeking: ["mentor", "market"], offering: ["skills"], offeringDetails: "Patronage", availability: "Dès mars", consentIntroduction: true }),
  );
  assert.equal(status, 200);
  assert.match(String(body.reference), /^[0-9A-F]{8}$/);
  const [row] = env.DB.rows<Record<string, string | null>>(`SELECT * FROM applications`);
  assert.equal(row!.ambition, "Monter une collection capsule.");
  assert.equal(row!.seeking, '["mentor","market"]');
  assert.equal(row!.offering, '["skills"]');
  assert.equal(row!.availability, "Dès mars");
  assert.ok(row!.consent_introduction, "accord de mise en relation daté");
  assert.equal(row!.consent_publication, null, "l'accord de publication n'est jamais déduit d'un autre");
  assert.ok(network.sent.length >= 1, "confirmation au talent");
});

test("parcours talent — hors mannequinat : portfolio ou image à la place des trois photos", async () => {
  const env = makeEnv();
  const none = { portrait: [], profile: [], full_length: [], extra: [] };
  const empty = await apply(env, validPayload({ category: "photographer", photoIds: none, portfolioLinks: [] }));
  assert.equal(empty.status, 422);
  assert.deepEqual(fieldsOf(empty.body), ["photo.extra:required"]);

  const link = await apply(env, validPayload({ category: "photographer", photoIds: none, portfolioLinks: ["https://portfolio.example/awa"] }));
  assert.equal(link.status, 200, "un lien suffit, sans aucune photo");

  await seedPhotos(env.PHOTOS, [TEST_PHOTO_IDS.portrait]);
  const image = await apply(env, validPayload({ category: "designer", photoIds: { ...none, extra: [TEST_PHOTO_IDS.portrait] }, portfolioLinks: [] }));
  assert.equal(image.status, 200, "une image suffit, sans lien");

  const model = await apply(env, validPayload({ category: "runway", photoIds: none, portfolioLinks: ["https://portfolio.example/awa"] }));
  assert.deepEqual(fieldsOf(model.body), ["photo.full_length:required", "photo.portrait:required", "photo.profile:required"]);
});

test("parcours — champs requis, valeurs inconnues et liens dangereux refusés, rien n'est écrit", async () => {
  const env = makeEnv();
  const missing = await inquire(env, { ...project, details: {} });
  assert.deepEqual(fieldsOf(missing.body), ["city:required", "disciplines:required", "projectKind:required", "seeking:required", "stage:required"]);
  const forged = await inquire(env, { ...project, details: { ...project.details, seeking: ["argent"], links: ["javascript:alert(1)"] } });
  assert.deepEqual(fieldsOf(forged.body), ["links:invalid", "seeking:invalid"]);
  const past = await inquire(env, { ...opportunity, details: { ...opportunity.details, deadline: "2020-01-01" } });
  assert.deepEqual(fieldsOf(past.body), ["deadline:invalid"]);
  const nameless = await inquire(env, { ...organisation, organisation: "" });
  assert.deepEqual(fieldsOf(nameless.body), ["organisation:required"]);
  assert.equal(env.DB.rows(`SELECT id FROM business_inquiries`).length, 0);
});

test("contact — organisation requise pour une institution, expertise requise pour un expert, options fermées", async () => {
  const env = makeEnv();
  for (const body of [partnership, commission, cooperation]) assert.deepEqual(fieldsOf((await inquire(env, { ...body, organisation: "" })).body), ["organisation:required"]);
  assert.deepEqual(fieldsOf((await inquire(env, { ...expert, details: {} })).body), ["expertise:required"]);
  assert.deepEqual(fieldsOf((await inquire(env, { ...partnership, details: { sectors: ["luxe"] } })).body), ["sectors:invalid"]);
  assert.equal(env.DB.rows(`SELECT id FROM business_inquiries`).length, 0);
});

test("base sans la migration 0012 — rien n'est perdu, l'administration reste lisible", async () => {
  const env = makeEnv();
  for (const [table, columns] of [
    ["business_inquiries", ["intent", "details", "confirm_status"]],
    ["applications", ["ambition", "seeking", "offering", "offering_details", "consent_publication", "consent_introduction"]],
  ] as const) {
    if (table === "business_inquiries") env.DB.db.exec(`DROP INDEX idx_business_inquiries_intent`);
    for (const column of columns) env.DB.db.exec(`ALTER TABLE ${table} DROP COLUMN ${column}`);
  }
  assert.equal((await inquire(env, project)).status, 200);
  assert.match(env.DB.rows<{ description: string }>(`SELECT description FROM business_inquiries`)[0]!.description, /Lyon/);
  const talent = await apply(env, validPayload({ category: "artist", photoIds: { extra: [] }, portfolioLinks: ["https://portfolio.example/awa"], ambition: "Une exposition itinérante." }));
  assert.equal(talent.status, 200);
  assert.match(env.DB.rows<{ motivation: string }>(`SELECT motivation FROM applications`)[0]!.motivation, /Une exposition itinérante/);
  const { inquiries } = await admin(env, "");
  assert.equal(inquiries.length, 1);
});

async function admin(env: Env, query: string) {
  const cookie = (await createSessionCookie(SECRET)).split(";")[0]!;
  const request = new Request(`https://weblack.test/api/admin/inquiries${query}`, { headers: { Cookie: cookie } });
  const response = await (list as unknown as (ctx: unknown) => Promise<Response>)({ request, env, params: {} });
  return (await response.json()) as { reason?: string; inquiries: { intent: string }[]; intents: { intent: string; count: number }[] };
}

test("administration — les intentions sont comptées et filtrables", async () => {
  const env = makeEnv();
  for (const body of [project, opportunity, organisation]) await inquire(env, body);
  const all = await admin(env, "");
  assert.deepEqual(all.intents.map((i) => [i.intent, i.count]).sort(), [["opportunity", 1], ["organisation", 1], ["project", 1]]);
  const filtered = await admin(env, "?intent=opportunity&status=NEW");
  assert.deepEqual(filtered.inquiries.map((i) => i.intent), ["opportunity"]);
  assert.equal((await admin(env, "?intent=vente")).reason, "invalid_intent");
});
