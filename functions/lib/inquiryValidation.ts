/**
 * Validation serveur d'une demande commerciale. Seule source de vérité :
 * le navigateur contrôle aussi, mais tout ce qui arrive ici est relu.
 */
import { COUNTRIES } from "./talentOptions.ts";
import {
  BUDGETS,
  DETAIL_FIELDS,
  ENTRY_POINTS,
  INQUIRY_LIMITS,
  MAX_LINKS,
  NEED_DIVISION,
  ORGANISATION_REQUIRED,
  PRODUCT_REF_RE,
  PROFILE_LABELS,
  TIMELINES,
  isDivision,
  isIntent,
  isServiceOf,
  type DetailField,
  type Details,
  type Division,
  type Intent,
  type Need,
  type Profile,
} from "./inquiryOptions.ts";

export type InquiryErrorReason = "required" | "invalid" | "too_long" | "too_short";
export interface InquiryError {
  field: string;
  reason: InquiryErrorReason;
}

export interface ValidInquiry {
  submissionId: string | null;
  lang: "fr" | "en";
  intent: Intent;
  /** Réponses propres à l'intention, déjà contrôlées contre DETAIL_FIELDS. */
  details: Details;
  division: Division;
  service: string;
  fullName: string;
  email: string;
  organisation: string | null;
  country: string;
  description: string;
  timeline: string | null;
  budget: string | null;
  channel: string;
  entryPoint: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
}

export type InquiryParseResult = { ok: true; value: ValidInquiry } | { ok: false; errors: InquiryError[] };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Canal / campagne : un libellé technique court, jamais du texte libre (ni adresse, ni nom). */
const TOKEN_RE = /^[a-z0-9][a-z0-9._-]{0,79}$/;
const COUNTRY_SET = new Set<string>(COUNTRIES);

/** Retire les caractères de contrôle (sauf saut de ligne et tabulation dans les textes longs). */
function clean(value: unknown, multiline = false): string {
  if (typeof value !== "string") return "";
  const stripped = multiline
    ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    : value.replace(/[\u0000-\u001F\u007F]/g, " ");
  return stripped.normalize("NFC").trim();
}

function token(value: unknown): string | null {
  const v = clean(value).toLowerCase().slice(0, INQUIRY_LIMITS.channel);
  return TOKEN_RE.test(v) ? v : null;
}

/** Lien http(s) ; « site.com » reçoit https://. Tout autre protocole est refusé. */
function link(value: string): string | null {
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(candidate);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".") && candidate.length <= 300 ? url.toString() : null;
  } catch {
    return null;
  }
}

function parseDetails(fields: readonly DetailField[], raw: Record<string, unknown>, fail: (field: string, reason: InquiryErrorReason) => void, today: string): Details {
  const out: Details = {};
  for (const field of fields) {
    const value = raw[field.name];
    if (field.kind === "many" || field.kind === "links") {
      const list = [...new Set((Array.isArray(value) ? value : []).map((item) => clean(item)).filter(Boolean))];
      if (!list.length) {
        if (field.required) fail(field.name, "required");
        continue;
      }
      if (field.kind === "links") {
        const urls = list.map(link);
        if (list.length > MAX_LINKS || urls.includes(null)) fail(field.name, "invalid");
        else out[field.name] = urls as string[];
      } else if (list.some((item) => !field.options!.includes(item))) fail(field.name, "invalid");
      else out[field.name] = list;
      continue;
    }
    const text = clean(value, field.kind === "long");
    if (!text) {
      if (field.required) fail(field.name, "required");
    } else if (field.kind === "one" && !field.options!.includes(text)) fail(field.name, "invalid");
    else if (field.kind === "date" && (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(Date.parse(text)) || text < today)) fail(field.name, "invalid");
    else if (field.max && text.length > field.max) fail(field.name, "too_long");
    else out[field.name] = text;
  }
  return out;
}

