import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

// Contrastes calculés depuis les jetons eux-mêmes : changer une couleur sans
// vérifier sa lisibilité fait échouer la suite. Clair par défaut, sombre au choix.
const lire = (nom) => fs.readFileSync(new URL(`../../src/styles/${nom}`, import.meta.url), "utf8");
const css = lire("tokens.css");
const couleurs = (bloc) => Object.fromEntries([...bloc.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));
const debutSombre = css.indexOf(':root[data-palette="sombre"]');
const claire = couleurs(css.slice(0, debutSombre));
const sombre = couleurs(css.slice(debutSombre));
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

const SURFACES = ["fond", "voisin", "bandeau", "lecture", "carte"];

test("les deux affichages définissent les mêmes couleurs", () => {
  assert.ok(debutSombre > 0);
  assert.deepEqual(Object.keys(sombre).sort(), Object.keys(claire).sort());
});

test("chaque surface reste lisible en clair et en sombre : texte, gris, or et erreur ≥ 4,5 ; contour de champ ≥ 3", () => {
  for (const [affichage, c] of Object.entries({ claire, sombre })) {
    for (const surface of SURFACES) {
      for (const role of ["encre", "gris", "or", "erreur", "succes"]) {
        const r = ratio(c[role], c[surface]);
        assert.ok(r >= 4.5, `${affichage} / ${surface} / ${role} : ${r.toFixed(2)}`);
      }
      assert.ok(ratio(c.contour, c[surface]) >= 3, `${affichage} / ${surface} / contour : ${ratio(c.contour, c[surface]).toFixed(2)}`);
    }
    for (const fond of ["bouton-fond", "bouton-fond-survol"]) assert.ok(ratio(c["bouton-texte"], c[fond]) >= 4.5, `${affichage} / ${fond}`);
  }
});

test("une seule famille de polices, celle du système : aucun fichier de police embarqué", () => {
  assert.match(css, /--police: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Arial, sans-serif;/);
  for (const nom of ["tokens.css", "system.css", "base.css", "motion.css"]) assert.doesNotMatch(lire(nom), /@font-face|fontsource|Fraunces|Manrope/, nom);
});
