/**
 * Demandes reçues par /contact/ — options partagées entre le formulaire
 * (src/components/forms/ContactForm.astro) et la validation serveur
 * (inquiryValidation.ts) : une option affichée est forcément acceptée, et
 * inversement. Les candidatures de talents gardent leur parcours.
 *
 * Les trois premières intentions (projet, opportunité, organisation) viennent
 * des formulaires retirés en décembre 2026 : elles restent acceptées et
 * lisibles dans l'administration, mais ne sont plus proposées.
 *
 * `division` et `service` sont l'ancienne qualification des demandes : ils
 * restent en base et acceptés, mais ne structurent plus la vitrine.
 *
 * Les tranches de budget ne sont PAS des tarifs : de simples repères
 * facultatifs, sans valeur éliminatoire.
 */

export const DIVISIONS = ["talent", "creative", "consulting", "unsure"] as const;
export type Division = (typeof DIVISIONS)[number];

export const SERVICES_BY_DIVISION = {
  talent: ["connection", "event_partnership", "representation", "development", "direction", "other"],
  creative: ["direction", "artdirection", "campaign", "fashion", "editorial", "content", "events", "storytelling", "other"],
  consulting: [
    "strategy",
    "positioning",
    "development",
    "creativestrategy",
    "cultural",
    "communication",
    "partnerships",
    "market",
    "other",
  ],
  unsure: ["other"],
} as const satisfies Record<Division, readonly string[]>;

/** Ce que le visiteur est venu faire. Absent d'un envoi : ancien brief, donc « organisation ». */
export const INTENTS = ["project", "opportunity", "organisation", "partnership", "commission", "cooperation", "expert", "press", "general"] as const;
export type Intent = (typeof INTENTS)[number];

/**
 * Les cinq catégories du formulaire de contact, dans l'ordre d'affichage.
 * « cooperation » n'est plus proposée : elle ne menait à aucun traitement
 * distinct du partenariat. Les demandes déjà reçues restent lisibles.
 */
export const CONTACT_CATEGORIES = ["partnership", "commission", "expert", "press", "general"] as const satisfies readonly Intent[];
export type ContactCategory = (typeof CONTACT_CATEGORIES)[number];
/** Catégories qui engagent une structure : son nom est demandé. */
export const ORGANISATION_REQUIRED: readonly Intent[] = ["organisation", "partnership", "commission", "cooperation"];

/** Besoin d'une organisation, et la division historique où il se range. */
export const NEEDS = ["casting", "production", "consulting", "partnership", "unsure"] as const;
export type Need = (typeof NEEDS)[number];
export const NEED_DIVISION: Record<Need, Division> = {
  casting: "talent",
  production: "creative",
  consulting: "consulting",
  partnership: "consulting",
  unsure: "unsure",
};

/** Disciplines du réseau : listes extensibles, partagées par les demandes, les profils et la mise en relation. */
export const DISCIPLINES = ["model", "designer", "artist", "photographer", "stylist", "other"] as const;
export const PROJECT_KINDS = ["show", "exhibition", "shoot", "film", "publication", "event", "collection", "other"] as const;
export const PROJECT_STAGES = ["idea", "preparation", "in_progress", "to_finalise"] as const;
/** Ce qu'un talent ou un projet cherche ; ce qu'un talent peut offrir aux autres. */
export const SEEKING = ["collaborators", "commissions", "venue", "production", "mentor", "market"] as const;
export const OFFERING = ["skills", "time", "venue", "equipment", "contacts", "mentoring"] as const;
export const SUPPORT = ["direction", "production", "strategy", "partnerships", "representation", "unsure"] as const;
export const OPPORTUNITY_KINDS = ["call", "casting", "residency", "commission", "collaboration", "mentoring", "venue", "other"] as const;

/** Les cinq offres (src/lib/formats.ts) : la demande dit laquelle l’intéresse. */
export const OFFER_KEYS = ["diagnosis", "design", "pilot", "market", "evaluation"] as const;

export const SECTORS = ["fashion", "design", "craft", "entrepreneurship"] as const;

/** Champ propre à une intention, enregistré tel quel dans `details` (JSON) : filtrable, jamais noyé dans un texte libre. */
export interface DetailField {
  name: string;
  kind: "one" | "many" | "text" | "long" | "links" | "date";
  options?: readonly string[];
  required?: boolean;
  max?: number;
}

const SECTOR_FIELD = { name: "sectors", kind: "many", options: SECTORS } as const;
const OFFER_FIELD = { name: "offer", kind: "one", options: OFFER_KEYS } as const;
const REGION_FIELD = { name: "region", kind: "text", max: 120 } as const;

