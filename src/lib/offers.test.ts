import { test } from "node:test";
import assert from "node:assert/strict";
import { contactPath, insecable } from "./offers.ts";
import { CYCLE, NEXT_STEPS, PERSPECTIVE, PROGRAMME, RESULT_LEVELS } from "./programme.ts";
import { SERVICES, SERVICE_PHOTOS, SERVICE_ROUTES } from "./services.ts";
import { BRIEF_OPTIONS, DETAIL_LABELS, INTENT_LABELS } from "./start-options.ts";
import { CONTACT_CATEGORIES, DETAIL_FIELDS } from "../../functions/lib/inquiryOptions.ts";

test("le lien de contact porte sa catégorie et son contexte", () => {
  assert.equal(contactPath("fr"), "/contact/");
  assert.equal(contactPath("fr", { category: "partnership", from: "home" }), "/contact/?category=partnership&from=home");
  assert.equal(contactPath("en", { category: "general", ref: "WBK-001" }), "/en/contact/?category=general&ref=WBK-001");
});

test("chaque catégorie et chaque champ de contact a ses libellés dans les deux langues", () => {
  for (const lang of ["fr", "en"] as const)
    for (const category of CONTACT_CATEGORIES) {
      assert.ok(INTENT_LABELS[lang][category]);
      for (const field of DETAIL_FIELDS[category]) {
        assert.ok(DETAIL_LABELS[lang][field.name], `${lang} ${field.name}`);
        if ("options" in field) for (const option of field.options) assert.ok((BRIEF_OPTIONS[lang] as Record<string, Record<string, string>>)[field.name]![option], option);
      }
    }
});

test("les quatre expertises sont complètes et parallèles en français et en anglais", () => {
  assert.equal(SERVICE_PHOTOS.length, 4);
  for (const lang of ["fr", "en"] as const) {
    assert.deepEqual(SERVICES[lang].map((service) => service.route), [...SERVICE_ROUTES]);
    for (const service of SERVICES[lang]) {
      for (const [key, value] of Object.entries(service)) assert.ok(value.length > 0, `${lang} ${service.route} ${key}`);
      assert.ok(service.seoDescription.length <= 165, service.route);
    }
  }
});

test("le programme se présente comme une proposition, jamais comme un programme réalisé", () => {
  assert.match(PROGRAMME.fr.status, /proposé/);
  assert.match(PROGRAMME.fr.statusText, /n’a pas encore été réalisé/);
  assert.match(PROGRAMME.en.status, /Proposed/);
  assert.match(PROGRAMME.en.statusText, /has not yet been delivered/);
  assert.equal(PROGRAMME.fr.name, "Programme WEBLACK pour les entreprises créatives");
  assert.equal(PROGRAMME.en.name, "WEBLACK Creative Enterprise Programme");
  for (const list of [CYCLE, RESULT_LEVELS, PERSPECTIVE, NEXT_STEPS]) assert.equal(list.fr.length, list.en.length);
  for (const key of ["facts", "objectives", "beneficiaries", "selection", "phases", "delivery", "outputs", "monitoring", "partnership", "readiness"] as const) assert.equal(PROGRAMME.fr[key].length, PROGRAMME.en[key].length, key);
});

test("la ponctuation double et « afro-descendante » ne se coupent pas en fin de ligne", () => {
  assert.equal(insecable("Un regard : afro-descendant ?"), "Un regard\u00a0: afro-descendant\u00a0?");
});
