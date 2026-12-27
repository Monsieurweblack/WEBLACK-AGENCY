import test from "node:test";
import assert from "node:assert/strict";
import { extrait, firstSentence, readingMinutes } from "./journal-format.ts";

test("temps de lecture : une minute au moins, 200 mots par minute", () => {
  assert.equal(readingMinutes("<p>Un mot</p>"), 1);
  assert.equal(readingMinutes(`<p>${"mot ".repeat(600)}</p>`), 3);
});

test("chapô d'une phrase, sans couper une phrase trop courte", () => {
  assert.equal(firstSentence("Une première phrase assez longue pour tenir seule. Une seconde."), "Une première phrase assez longue pour tenir seule.");
  assert.equal(firstSentence("Court."), "Court.");
});

test("description : jamais plus de 160 signes, jamais un mot coupé", () => {
  assert.equal(extrait("Courte."), "Courte.");
  const long = extrait("mot ".repeat(100));
  assert.ok(long.length <= 160);
  assert.match(long, /mot…$/);
  const phrase = "Une phrase complète qui dépasse largement les quatre-vingt-dix signes demandés pour être gardée entière ici.";
  assert.equal(extrait(`${phrase} ${"suite ".repeat(40)}`), phrase);
});
