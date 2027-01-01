/**
 * Libellés des options des demandes, FR et EN : formulaire de contact, e-mails et
 * administration lisent les mêmes. Sans import d'exécution vers l'interface,
 * pour que les fonctions du serveur puissent s'en servir.
 */
import type { Details, Intent } from "../../functions/lib/inquiryOptions.ts";

type L = "fr" | "en";

export const INTENT_LABELS: Record<L, Record<Intent, string>> = {
  fr: { project: "Porter un projet", opportunity: "Proposer une opportunité", organisation: "Représenter une organisation", partnership: "Partenariat institutionnel", commission: "Commande de programme", cooperation: "Proposition de coopération", expert: "Candidature d’expert", press: "Presse", general: "Question générale" },
  en: { project: "Bring a project", opportunity: "Offer an opportunity", organisation: "Represent an organisation", partnership: "Institutional partnership", commission: "Programme commission", cooperation: "Cooperation proposal", expert: "Expert application", press: "Press", general: "General question" },
};

export const BRIEF_OPTIONS = {
  fr: {
    offer: { diagnosis: "Diagnostic créatif territorial ou sectoriel", design: "Sprint de conception de programme", pilot: "Programme pilote avec cohorte", market: "Mission d’accès aux marchés", evaluation: "Suivi, évaluation et capitalisation" },
    need: { casting: "Casting et mise en relation", production: "Création et production", consulting: "Conseil", partnership: "Partenariat", unsure: "Je ne sais pas encore" },
    sectors: { fashion: "Mode", design: "Design", craft: "Artisanat", entrepreneurship: "Entrepreneuriat créatif" },
    disciplines: { model: "Mannequinat", designer: "Création de mode", artist: "Arts visuels et scène", photographer: "Photographie", stylist: "Stylisme", other: "Autre discipline créative" },
    projectKind: { show: "Défilé ou performance", exhibition: "Exposition", shoot: "Prise de vue", film: "Film ou vidéo", publication: "Publication", event: "Événement", collection: "Collection ou objet", other: "Autre projet" },
    stage: { idea: "Une idée à préciser", preparation: "En préparation", in_progress: "En cours", to_finalise: "À finaliser" },
    seeking: { collaborators: "Des collaborateurs", commissions: "Des commandes", venue: "Un lieu", production: "Une production", mentor: "Un mentor", market: "Un marché" },
    offering: { skills: "Un savoir-faire", time: "Du temps", venue: "Un lieu ou un atelier", equipment: "Du matériel", contacts: "Des contacts", mentoring: "Du mentorat" },
    support: { direction: "Direction créative", production: "Production", strategy: "Stratégie de marque", partnerships: "Partenariats", representation: "Représentation", unsure: "À définir ensemble" },
    opportunityKind: { call: "Appel à candidatures", casting: "Casting", residency: "Résidence", commission: "Commande", collaboration: "Collaboration", mentoring: "Mentorat", venue: "Lieu à partager", other: "Autre opportunité" },
    timeline: { under_1_month: "Moins d’un mois", "1_3_months": "1 à 3 mois", "3_6_months": "3 à 6 mois", over_6_months: "Plus de 6 mois", flexible: "Flexible" },
    budget: { under_5k: "Moins de 5 000 €", "5k_15k": "5 000 – 15 000 €", "15k_50k": "15 000 – 50 000 €", over_50k: "Plus de 50 000 €", to_define: "À définir ensemble" },
  },
  en: {
    offer: { diagnosis: "Creative diagnosis of a territory or sector", design: "Programme design sprint", pilot: "Pilot programme with a cohort", market: "Market access assignment", evaluation: "Monitoring, evaluation and learning" },
    need: { casting: "Casting and introductions", production: "Creative and production", consulting: "Consulting", partnership: "Partnership", unsure: "Not sure yet" },
    sectors: { fashion: "Fashion", design: "Design", craft: "Craft", entrepreneurship: "Creative entrepreneurship" },
    disciplines: { model: "Modelling", designer: "Fashion design", artist: "Visual and performing arts", photographer: "Photography", stylist: "Styling", other: "Another creative discipline" },
    projectKind: { show: "Runway show or performance", exhibition: "Exhibition", shoot: "Shoot", film: "Film or video", publication: "Publication", event: "Event", collection: "Collection or object", other: "Another project" },
    stage: { idea: "An idea to refine", preparation: "In preparation", in_progress: "Under way", to_finalise: "To be finalised" },
    seeking: { collaborators: "Collaborators", commissions: "Commissions", venue: "A venue", production: "Production", mentor: "A mentor", market: "A market" },
    offering: { skills: "A skill", time: "Time", venue: "A venue or studio", equipment: "Equipment", contacts: "Contacts", mentoring: "Mentoring" },
    support: { direction: "Creative direction", production: "Production", strategy: "Brand strategy", partnerships: "Partnerships", representation: "Representation", unsure: "To be defined together" },
    opportunityKind: { call: "Call for applications", casting: "Casting", residency: "Residency", commission: "Commission", collaboration: "Collaboration", mentoring: "Mentoring", venue: "Venue to share", other: "Another opportunity" },
    timeline: { under_1_month: "Under a month", "1_3_months": "1 to 3 months", "3_6_months": "3 to 6 months", over_6_months: "Over 6 months", flexible: "Flexible" },
    budget: { under_5k: "Under €5,000", "5k_15k": "€5,000 – €15,000", "15k_50k": "€15,000 – €50,000", over_50k: "Over €50,000", to_define: "To be defined together" },
  },
} as const satisfies Record<L, Record<string, Record<string, string>>>;

export const DETAIL_LABELS: Record<L, Record<string, string>> = {
  fr: {
    offer: "Offre envisagée",
    sectors: "Secteurs concernés",
    region: "Pays ou région d’intervention",
    expertise: "Domaine d’expertise",
    need: "Votre besoin",
    projectKind: "Nature du projet",
    disciplines: "Disciplines concernées",
    stage: "État d’avancement",
    seeking: "Ce que vous cherchez",
    skills: "Compétences ou profils précis",
    support: "Accompagnement souhaité",
    city: "Ville",
    links: "Liens utiles",
    opportunityKind: "Type d’opportunité",
    deadline: "Date limite de réponse",
    conditions: "Conditions proposées",
  },
  en: {
    offer: "Offer considered",
    sectors: "Sectors concerned",
    region: "Country or region of intervention",
    expertise: "Area of expertise",
    need: "Your need",
    projectKind: "Kind of project",
    disciplines: "Disciplines involved",
    stage: "Where the project stands",
    seeking: "What you are looking for",
    skills: "Specific skills or profiles",
    support: "Support you would like",
    city: "City",
    links: "Useful links",
    opportunityKind: "Kind of opportunity",
    deadline: "Deadline for replies",
    conditions: "Terms offered",
  },
};

/** Colonne `details` (JSON) → réponses ; tout contenu illisible vaut « aucune ». */
export function parseDetails(raw: string | null | undefined): Details {
  try {
    const value: unknown = JSON.parse(raw || "{}");
    return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Details) : {};
  } catch {
    return {};
  }
}

/** Réponses structurées → lignes « libellé, valeur », pour l'e-mail interne et l'administration. */
export function detailLines(details: Details, lang: L): [string, string][] {
  return Object.entries(details).map(([name, value]) => {
    const options = (BRIEF_OPTIONS[lang] as Record<string, Record<string, string>>)[name];
    const values = (Array.isArray(value) ? value : [value]).map((item) => options?.[item] ?? item);
    return [DETAIL_LABELS[lang][name] ?? name, values.join(", ")];
  });
}
