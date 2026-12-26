import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSULTING_PILLARS, OFFERS } from "./offers.ts";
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
