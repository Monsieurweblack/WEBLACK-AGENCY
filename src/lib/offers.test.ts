import { test } from "node:test";
import assert from "node:assert/strict";
import { briefPath, insecable } from "./offers.ts";

test("le lien du brief porte division, offre, profil et référence", () => {
  assert.equal(briefPath("fr"), "/brief/");
  assert.equal(briefPath("en", { division: "creative", service: "campaign", from: "creative" }), "/en/brief/?division=creative&service=campaign&from=creative");
  assert.equal(briefPath("fr", { profile: "brand", ref: "WBL-DRESS-001", from: "showroom" }), "/brief/?profile=brand&ref=WBL-DRESS-001&from=showroom");
});

test("la ponctuation double et « afro-descendante » ne se coupent pas en fin de ligne", () => {
  assert.equal(insecable("Un regard : afro-descendant ?"), "Un regard\u00a0: afro\u2060-\u2060descendant\u00a0?");
});
