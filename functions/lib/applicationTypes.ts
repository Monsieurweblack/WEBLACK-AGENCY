/**
 * Cycle de vie d'une candidature Talent (Relationship Engine v1).
 * Les six premières valeurs historiques sont conservées telles quelles
 * (dossiers déjà enregistrés) ; les nouvelles s'y insèrent dans l'ordre du
 * parcours. Trois notions restent distinctes et ne se confondent jamais :
 *  - SELECTED    : retenue pour un projet ou une étape — pas un contrat ;
 *  - TALENT_POOL : conservée dans le vivier — suppose l'information et la
 *                  base légale prévues par la politique de confidentialité ;
 *  - REPRESENTED : représentation contractuelle effective (contrat signé).
 */
export type ApplicationStatus =
  | "RECEIVED"
  | "REVIEWING"
  | "INFO_REQUESTED"
  | "TO_CONTACT"
  | "SHORTLISTED"
  | "INTERVIEW"
  | "SELECTED"
  | "TALENT_POOL"
  | "REPRESENTED"
  | "REJECTED"
  | "ARCHIVED";

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  "RECEIVED",
  "REVIEWING",
  "INFO_REQUESTED",
  "TO_CONTACT",
  "SHORTLISTED",
  "INTERVIEW",
  "SELECTED",
  "TALENT_POOL",
  "REPRESENTED",
  "REJECTED",
  "ARCHIVED",
];

import type { ExperienceDuration, ExperienceLevel, Mobility, ProjectType, TalentCategory } from "./talentOptions.ts";

export type PhotoRole = "portrait" | "profile" | "full_length" | "extra";

export const REQUIRED_PHOTO_ROLES: PhotoRole[] = ["portrait", "profile", "full_length"];
export const MAX_EXTRA_PHOTOS = 3;

export type SubmissionLang = "fr" | "en";

/**
 * Candidature après validation serveur (validation.ts → parseApplication) :
 * chaînes nettoyées, téléphone normalisé, nombres vérifiés, listes réduites
 * aux seules valeurs autorisées. submit.ts n'écrit en D1 que cette forme —
 * jamais le corps de requête brut.
 */
export interface ValidApplication {
  lang: SubmissionLang;
  /** UUID tiré par le navigateur pour ce formulaire ; null pour un client antérieur à migrations/0003. */
  submissionId: string | null;

  firstName: string;
  lastName: string;
  birthDate: string; // YYYY-MM-DD
  isMinor: boolean;
  city: string;
  country: string; // ISO 3166-1 alpha-2
  email: string;
  phone: string; // E.164, ex. +221771234567
  /** Renseigné uniquement si le parcours mineur est ouvert dans Sanity et que la personne est mineure. */
  guardian: { name: string; email: string; phone: string } | null;

  category: TalentCategory;
  categoryOther: string | null;
  experienceLevel: ExperienceLevel;
  experienceDuration: ExperienceDuration;
  portfolioLinks: string[];
  instagram: string | null;
  currentAgency: string | null;
  exclusivity: string | null;

  heightCm: number | null;
  chestCm: number | null;
  waistCm: number | null;
  hipsCm: number | null;
  inseamCm: number | null;
  shoeSize: number | null;
  shoeSystem: string | null;
  clothingSize: string | null;
  hairColor: string | null;
  eyeColor: string | null;

  photoIds: { role: PhotoRole; id: string }[];

  languages: string[];
  languagesOther: string | null;
  mobility: Mobility;
  desiredProjects: ProjectType[];
  motivation: string | null;

  /** Mise en relation : ce que le talent veut faire, ce qu'il cherche, ce qu'il peut offrir aux autres. */
  ambition: string | null;
  seeking: string[];
  offering: string[];
  offeringDetails: string | null;
  availability: string | null;
  /** Accords distincts et facultatifs : ils n'autorisent aucune publication ni mise en relation automatique. */
  consentPublication: boolean;
  consentIntroduction: boolean;

  privacyNoticeVersion: string;
}

export interface ApplicationRecord {
  id: string;
  created_at: string;
  updated_at: string;
  status: ApplicationStatus;
  first_name: string;
  last_name: string;
  birth_date: string;
  city: string;
  country: string;
  email: string;
  phone: string;
  instagram: string | null;
  languages: string | null;
  is_minor: number;
  legal_guardian_name: string | null;
  legal_guardian_email: string | null;
  legal_guardian_phone: string | null;
  height_cm: number | null;
  chest_cm: number | null;
  waist_cm: number | null;
  hips_cm: number | null;
  shoe_size: string | null;
  shoe_system: string | null;
  clothing_size: string | null;
  inseam_cm: number | null;
  hair_color: string | null;
  eye_color: string | null;
  experience_level: string;
  past_missions: string | null;
  projects_json: string | null;
  current_agency: string | null;
  exclusivity: string | null;
  portfolio_links: string | null;
  skills: string | null;
  training: string | null;
  availability: string | null;
  mobility: string | null;
  desired_projects: string | null;
  motivation: string | null;
  accuracy_confirmed: number;
  privacy_notice_version: string;
  notes: string | null;
  // migrations/0002 — nullables : absents des dossiers antérieurs.
  talent_category: string | null;
  talent_category_other: string | null;
  experience_duration: string | null;
  languages_other: string | null;
  submission_lang: string | null;
  // migrations/0003
  submission_id: string | null;
  // migrations/0012
  ambition?: string | null;
  seeking?: string | null;
  offering?: string | null;
  offering_details?: string | null;
  consent_publication?: string | null;
  consent_introduction?: string | null;
}
