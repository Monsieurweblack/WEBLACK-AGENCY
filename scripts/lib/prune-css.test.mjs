import { test } from "node:test";
import assert from "node:assert/strict";
import { pruneHtml, requiredTokens, splitSelectors } from "./prune-css.mjs";

const page = (css, body) => `<style>${css}</style><body>${body}</body>`;

test("retire une classe absente, garde une classe présente", () => {
  const out = pruneHtml(page(".titre{color:red}.absente{color:blue}", '<p class="titre">'), "");
  assert.match(out, /\.titre\{color:red\}/);
  assert.doesNotMatch(out, /absente/);
});

test("garde une classe seulement posée par un script", () => {
  assert.match(pruneHtml(page(".ouvert{color:red}", "<p>"), 'el.classList.add("ouvert")'), /\.ouvert/);
});

test("décode les classes Tailwind échappées, y compris en entités HTML", () => {
  const css = String.raw`.text-\(--color-paper\)\/55{color:red}.\[\&\>\*\]\:mt-2>*{margin:0}.\32 xl\:p-1{padding:0}`;
  const out = pruneHtml(page(css, '<p class="text-(--color-paper)/55 [&#38;&gt;*]:mt-2 2xl:p-1">'), "");
  assert.equal(out.match(/<style>([\s\S]*)<\/style>/)[1], css);
});

test("réduit une liste de sélecteurs sans toucher aux virgules imbriquées", () => {
  assert.deepEqual(splitSelectors(".a:is(.x,.y),.b"), [".a:is(.x,.y)", ".b"]);
  assert.match(pruneHtml(page(".titre,.absente{color:red}", '<p class="titre">'), ""), /<style>\.titre\{/);
});

test("ne considère jamais une classe entre parenthèses comme exigée", () => {
  assert.deepEqual(requiredTokens(".a:not(.b):is(.c *)"), ["a"]);
});

test("conserve éléments, attributs, keyframes et ordre des couches", () => {
  const css = "@layer theme,base,utilities;@keyframes x{0%{opacity:0}50.5%{opacity:1}}[data-reveal]{opacity:0}body{margin:0}";
  assert.ok(pruneHtml(page(css, "<p>"), "").includes(css));
});

test("retire les portées Astro absentes et les media vidées", () => {
  const css = "@media (width>1px){.z[data-astro-cid-abc]{color:red}}p[data-astro-cid-abc]{color:red}p{color:red}";
  assert.equal(pruneHtml(page(css, '<p class="z">'), ""), page("p{color:red}", '<p class="z">'));
});
