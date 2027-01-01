/** Repères des études de cas : clé stable entre FR et EN, photographie à montrer en grand. */
import type { Lang } from "../i18n/utils";
import type { WorkEntry } from "./content";

const KEYS = ["ze-defile", "nuit-du-textile"] as const;

export function projectKey(slug: string): string | undefined {
  return KEYS.find((key) => slug.includes(key));
}

/**
 * La couverture, sauf si c'est un logo : la première photographie du même
 * projet passe alors devant. Rien n'est emprunté à une autre édition.
 */
export function projectPhoto(work: WorkEntry, except?: string): { url: string; alt: string; width?: number; height?: number } {
  const cover = work.data.coverImage;
  const usable = (image: { url: string }) => !/logo/i.test(image.url) && image.url !== except;
  return usable(cover) ? cover : (work.data.galleryImages?.find(usable) ?? cover);
}

/** Les deux missions documentées, dans l'ordre d'affichage. */
export const PROJECT_ORDER: readonly string[] = KEYS;

/**
 * Les deux références, dites une seule fois : liste, étude de cas, balisage et
 * llms.txt lisent ce texte, en français comme en anglais. La fiche française du
 * Studio fait foi ; la fiche anglaise de ZÉ DÉFILÉ la contredisait (casting,
 * production technique). Écarté faute de preuve : « retombées renforcées » et
 * « consolidation des partenariats » (DONNEES-A-FOURNIR.md).
 */
export interface Reference {
  context: string;
  problem: string;
  role: string;
  client: string;
  disciplines: string[];
  deliverables: string[];
  /** Ce que la mission apporte au modèle d'opérateur, sans en faire un programme. */
  shows: string;
}
export const REFERENCES: Record<(typeof KEYS)[number], Record<Lang, Reference>> = {
  "ze-defile": {
    fr: {
      context: "Un défilé parisien consacré à la création africaine et afro-descendante, porté par l’association WaxFashion.",
      problem: "L’équipe organisatrice avait besoin d’une stratégie de communication et d’une ligne éditoriale communes à l’événement, à ses créateurs et à ses partenaires.",
      role: "Conseil en stratégie de communication et direction éditoriale",
      client: "WaxFashion",
      disciplines: ["Stratégie de communication", "Direction éditoriale et artistique"],
      deliverables: [
        "Positionnement et messages clés",
        "Conseil sur la stratégie de communication et la visibilité",
        "Ligne éditoriale et contenus",
        "Supervision des supports et des prises de parole",
        "Idée de scénographie, mise en scène et animation du défilé",
      ],
      shows: "Une pratique du travail avec une équipe organisatrice, des créateurs et des partenaires réunis autour d’un même événement. Un programme demande la même coordination, sur une durée plus longue.",
    },
    en: {
      context: "A Paris fashion show devoted to African and Afro-descendant creation, run by the WaxFashion association.",
      problem: "The organising team needed a communications strategy and an editorial line shared by the event, its designers and its partners.",
      role: "Communications strategy advisory and editorial direction",
      client: "WaxFashion",
      disciplines: ["Communications strategy", "Editorial and art direction"],
      deliverables: [
        "Positioning and key messages",
        "Advice on communications strategy and visibility",
        "Editorial line and content",
        "Supervision of materials and public statements",
        "Set design concept, staging and running of the show",
      ],
      shows: "Experience of working with an organising team, designers and partners around a single event. A programme calls for the same coordination, over a longer period.",
    },
  },
  "nuit-du-textile": {
    fr: {
      context: "Un événement de Bamako dédié à la valorisation du textile africain.",
      problem: "L’événement cherchait à clarifier son positionnement stratégique et à structurer sa communication institutionnelle.",
      role: "Conseil stratégique et communication",
      client: "Maison de Couture « Marie Kaba »",
      disciplines: ["Conseil stratégique", "Communication institutionnelle"],
      deliverables: ["Diagnostic stratégique et repositionnement de l’événement", "Accompagnement en communication institutionnelle"],
      shows: "Une pratique du diagnostic, menée à Bamako, dans notre première zone d’intervention : comprendre une initiative existante avant de proposer. C’est aussi la première étape d’un programme.",
    },
    en: {
      context: "A Bamako event dedicated to promoting African textiles.",
      problem: "The event was seeking to clarify its strategic positioning and to structure its institutional communications.",
      role: "Strategic and communications advisory",
      client: "Maison de Couture “Marie Kaba”",
      disciplines: ["Strategic advisory", "Institutional communications"],
      deliverables: ["Strategic diagnosis and repositioning of the event", "Institutional communications support"],
      shows: "Experience of diagnosis, carried out in Bamako, in our first region of intervention: understanding an existing initiative before making proposals. This is also the first stage of a programme.",
    },
  },
};

