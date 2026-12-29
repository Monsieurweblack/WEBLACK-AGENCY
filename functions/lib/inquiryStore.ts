/**
 * Demandes commerciales — écriture, notification interne et conservation.
 *
 * Même infrastructure que les candidatures : la base D1 (liaison DB), le
 * compte Resend de la newsletter (NEWSLETTER_API_KEY) et l'expéditeur
 * vérifié (RESEND_FROM). Aucun nouveau service, aucun CRM externe.
 *
 * La notification est un ACCUSÉ INTERNE, jamais une condition de la
 * réception : la demande est enregistrée d'abord, puis l'équipe est
 * prévenue ; un refus du fournisseur est consigné (notify_status/notify_error,
 * code technique seulement) et relançable depuis l'administration.
 */
import { CONTACT_EMAIL } from "../../src/lib/contact.ts";
import { sendEmail } from "./email.ts";
import { BRIEF_OPTIONS, detailLines, INTENT_LABELS, parseDetails } from "../../src/lib/start-options.ts";
import { INQUIRY_RETENTION_DAYS, inquiryReference, isIntent, type Details, type Intent, type InquiryStatus } from "./inquiryOptions.ts";
import type { ValidInquiry } from "./inquiryValidation.ts";

export interface InquiryEnv {
  DB: D1Database;
  NEWSLETTER_API_KEY?: string;
  RESEND_FROM?: string;
  /** Destinataire des notifications ; à défaut, l'adresse de contact publique de l'agence. */
  BUSINESS_INQUIRY_NOTIFY_EMAIL?: string;
}

export interface InquiryRow {
  id: string;
  reference: string;
  created_at: string;
  updated_at: string;
  status: InquiryStatus;
  lang: string;
  intent?: string | null;
  details?: string | null;
  confirm_status?: string | null;
  division: string;
  service: string;
  full_name: string;
  email: string;
  organisation: string | null;
  country: string;
  description: string;
  timeline: string | null;
  budget: string | null;
  channel: string;
  entry_point: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  notify_status: string;
  notify_attempts: number;
  notify_error: string | null;
  notified_at: string | null;
}

export async function findBySubmission(db: D1Database, submissionId: string): Promise<{ id: string; reference: string } | null> {
  return db.prepare(`SELECT id, reference FROM business_inquiries WHERE submission_id = ?`).bind(submissionId).first();
}

export const rowIntent = (row: Pick<InquiryRow, "intent">): Intent => (isIntent(row.intent) ? row.intent : "organisation");

export const rowDetails = (row: Pick<InquiryRow, "details">): Details => parseDetails(row.details);

/** La migration 0012 n'est pas encore appliquée à cette base. */
const missingColumn = (error: unknown) => /no column named|no such column/i.test(String(error));

/** Enregistre la demande. Renvoie la référence, ou celle déjà attribuée à ce même formulaire (double envoi). */
export async function insertInquiry(db: D1Database, inquiry: ValidInquiry, now = new Date()): Promise<{ id: string; reference: string; duplicate: boolean }> {
  const id = crypto.randomUUID();
  const reference = inquiryReference(id);
  const iso = now.toISOString();
  const base: Record<string, string | null> = {
    id,
    reference,
    submission_id: inquiry.submissionId,
    created_at: iso,
    updated_at: iso,
    status: "NEW",
    lang: inquiry.lang,
    division: inquiry.division,
    service: inquiry.service,
    full_name: inquiry.fullName,
    email: inquiry.email,
    organisation: inquiry.organisation,
    country: inquiry.country,
    description: inquiry.description,
    timeline: inquiry.timeline,
    budget: inquiry.budget,
    channel: inquiry.channel,
    entry_point: inquiry.entryPoint,
    utm_medium: inquiry.utmMedium,
    utm_campaign: inquiry.utmCampaign,
  };
  const write = (row: Record<string, string | null>) => {
    const columns = Object.keys(row);
    return db.prepare(`INSERT INTO business_inquiries (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`).bind(...Object.values(row)).run();
  };
  try {
    try {
      await write({ ...base, intent: inquiry.intent, details: JSON.stringify(inquiry.details) });
    } catch (error) {
      if (!missingColumn(error)) throw error;
      // Base encore sans la migration 0012 : rien n'est perdu, les réponses passent en tête de la description.
      const lines = [`Intention : ${INTENT_LABELS.fr[inquiry.intent]}`, ...detailLines(inquiry.details, "fr").map(([label, value]) => `${label} : ${value}`)];
      await write({ ...base, description: `${lines.join("\n")}\n\n${inquiry.description}` });
    }
  } catch (error) {
    // Deux envois simultanés du même formulaire : l'index unique a tranché,
    // on renvoie la demande gagnante plutôt qu'une erreur.
    if (inquiry.submissionId) {
      const winner = await findBySubmission(db, inquiry.submissionId);
      if (winner) return { ...winner, duplicate: true };
    }
    throw error;
  }
  return { id, reference, duplicate: false };
}

