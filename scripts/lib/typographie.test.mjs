import assert from "node:assert/strict";
import { test } from "node:test";
import { typographieHtml } from "./typographie.mjs";

test("français : insécables et apostrophes dans le texte, le titre et les attributs lus", () => {
  assert.equal(typographieHtml(`<title>L'art : où ?</title><p>« Oui »&nbsp;; l&#39;été !</p>`, true), "<title>L’art\u00a0: où\u00a0?</title><p>«\u00a0Oui\u00a0»&nbsp;; l’été\u00a0!</p>");
  assert.equal(typographieHtml(`<img src="/l'a.jpg" alt="L'été : Paris">`, true), `<img src="/l'a.jpg" alt="L’été\u00a0: Paris">`);
  assert.equal(typographieHtml(`<meta name="description" content="L'été : Paris">`, true), `<meta name="description" content="L’été\u00a0: Paris">`);
});

test("jamais un script, un style, une politique de sécurité ni un champ", () => {
  for (const html of [`<script>const a = b ? 'l' : "d'or";</script>`, `<style>a : b{}</style>`, `<meta http-equiv="Content-Security-Policy" content="script-src 'self' ; x">`, `<input value="l'or : a">`, `<textarea>l'or : a</textarea>`])
    assert.equal(typographieHtml(html, true), html);
});

test("anglais : apostrophes seulement", () => {
  assert.equal(typographieHtml("<p>WEBLACK's work : yes</p>", false), "<p>WEBLACK’s work : yes</p>");
});