export const referenceFor = (slug: string, lang: Lang): Reference | undefined => {
  const key = KEYS.find((item) => slug.includes(item));
  return key && REFERENCES[key][lang];
};

/** Fiche du Studio, complétée par le texte de référence : appliqué à la lecture (content.ts). */
export function withReference(entry: WorkEntry): WorkEntry {
  const reference = referenceFor(entry.data.slug, entry.data.lang);
  if (!reference) return entry;
  const { context, role, client, disciplines, deliverables, problem } = reference;
  return { ...entry, data: { ...entry.data, context, role, client, disciplines, results: deliverables, challenge: problem, creativeResponse: "" } };
}

/**
 * Matrice de preuve : une ligne par question qu'une institution pose. Une
 * case `null` n'est pas établie ; elle n'est jamais affichée et figure dans
 * DONNEES-A-FOURNIR.md.
 */
export const PROOF_ROWS = ["nature", "frame", "role", "deliverables", "participants", "results", "coverage", "quote", "authorisation", "contact"] as const;
export type ProofRow = (typeof PROOF_ROWS)[number];
export const PROOF_LABELS: Record<Lang, Record<ProofRow, string>> = {
  fr: { nature: "Nature", frame: "Commanditaire", role: "Rôle de WEBLACK", deliverables: "Livrables", participants: "Participants", results: "Résultats mesurés", coverage: "Couverture", quote: "Citation", authorisation: "Autorisations", contact: "Référence joignable" },
  en: { nature: "Nature", frame: "Commissioner", role: "WEBLACK’s role", deliverables: "Deliverables", participants: "Participants", results: "Measured results", coverage: "Coverage", quote: "Quotation", authorisation: "Authorisations", contact: "Contactable reference" },
};
export interface Proof {
  name: string;
  place: string;
  cells: Record<ProofRow, string | readonly string[] | null>;
}
const PROOF_HEAD: Record<(typeof KEYS)[number], { name: string; place: string }> = {
  "ze-defile": { name: "ZÉ DÉFILÉ by WAXFASHION", place: "Paris, 2023" },
  "nuit-du-textile": { name: "Nuit du Textile Africain", place: "Bamako, 2024" },
};
export function proofMatrix(lang: Lang): Proof[] {
  return KEYS.map((key) => {
    const { client, role, deliverables } = REFERENCES[key][lang];
    return {
      ...PROOF_HEAD[key],
      cells: {
        nature: lang === "fr" ? "Mission de conseil et de communication, antérieure au modèle d’opérateur" : "Advisory and communications assignment, predating the operator model",
        frame: client,
        role,
        deliverables,
        participants: null,
        results: null,
        coverage: null,
        quote: null,
        authorisation: null,
        contact: null,
      },
    };
  });
}
/** Lignes établies pour les deux missions : les seules publiées. */
export const establishedRows = (matrix: Proof[]): ProofRow[] => PROOF_ROWS.filter((row) => matrix.every((proof) => proof.cells[row] !== null));
