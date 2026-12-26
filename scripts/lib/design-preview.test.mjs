import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { designPreviewEnabled } from "./design-preview.mjs";

test("aperçu absent de la production et d'un build ordinaire", () => {
  assert.equal(designPreviewEnabled({}), false);
  assert.equal(designPreviewEnabled({ CF_PAGES_BRANCH: "main" }), false);
  assert.equal(designPreviewEnabled({ CF_PAGES_BRANCH: "main", DESIGN_PREVIEW: "true" }), false);
});

test("aperçu présent en développement, en préversion et sur demande", () => {
  assert.equal(designPreviewEnabled({}, true), true);
  assert.equal(designPreviewEnabled({ CF_PAGES_BRANCH: "design/direction-2027" }), true);
  assert.equal(designPreviewEnabled({ DESIGN_PREVIEW: "true" }), true);
});

// Contrastes calculés depuis system.css lui-même : changer un token sans
// vérifier sa lisibilité fait échouer la suite.
const css = fs.readFileSync(new URL("../../src/styles/system.css", import.meta.url), "utf8");
const matieres = Object.fromEntries([...css.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const surfaces = [...css.matchAll(/\[data-surface="(\w+)"\] \{([^}]+)\}/g)].map((m) => ({
  nom: m[1],
  roles: Object.fromEntries(
    [...m[2].matchAll(/--([\w-]+): (?:var\(--([\w-]+)\)|(#[0-9a-f]{6}));/g)].map((r) => [r[1], r[3] ?? matieres[r[2]]]),
  ),
}));

test("chaque surface reste lisible : texte, texte doux et accent ≥ 4,5", () => {
  assert.equal(surfaces.length, 4);
  for (const { nom, roles } of surfaces) {
    for (const role of ["text", "text-soft", "accent"]) {
      const r = ratio(roles[role], roles.surface);
      assert.ok(r >= 4.5, `${nom} / ${role} : ${r.toFixed(2)}`);
    }
  }
});
