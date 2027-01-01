/** Produit les six PDF de public/downloads. À relancer après tout changement de texte : npm run documents */
import fs from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";
import { PDFDocument } from "pdf-lib";
import { DOCUMENTS } from "../../src/lib/dossier.ts";
import { documentHtml, fingerprint } from "./content.mjs";

// Le symbole est un fichier blanc : il passe au noir pour un document clair.
const symbole = await sharp("src/assets/logo/weblack-symbol-clean.png").resize({ width: 240 }).negate({ alpha: false }).png().toBuffer();
const logo = `data:image/png;base64,${symbole.toString("base64")}`;
const browser = await chromium.launch();
const manifest = {};
try {
  for (const lang of ["fr", "en"]) {
    for (const item of DOCUMENTS[lang]) {
      const page = await browser.newPage();
      await page.setContent(documentHtml(lang, item.key, logo), { waitUntil: "load" });
      const wide = item.key === "presentation";
      if (wide) {
        const cut = await page.evaluate(() => [...document.querySelectorAll(".ecran,.couverture")].flatMap((s, i) => (s.scrollHeight > s.clientHeight + 1 ? [i + 1] : [])));
        if (cut.length) throw new Error(`${item.file} : texte coupé sur l'écran ${cut}`);
      }
      const raw = await page.pdf({
        ...(wide ? { width: "338.67mm", height: "190.5mm", margin: { top: 0, bottom: 0, left: 0, right: 0 } } : { format: "A4", margin: { top: "20mm", bottom: "20mm", left: "20mm", right: "20mm" }, displayHeaderFooter: true, headerTemplate: "<span></span>", footerTemplate: `<div style="width:100%;padding:0 20mm;font:8pt Arial;color:#55504a;text-align:right"><span class="pageNumber"></span></div>` }),
        printBackground: true,
        tagged: true,
        outline: true,
      });
      const pdf = await PDFDocument.load(raw, { updateMetadata: false });
      pdf.setTitle(`WEBLACK, ${item.title}`, { showInWindowTitleBar: true });
      pdf.setAuthor("WEBLACK");
      pdf.setSubject(item.summary);
      pdf.setLanguage(lang);
      const bytes = await pdf.save();
      fs.writeFileSync(`public${item.file}`, bytes);
      manifest[item.file] = fingerprint(lang, item.key);
      console.log(item.file, `${pdf.getPageCount()} pages`, `${Math.round(bytes.length / 1024)} Ko`);
      await page.close();
    }
  }
} finally {
  await browser.close();
}
fs.writeFileSync("scripts/documents/manifest.json", `${JSON.stringify(manifest, null, 2)}\n`);
