/** Inscription confirmée, désinscription, limites : aucune adresse réelle, aucun envoi réel (fetch simulé). */
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { onRequestGet as probe, onRequestPost as subscribe } from "../api/newsletter.ts";
import { onRequestGet as confirmPage, onRequestPost as confirm } from "../api/newsletter/confirm.ts";
import { onRequestPost as off } from "../api/newsletter/unsubscribe.ts";
import { FakeKV } from "./testDoubles.ts";

interface Call { method: string; path: string; body: Record<string, unknown> }
const calls: Call[] = [];
let status = 200;
globalThis.fetch = (async (input: string, init: RequestInit) => {
  calls.push({ method: init.method!, path: new URL(input).pathname, body: init.body ? JSON.parse(String(init.body)) : {} });
  return new Response(JSON.stringify({ id: "contact-0001" }), { status });
}) as typeof fetch;
beforeEach(() => { calls.length = 0; status = 200; });

let ip = 0;
const makeEnv = (extra = {}) => ({ PHOTOS: new FakeKV(), NEWSLETTER_API_KEY: "test", NEWSLETTER_AUDIENCE_ID: "liste", RESEND_FROM: "WEBLACK TALENTS <talents@weblack.test>", APP_ENV: "preview", ...extra });
const run = (handler: unknown, env: unknown, path: string, init?: RequestInit, from = `10.9.0.${++ip}`) =>
  (handler as (c: unknown) => Promise<Response>)({ env, request: new Request(`https://weblack.test${path}`, { ...init, headers: { "CF-Connecting-IP": from, ...(init?.headers as object) } }) });
const post = (env: unknown, body: unknown, from?: string) => run(subscribe, env, "/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, from);
const mails = () => calls.filter((call) => call.path === "/emails");
const link = (index: number) => String(mails()[index]!.body.text).match(/https:\/\/\S+/)![0];
const press = (handler: unknown, env: unknown, url: string) => {
  const u = new URL(url);
  return run(handler, env, u.pathname, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: `t=${u.searchParams.get("t")}` });
};

test("l'adresse n'entre dans la liste qu'après confirmation, et en sort en un lien", async () => {
  const env = makeEnv();
  assert.deepEqual(await (await post(env, { email: " Awa@Example.com ", lang: "en" })).json(), { ok: true });
  assert.equal(calls.filter((call) => call.path.includes("/contacts")).length, 0);
  assert.equal(mails()[0]!.body.from, "WEBLACK <talents@weblack.test>");
  assert.doesNotMatch(link(0), /awa|example/i);

  // Ouvrir le lien n'inscrit personne : seul le bouton agit.
  const page = await run(confirmPage, env, new URL(link(0)).pathname + new URL(link(0)).search);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /<html lang="en">[\s\S]*Confirm/);
  assert.equal(calls.length, 1);

  assert.equal((await press(confirm, env, link(0))).status, 200);
  assert.deepEqual(calls[1], { method: "POST", path: "/audiences/liste/contacts", body: { email: "awa@example.com", unsubscribed: false } });
  assert.equal((await press(confirm, env, link(0))).status, 410);
  assert.equal(JSON.stringify([...env.PHOTOS.store.entries()].filter(([key]) => key.startsWith("newsletter:"))).includes("awa"), false);

  assert.equal((await press(off, env, link(1))).status, 200);
  assert.equal(calls.at(-1)!.method, "DELETE");
  assert.equal((await press(off, env, link(1))).status, 410);
});

test("une adresse en attente expire en 48 heures", async () => {
  const env = makeEnv();
  await post(env, { email: "a@example.com" });
  assert.equal([...env.PHOTOS.store.entries()].find(([key]) => key.startsWith("newsletter:pending:"))![1].ttl, 48 * 3600);
});

test("limites : cinq demandes par visiteur, trois liens par adresse, sans rien révéler", async () => {
  const env = makeEnv();
  const codes = [];
  for (let i = 0; i < 6; i++) codes.push((await post(env, { email: `p${i}@example.com` }, "10.8.0.1")).status);
  assert.deepEqual(codes, [200, 200, 200, 200, 200, 429]);
  calls.length = 0;
  for (let i = 0; i < 5; i++) assert.equal((await post(env, { email: "cible@example.com" })).status, 200);
  assert.equal(mails().length, 3);
});

test("leurre, adresse fausse, corps trop long, service éteint ou en panne : réponses exactes", async () => {
  const env = makeEnv();
  assert.equal((await post(env, { email: "a@example.com", company: "robot" })).status, 200);
  assert.equal((await post(env, { email: "a@b" })).status, 400);
  assert.equal((await post(env, { email: "a@example.com", x: "x".repeat(5000) })).status, 413);
  assert.equal(calls.length, 0);
  const sansListe = makeEnv({ NEWSLETTER_AUDIENCE_ID: undefined });
  assert.equal((await post(sansListe, { email: "a@example.com" })).status, 503);
  assert.deepEqual(await (await run(probe, sansListe, "/api/newsletter")).json(), { configured: false });
  status = 500;
  assert.equal((await post(env, { email: "a@example.com" })).status, 502);
});

test("une adresse de préversion ne peut pas écrire dans la liste de production", async () => {
  assert.equal((await post(makeEnv({ APP_ENV: "production" }), { email: "a@example.com" })).status, 503);
});

test("sans JavaScript, le formulaire reçoit une page", async () => {
  const response = await run(subscribe, makeEnv(), "/api/newsletter", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "email=a%40example.com&lang=fr&company=" });
  assert.match(response.headers.get("Content-Type")!, /text\/html/);
  assert.match(await response.text(), /Vérifiez votre messagerie/);
});
