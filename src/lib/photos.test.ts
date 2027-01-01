import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { CYCLE_PHOTOS, PHOTOS, PROGRAMME_PHOTO, type Photo } from "./photos.ts";
import { photoCaption } from "./photo-captions.ts";
import { CYCLE } from "./programme.ts";

test("chaque photographie existe, avec une légende et un texte alternatif dans les deux langues", () => {
  for (const photo of Object.values(PHOTOS) as Photo[]) {
    assert.ok(existsSync(`public${photo.src}`), photo.src);
    for (const lang of ["fr", "en"] as const) {
      assert.ok(photo.alt[lang].length > 10, `${photo.src} alt ${lang}`);
      assert.match(photoCaption(photo.src, lang) ?? "", /Bamako|Paris/, `${photo.src} légende ${lang}`);
    }
  }
});

test("une photographie distincte par étape de la méthode", () => {
  assert.equal(CYCLE_PHOTOS.length, CYCLE.fr.length);
  assert.equal(new Set(CYCLE_PHOTOS.map((photo) => photo.src)).size, CYCLE_PHOTOS.length);
  assert.ok(!CYCLE_PHOTOS.includes(PROGRAMME_PHOTO), "la carte du programme ne répète pas une étape");
});
