/**
 * Contenu HTML des trois documents à télécharger, en français et en anglais.
 * Aucun texte de fond n'est écrit ici : tout vient de src/lib, comme les pages.
 */
import crypto from "node:crypto";
import { OFFERS, OFFER_TERMS } from "../../src/lib/formats.ts";
import { CHALLENGES, DOCUMENTS, DOSSIER } from "../../src/lib/dossier.ts";
import { CYCLE, NEXT_STEPS, PROGRAMME, RESULT_LEVELS } from "../../src/lib/programme.ts";
import { establishedRows, proofMatrix, PROOF_LABELS, referenceFor } from "../../src/lib/projects.ts";
import { CONTACT_EMAIL, CONTACT_PHONE } from "../../src/lib/contact.ts";

const esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replace(/ ([:;!?»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
const list = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
const cards = (items, tag = "h3") => `<div class="cartes${items.length === 3 ? " trois" : ""}">${items.map((i) => `<section class="carte"><${tag}>${esc(i.title)}</${tag}><p>${esc(i.body)}</p></section>`).join("")}</div>`;
const steps = (items) => `<ol class="etapes">${items.map((i) => `<li><b>${esc(i.title)}</b><span>${esc(i.body)}</span></li>`).join("")}</ol>`;
const site = (lang) => (lang === "fr" ? "weblack.fr" : "weblack.fr/en");
const contact = (lang) => `<p class="contact"><b>Deo-Gratias Kpodo</b><br>WEBLACK<br><a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a><br>${esc(CONTACT_PHONE.label)}<br><a href="https://weblack.fr/${lang === "fr" ? "" : "en/"}">${site(lang)}</a></p>`;

const T = {
  fr: {
    diagnosis: "Le constat", operator: "Le rôle de l’opérateur", method: "La méthode", offers: "Les cinq offres", pilot: "Le programme pilote", refs: "Les références", refsNote: "Deux missions de conseil et de communication, menées avant le modèle d’opérateur. Ce ne sont pas des programmes de développement.", founder: "Le fondateur", governance: "La gouvernance", compliance: "Le cadre à convenir", risks: "Les risques étudiés", risk: "Risque", answer: "Réponse prévue", monitoring: "Le suivi et l’évaluation", levels: "Trois niveaux de résultat", next: "La prochaine étape", contact: "Contact",
    question: "Question", deliverables: "Livrables", objectives: "Objectifs", beneficiaries: "Entreprises concernées", selection: "Sélection", phases: "Déroulé", delivery: "Modalités", outputs: "Livrables", partnership: "Le partenariat recherché", readiness: "L’état d’avancement", facts: "En bref", output: "À l’issue", terms: "Conditions",
  },
  en: {
    diagnosis: "The situation", operator: "The operator’s role", method: "The method", offers: "The five offers", pilot: "The pilot programme", refs: "References", refsNote: "Two advisory and communications assignments, carried out before the operator model. They are not development programmes.", founder: "The founder", governance: "Governance", compliance: "The framework to agree", risks: "Risks considered", risk: "Risk", answer: "Planned response", monitoring: "Monitoring and evaluation", levels: "Three levels of result", next: "The next step", contact: "Contact",
    question: "Question", deliverables: "Deliverables", objectives: "Objectives", beneficiaries: "Businesses concerned", selection: "Selection", phases: "Phases", delivery: "Delivery", outputs: "Deliverables", partnership: "The partnership sought", readiness: "State of readiness", facts: "In brief", output: "Outcome", terms: "Terms",
  },
};

const facts = (p) => `<dl class="reperes">${p.facts.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join("")}</dl>`;
const risks = (lang) => `<table><thead><tr><th scope="col">${T[lang].risk}</th><th scope="col">${T[lang].answer}</th></tr></thead><tbody>${DOSSIER[lang].risks.map((r) => `<tr><td>${esc(r.risk)}</td><td>${esc(r.answer)}</td></tr>`).join("")}</tbody></table>`;
const proof = (lang) => {
  const matrix = proofMatrix(lang);
  const cell = (c) => (typeof c === "string" ? esc(c) : list(c));
  return `<table class="preuve"><thead><tr><th scope="col">${lang === "fr" ? "Mission" : "Assignment"}</th>${matrix.map((m) => `<th scope="col">${esc(m.name)}<br><small>${esc(m.place)}</small></th>`).join("")}</tr></thead><tbody>${establishedRows(matrix).map((row) => `<tr><th scope="row">${esc(PROOF_LABELS[lang][row])}</th>${matrix.map((m) => `<td>${cell(m.cells[row])}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
};
const governance = (lang) => `<h2>${T[lang].governance}</h2>${cards(DOSSIER[lang].governance)}<h2>${T[lang].compliance}</h2><p>${esc(DOSSIER[lang].compliance)}</p>${list(DOSSIER[lang].complianceItems)}`;

function capacity(lang) {
  const t = T[lang], d = DOSSIER[lang], p = PROGRAMME[lang];
  return `
  <h2>${t.diagnosis}</h2>${cards(CHALLENGES[lang])}
  <h2>${t.operator}</h2>${cards(d.operator)}
  <h2>${t.method}</h2>${steps(CYCLE[lang])}
  <h2 class="page">${t.offers}</h2>${OFFERS[lang].map((o) => `<section class="offre"><h3>${esc(o.name)}</h3><p class="question">${esc(o.question)}</p><p>${esc(o.summary)}</p><p><b>${t.deliverables}${lang === "fr" ? "\u00a0:" : ":"}</b> ${esc(o.deliverables.join(", "))}.</p></section>`).join("")}<p class="note">${esc(OFFER_TERMS[lang])}</p>
  <h2 class="page">${t.pilot}</h2><p class="chapo">${esc(p.name)}</p><p>${esc(p.subtitle)}</p>${facts(p)}<p>${esc(p.statusText)}</p>
  <h2>${t.refs}</h2><p>${t.refsNote}</p>${proof(lang)}
  <h2 class="page">${t.founder}</h2><p>${esc(d.founder)}</p>
  ${governance(lang)}
  <h2>${t.risks}</h2>${risks(lang)}
  <h2>${t.monitoring}</h2>${cards(p.monitoring)}
  <h2 class="page">${t.next}</h2>${steps(NEXT_STEPS[lang])}
  <h2>${t.contact}</h2>${contact(lang)}`;
}

function pilotNote(lang) {
  const t = T[lang], p = PROGRAMME[lang];
  return `
  <h2>${t.facts}</h2>${facts(p)}<p>${esc(p.statusText)}</p>
  <h2>${t.diagnosis}</h2>${cards(CHALLENGES[lang])}
  <h2>${t.objectives}</h2>${list(p.objectives)}
  <h2>${t.beneficiaries}</h2>${cards(p.beneficiaries)}
  <h2>${t.selection}</h2>${list(p.selection)}<p>${esc(p.selectionNote)}</p>
  <h2>${t.phases}</h2>${p.phases.map((f) => `<section class="offre"><h3>${esc(f.when)}${lang === "fr" ? "\u00a0:" : ":"} ${esc(f.title)}</h3><p>${esc(f.body)}</p><p><b>${t.output}${lang === "fr" ? "\u00a0:" : ":"}</b> ${esc(f.output)}</p></section>`).join("")}
  <h2>${t.delivery}</h2>${cards(p.delivery)}
  <h2>${t.outputs}</h2>${list(p.outputs)}
  <h2>${t.monitoring}</h2>${cards(p.monitoring)}<h3>${t.levels}</h3>${cards(RESULT_LEVELS[lang], "h4")}
  <h2>${t.risks}</h2>${risks(lang)}
  ${governance(lang)}
  <h2>${t.partnership}</h2><dl class="roles">${p.partnership.map((r) => `<div><dt>${esc(r.who)}</dt><dd>${esc(r.role)}</dd></div>`).join("")}</dl>
  <h2>${t.readiness}</h2>${p.readiness.map((r) => `<section class="offre"><h3>${esc(r.title)}</h3>${list(r.items)}</section>`).join("")}
  <h2>${t.contact}</h2>${contact(lang)}`;
}

function slides(lang) {
  const t = T[lang], d = DOSSIER[lang], p = PROGRAMME[lang];
  const slide = (title, body) => `<section class="ecran"><h2>${title}</h2>${body}</section>`;
  const refs = ["ze-defile", "nuit-du-textile"].map((k, i) => ({ title: `${proofMatrix(lang)[i].name}, ${proofMatrix(lang)[i].place}`, body: `${referenceFor(k, lang).role}. ${referenceFor(k, lang).deliverables.join(", ")}.` }));
  return [
    slide(t.diagnosis, cards(CHALLENGES[lang])),
    slide(t.operator, cards(d.operator)),
    slide(t.method, steps(CYCLE[lang])),
    slide(t.offers, `<dl class="roles">${OFFERS[lang].map((o) => `<div><dt>${esc(o.name)}</dt><dd>${esc(o.question)}</dd></div>`).join("")}</dl>`),
    slide(t.pilot, `<p class="chapo">${esc(p.subtitle)}</p>${facts(p)}<p>${esc(p.statusText)}</p>`),
    slide(t.refs, `${cards(refs)}<p>${t.refsNote}</p>`),
    slide(t.governance, cards(d.governance)),
    slide(t.next, `${steps(NEXT_STEPS[lang])}${contact(lang)}`),
  ].join("");
}

const CSS = `
*{box-sizing:border-box}main>h2:first-child{margin-top:0}body{margin:0;color:#1d1b18;font:10.5pt/1.55 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;-webkit-print-color-adjust:exact}
h1,h2,h3,h4,p,ul,ol,dl,dd{margin:0}h1{font-size:34pt;line-height:1.06;letter-spacing:-.03em;font-weight:600}
h2{margin:9mm 0 3.5mm;font-size:19pt;line-height:1.15;letter-spacing:-.022em;font-weight:600;break-after:avoid}h2.page{break-before:page;margin-top:0}
h3,h4{font-size:11.5pt;line-height:1.3;font-weight:600;letter-spacing:-.01em;break-after:avoid}p+p{margin-top:2mm}h3+p,h4+p{margin-top:1mm}
a{color:inherit}ul{padding-left:4.5mm}li{margin:1mm 0}
.couverture{display:flex;flex-direction:column;justify-content:space-between;height:250mm;break-after:page}.couverture img{width:16mm}.marque{display:flex;align-items:center;gap:4mm;font-weight:600;letter-spacing:.02em}
.surtitre{color:#775c29;font-weight:600;margin-bottom:5mm}.chapo{font-size:14pt;line-height:1.45;color:#55504a}.couverture .chapo{max-width:135mm;margin-top:6mm}
.cartes{display:grid;grid-template-columns:1fr 1fr;gap:4mm}.cartes.trois{grid-template-columns:1fr 1fr 1fr}.carte{padding:5mm;border-radius:4mm;background:#f5f2ec;break-inside:avoid}
.etapes{list-style:none;padding:0}.etapes li{display:grid;grid-template-columns:42mm 1fr;gap:5mm;margin:0;padding:2.6mm 0;border-bottom:.25mm solid #ddd7cd;break-inside:avoid}
.offre{margin-bottom:6mm;break-inside:avoid}.question{color:#775c29;font-weight:600}.note{color:#55504a}
.reperes{display:grid;grid-template-columns:1fr .8fr 2fr 1.2fr;gap:5mm;margin:5mm 0}.reperes dt{color:#55504a;font-size:9pt}.reperes dd{font-weight:600;font-size:12pt;line-height:1.3}
.roles div{display:grid;grid-template-columns:52mm 1fr;gap:5mm;padding:2.6mm 0;border-bottom:.25mm solid #ddd7cd;break-inside:avoid}.roles dt{font-weight:600}
table,ul,.contact{break-inside:avoid}.cartes+h3{margin-top:6mm;margin-bottom:3mm}table{width:100%;border-collapse:collapse}th,td{padding:2.6mm 4mm 2.6mm 0;text-align:left;vertical-align:top;border-bottom:.25mm solid #ddd7cd}tr{break-inside:avoid}th{font-weight:600}th small{font-weight:400}.preuve tbody th{width:30mm}
.contact{line-height:1.7}`;
const SLIDE_CSS = `
body{font-size:15pt;line-height:1.45}.couverture,.ecran{width:338.67mm;height:190.4mm;padding:16mm 20mm;break-after:page;overflow:hidden}.ecran:last-child{break-after:auto}
h1{font-size:54pt;max-width:255mm}h2{margin:0 0 10mm;font-size:36pt}h3{font-size:17pt}.couverture .chapo{max-width:215mm;font-size:20pt}.chapo{font-size:20pt;max-width:250mm}
.cartes{gap:6mm}.carte{padding:7mm}.etapes li,.roles div{grid-template-columns:95mm 1fr;padding:3.2mm 0}.reperes{margin:10mm 0}.reperes dt{font-size:13pt}.reperes dd{font-size:20pt}.cartes+p{margin-top:8mm}.contact{margin-top:8mm;font-size:13pt;line-height:1.5}`;

export function documentHtml(lang, key, logo) {
  const meta = DOCUMENTS[lang].find((d) => d.key === key);
  const d = DOSSIER[lang], p = PROGRAMME[lang];
  const pilot = key === "pilot-note";
  const body = { capacity, "pilot-note": pilotNote, presentation: slides }[key](lang);
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>WEBLACK, ${esc(meta.title)}</title><style>${CSS}${key === "presentation" ? SLIDE_CSS : ""}</style></head><body>
  <header class="couverture"><div class="marque"><img src="${logo}" alt=""><span>WEBLACK</span></div><div><p class="surtitre">${esc(meta.title)}</p><h1>${esc(pilot ? p.name : d.promise)}</h1><p class="chapo">${esc(pilot ? p.subtitle : d.promiseText)}</p></div><p>${site(lang)}</p></header>
  <main>${body}</main></body></html>`;
}

/** Empreinte du contenu : le test signale un PDF en retard sur les textes. */
export const fingerprint = (lang, key) => crypto.createHash("sha256").update(documentHtml(lang, key, "logo")).digest("hex").slice(0, 16);
