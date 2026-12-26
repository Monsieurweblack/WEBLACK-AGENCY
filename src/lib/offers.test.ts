import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSULTING_PILLARS, CREATIVE_MOVEMENTS, OFFERS, insecable } from "./offers.ts";
import { SERVICES_BY_DIVISION } from "../../functions/lib/inquiryOptions.ts";

test("les trois piliers du Consulting portent chaque prestation une seule fois, en FR comme en EN", () => {
  const attendues = SERVICES_BY_DIVISION.consulting.filter((s) => s !== "other").sort();
  for (const lang of ["fr", "en"] as const) {
    assert.deepEqual(CONSULTING_PILLARS[lang].flatMap((p) => p.services).sort(), attendues);
    const verbes = CONSULTING_PILLARS[lang].map((p) => p.verbe.toLowerCase()).join(", ");
    assert.equal(OFFERS[lang].consulting.valueTitle.toLowerCase(), `${verbes}.`);
    assert.deepEqual(CONSULTING_PILLARS[lang].map((p) => p.apport), OFFERS[lang].consulting.benefits.map((b) => b.body));
  }
});

test("les deux temps du Créatif portent chaque prestation une seule fois, en FR comme en EN", () => {
  const attendues = SERVICES_BY_DIVISION.creative.filter((s) => s !== "other").sort();
  for (const lang of ["fr", "en"] as const) {
    assert.deepEqual(CREATIVE_MOVEMENTS[lang].flatMap((m) => m.services).sort(), attendues);
    assert.deepEqual(CREATIVE_MOVEMENTS[lang].map((m) => m.apport), OFFERS[lang].creative.benefits.slice(0, 2).map((b) => b.body));
  }
});

test("la ponctuation double et « afro-descendante » ne se coupent pas en fin de ligne", () => {
  assert.equal(insecable("Un regard : afro-descendant ?"), "Un regard\u00a0: afro\u2060-\u2060descendant\u00a0?");
});