export const DETAIL_FIELDS = {
  project: [
    { name: "projectKind", kind: "one", options: PROJECT_KINDS, required: true },
    { name: "disciplines", kind: "many", options: DISCIPLINES, required: true },
    { name: "stage", kind: "one", options: PROJECT_STAGES, required: true },
    { name: "seeking", kind: "many", options: SEEKING, required: true },
    { name: "skills", kind: "text", max: 300 },
    { name: "support", kind: "many", options: SUPPORT },
    { name: "city", kind: "text", max: 100, required: true },
    { name: "links", kind: "links" },
  ],
  opportunity: [
    { name: "opportunityKind", kind: "one", options: OPPORTUNITY_KINDS, required: true },
    { name: "disciplines", kind: "many", options: DISCIPLINES, required: true },
    { name: "city", kind: "text", max: 100, required: true },
    { name: "deadline", kind: "date" },
    { name: "conditions", kind: "long", max: 1500, required: true },
    { name: "links", kind: "links" },
  ],
  organisation: [{ name: "need", kind: "one", options: NEEDS, required: true }],
  partnership: [OFFER_FIELD, SECTOR_FIELD, REGION_FIELD],
  commission: [OFFER_FIELD, SECTOR_FIELD, REGION_FIELD],
  cooperation: [SECTOR_FIELD, REGION_FIELD],
  expert: [{ name: "expertise", kind: "text", max: 200, required: true }, SECTOR_FIELD, REGION_FIELD, { name: "links", kind: "links" }],
  press: [],
  general: [],
} as const satisfies Record<Intent, readonly DetailField[]>;

export const MAX_LINKS = 5;
export type Details = Record<string, string | string[]>;

/**
 * Qui écrit : facultatif, préselectionné par le lien d'origine. Libellé
 * français repris en tête de la description enregistrée (inquiryValidation.ts).
 */
export const PROFILES = ["brand", "institution", "partner", "media", "creator"] as const;
export type Profile = (typeof PROFILES)[number];
export const PROFILE_LABELS: Record<Profile, string> = {
  brand: "Marque",
  institution: "Institution",
  partner: "Partenaire",
  media: "Média",
  creator: "Créateur",
};
/** Référence d'une pièce du Showroom (ex. WBL-DRESS-001). */
export const PRODUCT_REF_RE = /^[A-Z0-9][A-Z0-9-]{2,39}$/;

export const TIMELINES = ["under_1_month", "1_3_months", "3_6_months", "over_6_months", "flexible"] as const;
export const BUDGETS = ["under_5k", "5k_15k", "15k_50k", "over_50k", "to_define"] as const;

/**
 * Pipeline commercial. Valeurs historiques conservées ; QUALIFIED, REPLIED,
 * MEETING et FOLLOW_UP ajoutés (Relationship Engine v1). FOLLOW_UP = à
 * relancer plus tard (ni gagné ni perdu).
 */
export const INQUIRY_STATUSES = [
  "NEW",
  "TO_QUALIFY",
  "QUALIFIED",
  "CONTACTED",
  "REPLIED",
  "MEETING",
  "PROPOSAL_SENT",
  "NEGOTIATION",
  "WON",
  "LOST",
  "FOLLOW_UP",
] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const INQUIRY_LIMITS = {
  name: 120,
  email: 254,
  organisation: 160,
  descriptionMin: 30,
  description: 4000,
  note: 2000,
  nextAction: 280,
  sector: 80,
  estimatedValueMax: 100_000_000,
  channel: 80,
  entryPoint: 40,
} as const;

/** Points d'entrée connus (paramètre ?from=) — toute autre valeur est enregistrée comme "other". */
export const ENTRY_POINTS = ["home", "talent", "creative", "consulting", "contact", "work", "header", "footer", "about", "showroom", "moment", "journal", "projects", "opportunities", "organisations", "expertises", "programmes", "offers", "dossier", "impact", "founder", "start", "malya", "talents", "search", "other"] as const;

/** Conservation d'une demande après sa dernière mise à jour (politique de confidentialité). */
export const INQUIRY_RETENTION_DAYS = 3 * 365;

export function isDivision(value: unknown): value is Division {
  return typeof value === "string" && (DIVISIONS as readonly string[]).includes(value);
}

export function isIntent(value: unknown): value is Intent {
  return typeof value === "string" && (INTENTS as readonly string[]).includes(value);
}

export function isServiceOf(division: Division, value: unknown): boolean {
  return typeof value === "string" && (SERVICES_BY_DIVISION[division] as readonly string[]).includes(value);
}

export function isInquiryStatus(value: unknown): value is InquiryStatus {
  return typeof value === "string" && (INQUIRY_STATUSES as readonly string[]).includes(value);
}

/** Référence lisible donnée au visiteur, dérivée de l'identifiant. */
export function inquiryReference(id: string): string {
  return `WBL-${id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}
