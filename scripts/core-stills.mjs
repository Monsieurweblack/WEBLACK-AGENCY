/**
 * Régénère les images fixes du Core (src/assets/core/core-*.jpg) depuis la
 * vraie scène : même géométrie, mêmes poses, même lumière, avec plus de
 * passages d'affinage. À relancer après tout changement de src/scripts/core/ :
 *   node scripts/core-stills.mjs            (images définitives)
 *   node scripts/core-stills.mjs <dossier>  (épreuves réduites, ailleurs)
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { build } from "vite";
import { chromium } from "playwright";

const epreuves = process.argv[2];
const sortie = epreuves ?? "src/assets/core";
const env = fs.readFileSync("src/assets/core/env.webp").toString("base64");
const ENTREE = "\0core-stills";
const bundle = await build({
  configFile: false,
  logLevel: "error",
  plugins: [{
    name: "core-stills",
    enforce: "pre",
    resolveId: (id) => (id === "core-stills" ? ENTREE : id.endsWith("env.webp") ? "\0env" : null),
    load: (id) =>
      id === ENTREE
        ? `import { creerScene } from ${JSON.stringify(path.resolve("src/scripts/core/scene.ts"))};
           import { PAYSAGE, PORTRAIT } from ${JSON.stringify(path.resolve("src/scripts/core/director.ts"))};
           window.image = async (format, i, w, h, passes) => {
             const c = document.createElement("canvas");
             const gl = c.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false });
             const s = await creerScene(gl, { mode: "complete", rendu: "matiere", passes });
             s.taille(w, h, 1);
             s.poser((format === "d" ? PAYSAGE : PORTRAIT)[i]);
             while (s.render());
             const u = c.toDataURL("image/png");
             s.dispose();
             gl.getExtension("WEBGL_lose_context")?.loseContext();
             return u;
           };`
        : id === "\0env"
          ? `export default { src: "data:image/webp;base64,${env}" };`
          : null,
  }],
  build: { write: false, rollupOptions: { input: "core-stills", output: { format: "es" } } },
});
const js = [bundle].flat()[0].output.find((o) => o.type === "chunk").code;
const serveur = http.createServer((q, r) => {
  r.writeHead(200, { "content-type": q.url === "/s.js" ? "text/javascript" : "text/html" });
  r.end(q.url === "/s.js" ? js : '<!doctype html><script type="module" src="/s.js"></script>');
}).listen(0);
const nav = await chromium.launch({ channel: "chromium", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await nav.newPage();
page.on("pageerror", (e) => console.error(e.message));
await page.goto(`http://localhost:${serveur.address().port}/`);
await page.waitForFunction("window.image");
const k = epreuves ? 0.4 : 1;
for (const [format, w, h] of [["d", 2400, 1350], ["m", 1170, 2080]]) {
  for (const [i, nom] of ["closed", "open", "talent", "crea", "cons"].entries()) {
    const u = await page.evaluate((a) => window.image(...a), [format, i, w * k, h * k, epreuves ? 16 : 96]);
    await sharp(Buffer.from(u.split(",")[1], "base64")).jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(path.join(sortie, `core-${nom}-${format}.jpg`));
  }
}
await nav.close();
serveur.close();
