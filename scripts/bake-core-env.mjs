/**
 * Précalcule les reflets du Core (src/assets/core/env.webp).
 * À relancer seulement si le studio ci-dessous change : node scripts/bake-core-env.mjs
 *
 * Calculés dans le navigateur, ils bloquaient un téléphone plus de 250 ms.
 * Les valeurs sont en racine cubique, sur une plage de 0 à PLAGE, pour garder
 * du détail dans les noirs ; src/scripts/core/materials.ts fait l'inverse.
 */
import http from "node:http";
import fs from "node:fs";
import sharp from "sharp";
import { chromium } from "playwright";

const PLAGE = 8;
const page = `<!doctype html><script type="importmap">{"imports":{"three":"/three/three.module.js"}}</script><script type="module">
import * as T from "three";
const r = new T.WebGLRenderer();
const s = new T.Scene();
s.add(new T.Mesh(new T.SphereGeometry(30, 16, 8), new T.MeshBasicMaterial({ color: 0x0b0a0a, side: T.BackSide })));
// Studio en miroir : Three.js inverse l'axe x des cubes chargés.
const panneau = (w, h, p, force, teinte = 0xffffff) => {
  const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(teinte).multiplyScalar(force), side: T.DoubleSide }));
  o.position.set(-p[0], p[1], p[2]); o.lookAt(0, 1, 0); s.add(o);
};
panneau(7, 12, [-11, 7, 5], 5, 0xfff1df);
panneau(3, 14, [11, 6, -6], 6, 0xefe9e0);
panneau(12, 3, [0, 14, 0], 2.2);
panneau(10, 5, [3, 3, 14], 0.55);
const t = new T.PMREMGenerator(r).fromScene(s, 0.03);
// Niveaux 1 à 5 (128 à 8 px), six faces côte à côte. Le niveau 0, miroir parfait, ne sert à aucune matière.
const gl = r.getContext();
gl.getExtension("EXT_color_buffer_float");
gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
const W = 768, H = 248, out = new Array(W * H * 3).fill(0);
let max = 0, haut = 0;
for (let lod = 1; lod <= 5; lod++) {
  const n = 256 >> lod, px = new Float32Array(n * n * 4);
  for (let f = 0; f < 6; f++) {
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, r.properties.get(t.texture).__webglTexture, lod);
    gl.readPixels(0, 0, n, n, gl.RGBA, gl.FLOAT, px);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let k = 0; k < 3; k++) {
      const v = px[(y * n + x) * 4 + k]; max = Math.max(max, v);
      out[((haut + y) * W + f * n + x) * 3 + k] = Math.round(Math.cbrt(Math.min(1, Math.max(0, v / ${PLAGE}))) * 255);
    }
  }
  haut += n;
}
window.resultat = { w: W, h: H, max, out };
</script>`;

const serveur = http.createServer((q, a) => {
  if (q.url === "/") return a.writeHead(200, { "content-type": "text/html" }).end(page);
  const nom = q.url.replace("/three/", "");
  if (!/^three\.[a-z.]+\.js$/.test(nom)) return a.writeHead(404).end();
  a.writeHead(200, { "content-type": "text/javascript" }).end(fs.readFileSync(`node_modules/three/build/${nom}`));
});
await new Promise((ok) => serveur.listen(0, ok));
const nav = await chromium.launch();
const p = await nav.newPage();
p.on("pageerror", (e) => console.error(e.message));
await p.goto(`http://localhost:${serveur.address().port}/`);
await p.waitForFunction(() => window.resultat);
const { w, h, max, out } = await p.evaluate(() => window.resultat);
await nav.close();
serveur.close();
if (!(max > 0.1 && max <= PLAGE)) throw new Error(`Valeur ${max} hors de la plage 0 à ${PLAGE}`);
await sharp(Buffer.from(out), { raw: { width: w, height: h, channels: 3 } }).webp({ lossless: true, effort: 6 }).toFile("src/assets/core/env.webp");
console.log(`env.webp ${w}×${h}, maximum ${max.toFixed(2)}, ${fs.statSync("src/assets/core/env.webp").size} octets`);