export function parseInquiry(raw: unknown): InquiryParseResult {
  const errors: InquiryError[] = [];
  const body = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const fail = (field: string, reason: InquiryErrorReason) => errors.push({ field, reason });

  const submissionId = typeof body.submissionId === "string" && UUID_RE.test(body.submissionId) ? body.submissionId : null;
  const lang = body.lang === "en" ? "en" : "fr";

  // Un envoi sans intention vient d'un ancien brief encore ouvert dans un onglet : division et prestation le qualifient.
  const legacy = body.intent === undefined;
  const intent: Intent = isIntent(body.intent) ? body.intent : "organisation";
  if (!legacy && !isIntent(body.intent)) fail("intent", "invalid");
  const rawDetails = (typeof body.details === "object" && body.details !== null ? body.details : {}) as Record<string, unknown>;
  const details = legacy ? {} : parseDetails(DETAIL_FIELDS[intent], rawDetails, fail, new Date().toISOString().slice(0, 10));

  let division: unknown = "unsure";
  let service = clean(body.service);
  if (legacy) {
    division = body.division;
    if (!isDivision(division)) fail("division", division ? "invalid" : "required");
    else if (!service) fail("service", "required");
    else if (!isServiceOf(division, service)) fail("service", "invalid");
  } else {
    if (intent === "organisation" && typeof details.need === "string") division = NEED_DIVISION[details.need as Need];
    // Offre précise héritée du lien d'origine : une précision, jamais une raison de refuser.
    if (!isServiceOf(division as Division, service)) service = "other";
  }

  const fullName = clean(body.fullName);
  if (!fullName) fail("fullName", "required");
  else if (fullName.length > INQUIRY_LIMITS.name) fail("fullName", "too_long");

  const email = clean(body.email).toLowerCase();
  if (!email) fail("email", "required");
  else if (email.length > INQUIRY_LIMITS.email || !EMAIL_RE.test(email)) fail("email", "invalid");

  const organisation = clean(body.organisation);
  if (!legacy && ORGANISATION_REQUIRED.includes(intent) && !organisation) fail("organisation", "required");
  if (organisation.length > INQUIRY_LIMITS.organisation) fail("organisation", "too_long");

  const country = clean(body.country).toUpperCase();
  if (!country) fail("country", "required");
  else if (!COUNTRY_SET.has(country)) fail("country", "invalid");

  const description = clean(body.description, true);
  if (!description) fail("description", "required");
  else if (description.length < INQUIRY_LIMITS.descriptionMin) fail("description", "too_short");
  else if (description.length > INQUIRY_LIMITS.description) fail("description", "too_long");

  const timeline = clean(body.timeline);
  if (timeline && !(TIMELINES as readonly string[]).includes(timeline)) fail("timeline", "invalid");

  const budget = clean(body.budget);
  if (budget && !(BUDGETS as readonly string[]).includes(budget)) fail("budget", "invalid");

  // Origine : jamais une raison de refuser une demande — une valeur
  // inattendue est simplement ramenée à une forme sûre.
  const channel = token(body.channel) ?? "direct";
  const entry = clean(body.entryPoint).toLowerCase();
  const entryPoint = entry ? ((ENTRY_POINTS as readonly string[]).includes(entry) ? entry : "other") : null;

  // Profil et référence du Showroom : une ligne en tête de la description, lisible
  // dans l'administration et dans l'e-mail de notification sans colonne de plus.
  const profile = clean(body.profile);
  const productRef = clean(body.productRef).toUpperCase();
  const talent = clean(body.talent).toLowerCase();
  const context = [
    Object.hasOwn(PROFILE_LABELS, profile) ? `Profil : ${PROFILE_LABELS[profile as Profile]}` : "",
    PRODUCT_REF_RE.test(productRef) ? `Référence Showroom : ${productRef}` : "",
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(talent) && talent.length <= 80 ? `Talent concerné : ${talent}` : "",
  ].filter(Boolean);

  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      submissionId,
      lang,
      intent,
      details,
      division: division as Division,
      service,
      fullName,
      email,
      organisation: organisation || null,
      country,
      description: context.length ? `${context.join(" · ")}\n\n${description}` : description,
      timeline: timeline || null,
      budget: budget || null,
      channel,
      entryPoint,
      utmMedium: token(body.utmMedium),
      utmCampaign: token(body.utmCampaign),
    },
  };
}
