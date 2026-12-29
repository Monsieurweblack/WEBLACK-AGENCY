import { test } from "node:test";
import assert from "node:assert/strict";
import { insecable, startPath } from "./offers.ts";
import { ORG_COPY } from "./organisations.ts";
import { SERVICES_BY_DIVISION } from "../../functions/lib/inquiryOptions.ts";

test("chaque intention a sa route, et le lien porte son contexte", () => {
  assert.equal(startPath("fr", "talent"), "/candidater/");
  assert.equal(startPath("fr", "project"), "/commencer/projet/");
  assert.equal(startPath("en", "opportunity"), "/en/start/opportunity/");
  assert.equal(startPath("fr", "organisation", { need: "casting", from: "talent" }), "/commencer/organisation/?need=casting&from=talent");
});

test("les services portés par les offres sont acceptés par le serveur", () => {
  const known = new Set<string>(Object.values(SERVICES_BY_DIVISION).flat());
  for (const service of JSON.stringify(ORG_COPY).matchAll(/"service":"([^"]+)"/g)) assert.ok(known.has(service[1]!), service[1]);
});

test("la ponctuation double et « afro-descendante » ne se coupent pas en fin de ligne", () => {
  assert.equal(insecable("Un regard : afro-descendant ?"), "Un regard\u00a0: afro-descendant\u00a0?");
});
