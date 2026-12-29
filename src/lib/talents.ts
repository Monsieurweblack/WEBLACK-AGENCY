/**
 * Profils du réseau : la règle de publication, isolée pour être testée.
 *
 * Rien n'est publié par défaut. Un profil paraît si — et seulement si — son
 * statut est « active » ET qu'un accord écrit y est daté. Les coordonnées
 * directes demandent un second accord, propre à elles.
 */
import { DISCIPLINES, OFFERING, SEEKING } from "../../functions/lib/inquiryOptions.ts";

const isPastDate = (value: unknown, now: Date): boolean => typeof value === "string" && !Number.isNaN(Date.parse(value)) && Date.parse(value) <= now.getTime();

export function isPublishable(profile: { status?: string; consentDate?: string }, now: Date = new Date()): boolean {
  return profile.status === "active" && isPastDate(profile.consentDate, now);
}

/** E-mail public : seulement avec un accord écrit daté, distinct de celui du profil. */
export function publicEmail(profile: { contactEmail?: string; contactConsentDate?: string }, now: Date = new Date()): string | undefined {
  return isPastDate(profile.contactConsentDate, now) ? profile.contactEmail : undefined;
}

/** Catégories du Studio → disciplines partagées avec les formulaires et la mise en relation. */
const DISCIPLINE_OF: Record<string, (typeof DISCIPLINES)[number]> = { models: "model", designers: "designer", artists: "artist", photographers: "photographer", stylists: "stylist" };
export const disciplineOf = (category: string): (typeof DISCIPLINES)[number] => DISCIPLINE_OF[category] ?? "other";

export const AVAILABILITY = ["available", "soon", "unavailable"] as const;
export type Availability = (typeof AVAILABILITY)[number];

/** Codes connus seulement : une valeur inattendue du Studio est ignorée, jamais affichée brute. */
export const knownCodes = <T extends string>(list: readonly T[], value: unknown): T[] => (Array.isArray(value) ? list.filter((code) => value.includes(code)) : []);
export const seekingCodes = (value: unknown) => knownCodes(SEEKING, value);
export const offeringCodes = (value: unknown) => knownCodes(OFFERING, value);
