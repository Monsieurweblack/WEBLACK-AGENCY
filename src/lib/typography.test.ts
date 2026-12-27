import test from "node:test";
import assert from "node:assert/strict";
import { ponctuation, ponctuationHtml } from "./typography.ts";
import { corriger, corrigerTexte, lieu } from "./editorial-corrections.ts";

const NB = "\u00a0";

test("français : apostrophe courbe et insécable avant la ponctuation double", () => {
  assert.equal(ponctuation("L'agence : prête ?", "fr"), `L’agence${NB}: prête${NB}?`);
  assert.equal(ponctuation("« Oui »", "fr"), `«${NB}Oui${NB}»`);
});

test("anglais : apostrophe courbe, aucune insécable ajoutée", () => {
  assert.equal(ponctuation("WEBLACK's role: yes?", "en"), "WEBLACK’s role: yes?");
});

test("HTML : le texte et le titre changent, jamais le code ni les adresses", () => {
  const html = `<title>L'agence</title><script>const a = 'l'+'b' ? 1 : 2;</script><style>a::after{content:'d'}</style><a href="https://x.fr/?q=l'eau">Un projet ?</a>`;
  const out = ponctuationHtml(html, "fr");
  assert.match(out, /<title>L’agence<\/title>/);
  assert.ok(out.includes(`const a = 'l'+'b' ? 1 : 2;`));
  assert.ok(out.includes(`content:'d'`));
  assert.ok(out.includes(`href="https://x.fr/?q=l'eau"`));
  assert.ok(out.includes(`Un projet${NB}?`));
});

test("graphies de référence rétablies, adresses et identifiants intacts", () => {
  assert.equal(corrigerTexte("ZE DEFILE, création afro descendante"), "ZÉ DÉFILÉ, création afro-descendante");
  assert.equal(corrigerTexte("dédié à la mode africaine et de ses diasporas"), "dédié à la mode africaine et à ses diasporas");
  const doc = corriger({ title: "ZE DEFILE", slug: { current: "ze-defile" }, url: "https://x.fr/ZE DEFILE.jpg" });
  assert.equal(doc.title, "ZÉ DÉFILÉ");
  assert.equal(doc.slug.current, "ze-defile");
  assert.equal(doc.url, "https://x.fr/ZE DEFILE.jpg");
});

test("villes : dans la langue de la page", () => {
  assert.equal(lieu("Francfort", "en"), "Frankfurt");
  assert.equal(lieu("Frankfurt", "fr"), "Francfort");
  assert.equal(lieu("Paris", "en"), "Paris");
});
