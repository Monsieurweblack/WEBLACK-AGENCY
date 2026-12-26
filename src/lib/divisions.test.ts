import test from "node:test";
import assert from "node:assert/strict";
import { DIVISION_COPY, DIVISION_ORDER } from "./divisions.ts";
import { isServiceOf } from "../../functions/lib/inquiryOptions.ts";

for (const lang of ["fr", "en"] as const) {
  test(`${lang} : cinq offres au plus par division, toutes acceptées par le brief`, () => {
    for (const division of DIVISION_ORDER) {
      const { offers } = DIVISION_COPY[lang][division];
      assert.ok(offers.length > 0 && offers.length <= 5, `${division} : ${offers.length} offres`);
      for (const offer of offers) assert.ok(isServiceOf(division, offer.service), `${division}.${offer.service}`);
    }
  });

  test(`${lang} : aucun nom d'offre ne se répète d'une division à l'autre`, () => {
    const names = DIVISION_ORDER.flatMap((division) => DIVISION_COPY[lang][division].offers.map((offer) => offer.name.toLowerCase()));
    assert.equal(new Set(names).size, names.length);
    // « Stratégie » et « Communication » : une seule division, Consulting.
    const creative = DIVISION_COPY[lang].creative.offers.map((offer) => offer.name).join(" ");
    assert.doesNotMatch(creative, /strat[ée]g|communicat/i);
  });
}

test("les deux langues proposent les mêmes offres, dans le même ordre", () => {
  for (const division of DIVISION_ORDER) {
    assert.deepEqual(
      DIVISION_COPY.fr[division].offers.map((offer) => offer.service),
      DIVISION_COPY.en[division].offers.map((offer) => offer.service),
    );
  }
});