export function notificationText(row: InquiryRow): string {
  const label = (list: "timeline" | "budget", value: string) => (BRIEF_OPTIONS.fr[list] as Record<string, string>)[value] ?? value;
  return [
    `Nouvelle demande — ${row.reference}`,
    "",
    `Intention : ${INTENT_LABELS.fr[rowIntent(row)]}`,
    ...detailLines(rowDetails(row), "fr").map(([name, value]) => `${name} : ${value}`),
    row.service !== "other" ? `Offre : ${row.division} / ${row.service}` : null,
    `Nom : ${row.full_name}`,
    `E-mail : ${row.email}`,
    row.organisation ? `Organisation : ${row.organisation}` : null,
    `Pays : ${row.country}`,
    row.timeline ? `Échéance indicative : ${label("timeline", row.timeline)}` : null,
    row.budget ? `Budget indicatif : ${label("budget", row.budget)}` : null,
    `Origine : ${row.channel}${row.entry_point ? ` · entrée ${row.entry_point}` : ""}${row.utm_campaign ? ` · campagne ${row.utm_campaign}` : ""}`,
    `Reçue le : ${row.created_at}`,
    "",
    "Description :",
    row.description,
    "",
    "Suivi et statut : https://weblack.fr/admin/demandes/",
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}

export type NotifyOutcome = "sent" | "failed" | "not_configured" | "skipped";

/** Prévient l'équipe d'une demande. Idempotent côté Resend : une même demande ne produit qu'un e-mail. */
export async function notifyInquiry(env: InquiryEnv, id: string, { force = false } = {}): Promise<NotifyOutcome> {
  const row = await env.DB.prepare(`SELECT * FROM business_inquiries WHERE id = ?`).bind(id).first<InquiryRow>();
  if (!row) return "skipped";
  if (row.notify_status === "sent" && !force) return "skipped";
  const now = new Date().toISOString();

  if (!env.NEWSLETTER_API_KEY || !env.RESEND_FROM) {
    await env.DB.prepare(`UPDATE business_inquiries SET notify_status = 'not_configured', notify_error = NULL WHERE id = ? AND notify_status != 'sent'`)
      .bind(id)
      .run();
    return "not_configured";
  }

  const result = await sendEmail({
    apiKey: env.NEWSLETTER_API_KEY,
    from: env.RESEND_FROM,
    to: env.BUSINESS_INQUIRY_NOTIFY_EMAIL || CONTACT_EMAIL,
    replyTo: row.email,
    subject: `[WEBLACK] Demande ${row.reference} — ${INTENT_LABELS.fr[rowIntent(row)]}`,
    text: notificationText(row),
    idempotencyKey: `inquiry-notify-${row.id}`,
  });

  if (result.ok) {
    await env.DB.prepare(
      `UPDATE business_inquiries SET notify_status = 'sent', notify_attempts = notify_attempts + 1, notify_error = NULL, notified_at = ? WHERE id = ?`,
    )
      .bind(now, id)
      .run();
    return "sent";
  }
  await env.DB.prepare(`UPDATE business_inquiries SET notify_status = 'failed', notify_attempts = notify_attempts + 1, notify_error = ? WHERE id = ?`)
    .bind(result.error.slice(0, 80), id)
    .run();
  return "failed";
}

/**
 * Accusé de réception au visiteur : la référence et un texte fixe, rien de ce
 * qu'il a saisi (le formulaire ne peut donc pas servir à écrire à un tiers).
 * Un refus du fournisseur ne remet jamais la demande en cause.
 */
export function confirmationEmail(row: Pick<InquiryRow, "reference" | "lang" | "intent">): { subject: string; text: string } {
  const intent = rowIntent(row);
  return row.lang === "en"
    ? {
        subject: `WEBLACK — Request ${row.reference} received`,
        text: [
          "Hello,",
          `We have received your request (${INTENT_LABELS.en[intent].toLowerCase()}). Its reference: ${row.reference}.`,
          intent === "opportunity" ? "An opportunity is published only after review by WEBLACK." : "The team reviews every request, then comes back to you to clarify the scope.",
          `Keep this reference for any exchange with us: ${CONTACT_EMAIL}.`,
          "You can ask for this request to be deleted at any time by writing to the same address.",
          "WEBLACK — https://weblack.fr/en/",
        ].join("\n\n"),
      }
    : {
        subject: `WEBLACK — Demande ${row.reference} reçue`,
        text: [
          "Bonjour,",
          `Nous avons bien reçu votre demande (${INTENT_LABELS.fr[intent].toLowerCase()}). Sa référence : ${row.reference}.`,
          intent === "opportunity" ? "Une opportunité n’est publiée qu’après examen par WEBLACK." : "L’équipe étudie chaque demande, puis revient vers vous pour en préciser le cadre.",
          `Conservez cette référence pour tout échange avec nous : ${CONTACT_EMAIL}.`,
          "Vous pouvez demander l’effacement de cette demande à tout moment en écrivant à la même adresse.",
          "WEBLACK — https://weblack.fr/",
        ].join("\n\n"),
      };
}

export async function confirmInquiry(env: InquiryEnv, id: string): Promise<NotifyOutcome> {
  if (!env.NEWSLETTER_API_KEY || !env.RESEND_FROM) return "not_configured";
  const row = await env.DB.prepare(`SELECT * FROM business_inquiries WHERE id = ?`).bind(id).first<InquiryRow>();
  if (!row) return "skipped";
  const result = await sendEmail({
    apiKey: env.NEWSLETTER_API_KEY,
    from: env.RESEND_FROM,
    to: row.email,
    replyTo: CONTACT_EMAIL,
    ...confirmationEmail(row),
    idempotencyKey: `inquiry-confirm-${row.id}`,
  });
  const outcome = result.ok ? "sent" : "failed";
  await env.DB.prepare(`UPDATE business_inquiries SET confirm_status = ? WHERE id = ?`)
    .bind(outcome, id)
    .run()
    .catch((error: unknown) => {
      if (!missingColumn(error)) throw error;
    });
  return outcome;
}

export const MAX_NOTIFY_ATTEMPTS = 5;

/**
 * Reprise automatique : les notifications restées en attente ou en échec
 * (fournisseur indisponible, configuration ajoutée après coup) sont relancées
 * à chaque nouvelle demande, quelques-unes à la fois, jusqu'à
 * MAX_NOTIFY_ATTEMPTS essais. Au-delà, elles restent signalées dans
 * l'administration (relance manuelle) — jamais oubliées en silence. La
 * demande, elle, est enregistrée quoi qu'il arrive.
 */
export async function retryPendingNotifications(env: InquiryEnv, { limit = 3, exceptId }: { limit?: number; exceptId?: string } = {}): Promise<number> {
  if (!env.NEWSLETTER_API_KEY || !env.RESEND_FROM) return 0;
  const { results } = await env.DB.prepare(
    `SELECT id FROM business_inquiries WHERE notify_status IN ('pending', 'failed', 'not_configured') AND notify_attempts < ? AND id != ? ORDER BY created_at LIMIT ?`,
  )
    .bind(MAX_NOTIFY_ATTEMPTS, exceptId ?? "", limit)
    .all<{ id: string }>();
  let sent = 0;
  for (const row of results ?? []) if ((await notifyInquiry(env, row.id)) === "sent") sent++;
  return sent;
}

/** Supprime les demandes sans activité depuis la durée de conservation annoncée. Renvoie le nombre supprimé. */
export async function purgeExpiredInquiries(db: D1Database, now = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - INQUIRY_RETENTION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const result = await db.prepare(`DELETE FROM business_inquiries WHERE updated_at < ?`).bind(cutoff).run();
  return result.meta.changes;
}
