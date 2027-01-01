/**
 * Coordonnées et données de WEBLACK — seul endroit où elles s'écrivent.
 * Changer d'adresse e-mail (ex. nom de domaine) : une seule ligne ici.
 */
import type { Lang } from "../i18n/utils";

export const CONTACT_EMAIL = "weblackconsulting@gmail.com";
export const CONTACT_PHONE = { label: "+33 7 43 70 00 63", href: "tel:+33743700063" } as const;
export const WHATSAPP_URL = "https://wa.me/33743700063";

/**
 * Données que l'agence n'a pas encore fournies (voir DONNEES-A-FOURNIR.md).
 * Vide = le bloc correspondant n'est pas rendu, sans trou ni mention « à
 * venir ». Ne jamais remplir par une estimation.
 */
interface PendingData {
  /** Ville(s) d'implantation, page Contact. */
  officeCities: string[];
  /** Villes d'intervention, bande de preuve de l'accueil. */
  fieldCities: string[];
  /** Délai de réponse, ex. { fr: "sous deux jours ouvrés", en: "within two business days" }. */
  responseTime: Partial<Record<Lang, string>>;
  /** Quatorze chiffres, mentions légales. */
  siret: string;
  /** Chiffres autorisés, par projet (fragment de slug : "ze-defile", "nuit-du-textile"). */
  projectFigures: Record<string, { value: string; label: Record<Lang, string> }[]>;
  /** Témoignages autorisés par écrit, par projet. */
  projectQuotes: Record<string, { text: Record<Lang, string>; author: string; role: Record<Lang, string> }[]>;
  /** « À partir de », par offre (clé "besoin.service", ex. "production.campaign"), ex. { fr: "2 000 €", en: "€2,000" }. */
  startingPrices: Record<string, Record<Lang, string>>;
  /** Offres : durée, zone, effectif, calendrier et fourchette de budget, par clé (lib/formats.ts). Rien n'est affiché tant que c'est vide. */
  offers: Partial<Record<string, { duration?: Record<Lang, string>; area?: Record<Lang, string>; cohort?: Record<Lang, string>; calendar?: Record<Lang, string>; budget?: Record<Lang, string> }>>;
  /** Programme pilote : rien n'est affiché tant que la valeur est vide (DONNEES-A-FOURNIR.md). */
  pilot: {
    budgetScenarios: Record<Lang, string>[];
    launchCalendar: Partial<Record<Lang, string>>;
    coveredCosts: Record<Lang, string>[];
    selectionCommittee: Record<Lang, string>[];
    participantProtection: Partial<Record<Lang, string>>;
  };
  /** À propos : structures préparées, non publiées. */
  about: {
    founderTrack: Record<Lang, string>[];
    expertCategories: Record<Lang, string>[];
    expertProfiles: { name: string; role: Record<Lang, string>; consentDate: string }[];
    localPartners: { name: string; country: string; consentDate: string }[];
    governance: Partial<Record<Lang, string>>;
    financialManagement: Partial<Record<Lang, string>>;
    compliance: Partial<Record<Lang, string>>;
    participantProtection: Partial<Record<Lang, string>>;
    institutionalReferences: { name: string; consentDate: string }[];
  };
  /** Logos et lettres de référence autorisés, par mission (clé de lib/projects.ts). */
  projectLogos: Record<string, { src: string; alt: string }[]>;
  projectLetters: Record<string, { author: string; date: string }[]>;
}

export const PENDING: PendingData = {
  officeCities: [],
  fieldCities: [],
  responseTime: {},
  siret: "",
  projectFigures: {},
  projectQuotes: {},
  startingPrices: {},
  offers: {},
  pilot: { budgetScenarios: [], launchCalendar: {}, coveredCosts: [], selectionCommittee: [], participantProtection: {} },
  about: { founderTrack: [], expertCategories: [], expertProfiles: [], localPartners: [], governance: {}, financialManagement: {}, compliance: {}, participantProtection: {}, institutionalReferences: [] },
  projectLogos: {},
  projectLetters: {},
};

