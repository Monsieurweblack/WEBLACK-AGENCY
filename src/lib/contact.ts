/**
 * Coordonnées et données d'agence — seul endroit où elles s'écrivent.
 * Changer d'adresse e-mail (ex. nom de domaine) : une seule ligne ici.
 */
import type { Lang } from "../i18n/utils";

export const CONTACT_EMAIL = "weblackconsulting@gmail.com";
export const CONTACT_PHONE = { label: "+33 7 43 70 00 63", href: "tel:+33743700063" } as const;
export const WHATSAPP_URL = "https://wa.me/33743700063";

/** Marque et entité : la même phrase sur À propos et Contact. */
export const LEGAL_NOTE: Record<Lang, string> = {
  fr: "WEBLACK est la marque ; WEBLACK AFRICA est l'entité légale qui la porte, une entreprise individuelle établie à Paris.",
  en: "WEBLACK is the brand; WEBLACK AFRICA is the legal entity behind it, a sole proprietorship established in Paris.",
};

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
  /** « À partir de », par offre (clé "division.service"), ex. { fr: "2 000 €", en: "€2,000" }. */
  startingPrices: Record<string, Record<Lang, string>>;
}

export const PENDING: PendingData = {
  officeCities: [],
  fieldCities: [],
  responseTime: {},
  siret: "",
  projectFigures: {},
  projectQuotes: {},
  startingPrices: {},
};

/** Showroom : recherche, filtres et tri n'apparaissent qu'à partir de ce nombre de références. */
export const SHOWROOM_FILTERS_FROM = 6;
