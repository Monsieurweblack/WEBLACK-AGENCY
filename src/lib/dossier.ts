/**
 * Dossier de capacité, note conceptuelle et présentation : textes propres à
 * ces documents. Tout le reste (offres, méthode, pilote, références) vient des
 * mêmes sources que les pages ; rien n'est recopié.
 *
 * Gouvernance détaillée, politiques internes, parcours du fondateur et
 * références joignables manquent encore : ils sont consignés dans
 * DONNEES-A-FOURNIR.md et jamais annoncés comme existants.
 */
import type { Lang } from "../i18n/ui.ts";
import type { Item } from "./programme.ts";

/** Ce que les programmes cherchent à résoudre : accueil et dossier. */
export const CHALLENGES: Record<Lang, Item[]> = {
  fr: [
    { title: "Des entreprises peu structurées", body: "Coûts, prix, trésorerie et organisation reposent souvent sur une seule personne, sans outil adapté." },
    { title: "Des compétences à compléter", body: "La maîtrise du métier s’acquiert ; la gestion, la production en série et la vente s’apprennent rarement au même endroit." },
    { title: "Des marchés difficiles d’accès", body: "Les acheteurs attendent des volumes, des délais et des documents que peu d’ateliers peuvent présenter." },
    { title: "Des soutiens dispersés", body: "Une formation, un événement ou une aide ponctuelle produisent peu d’effet sans parcours ni suivi." },
  ],
  en: [
    { title: "Businesses with little structure", body: "Costing, pricing, cash flow and organisation often rest on one person, without suitable tools." },
    { title: "Skills left incomplete", body: "Trade skills are acquired over time. Management, batch production and selling are rarely taught in the same place." },
    { title: "Markets that are hard to enter", body: "Buyers expect volumes, lead times and documentation that few workshops are able to offer." },
    { title: "Support that is scattered", body: "A single course, event or grant achieves little without a pathway and follow-up." },
  ],
};

interface DossierCopy {
  promise: string;
  promiseText: string;
  operator: Item[];
  founder: string;
  governance: Item[];
  /** Ce qui se convient avant le lancement : jamais présenté comme une politique existante. */
  compliance: string;
  complianceItems: string[];
  risks: { risk: string; answer: string }[];
}

export const DOSSIER: Record<Lang, DossierCopy> = {
  fr: {
    promise: "Le savoir-faire est là. L’entreprise reste à consolider.",
    promiseText: "WEBLACK conçoit, coordonne et met en œuvre des programmes de développement pour la mode, le design et l’artisanat, à la demande d’institutions.",
    operator: [
      { title: "Un interlocuteur responsable", body: "WEBLACK répond de l’ensemble du programme devant l’institution, y compris du travail des experts." },
      { title: "Une équipe composée par mission", body: "Chaque programme réunit les spécialités dont il a besoin. Les experts interviennent sous contrat ; ils ne sont pas salariés de WEBLACK." },
      { title: "Des relais sur place", body: "Un partenaire local apporte un lieu et une connaissance du territoire, selon des rôles écrits." },
    ],
    founder: "WEBLACK a été fondée en 2010 par Deo-Gratias Kpodo, entrepreneur et stratège en communication, qui la dirige. Son parcours entre maisons de mode, événements et acteurs culturels, en Europe et en Afrique, nourrit la conception des programmes.",
    governance: [
      { title: "L’institution décide des priorités", body: "Elle commande et finance, siège au comité de sélection et reçoit les rapports." },
      { title: "WEBLACK répond de l’exécution", body: "Un seul contrat, un seul responsable, un suivi documenté." },
      { title: "Les critères sont publics", body: "Ils sont publiés avec l’appel ; chaque candidat reçoit la raison de la décision." },
    ],
    compliance: "Ces points se conviennent par écrit avec l’institution avant le lancement, à partir de ses propres exigences.",
    complianceItems: [
      "Protection des participants et signalement",
      "Prévention de la corruption et des conflits d’intérêts",
      "Règles d’achat et contrôle des dépenses",
      "Données personnelles, images et consentements",
    ],
    risks: [
      { risk: "Les dirigeants manquent de disponibilité.", answer: "La disponibilité est un critère de sélection ; les sessions restent courtes." },
      { risk: "La sélection est contestée.", answer: "Critères publiés, décisions motivées, comité associant l’institution." },
      { risk: "Une mise en relation arrive trop tôt.", answer: "Aucune rencontre avant que l’offre et la capacité de production soient prêtes." },
      { risk: "Le point de départ est mal connu.", answer: "Les mêmes données sont relevées pour tous avant la première session." },
      { risk: "Le programme dépend d’un seul relais local.", answer: "Rôles écrits et solution de remplacement étudiée dès la conception." },
    ],
  },
  en: {
    promise: "The craft is there. The business still needs strengthening.",
    promiseText: "WEBLACK designs, coordinates and implements development programmes for fashion, design and craft, commissioned by institutions.",
    operator: [
      { title: "One accountable lead", body: "WEBLACK answers to the institution for the whole programme, including the work of experts." },
      { title: "A team built per assignment", body: "Each programme brings together the specialists it needs. Experts work under contract; they are not WEBLACK employees." },
      { title: "Local partners", body: "A local partner provides a venue and knowledge of the territory, with roles set out in writing." },
    ],
    founder: "WEBLACK was founded in 2010 by Deo-Gratias Kpodo, an entrepreneur and communications strategist, who leads it. A career spent between fashion houses, events and cultural organisations in Europe and Africa informs the design of its programmes.",
    governance: [
      { title: "The institution sets priorities", body: "It commissions and funds, sits on the selection committee and receives the reports." },
      { title: "WEBLACK is accountable for delivery", body: "One contract, one lead, documented monitoring." },
      { title: "Criteria are public", body: "They are published with the call, and each applicant receives the reason for the decision." },
    ],
    compliance: "These points are agreed in writing with the institution before launch, starting from its own requirements.",
    complianceItems: [
      "Protection of participants and reporting of concerns",
      "Prevention of corruption and conflicts of interest",
      "Procurement rules and control of spending",
      "Personal data, images and consent",
    ],
    risks: [
      { risk: "Founders lack time.", answer: "Availability is a selection criterion, and sessions are kept short." },
      { risk: "Selection is disputed.", answer: "Published criteria, reasoned decisions and a committee that includes the institution." },
      { risk: "Introductions come too early.", answer: "No meeting before the offer and production capacity are ready." },
      { risk: "The starting point is poorly known.", answer: "The same data is recorded for everyone before the first session." },
      { risk: "The programme relies on a single local partner.", answer: "Written roles, and an alternative studied at the design stage." },
    ],
  },
};

export const DOCUMENT_KEYS = ["capacity", "pilot-note", "presentation"] as const;
export type DocumentKey = (typeof DOCUMENT_KEYS)[number];

/** Les trois documents à télécharger, produits par scripts/documents/build.mjs. */
export const DOCUMENTS: Record<Lang, { key: DocumentKey; file: string; title: string; summary: string }[]> = {
  fr: [
    { key: "capacity", file: "/downloads/weblack-dossier-de-capacite-fr.pdf", title: "Dossier de capacité", summary: "Le rôle de WEBLACK, sa méthode, ses offres, ses références et son cadre de travail." },
    { key: "pilot-note", file: "/downloads/weblack-note-conceptuelle-pilote-fr.pdf", title: "Note conceptuelle du pilote", summary: "Le programme proposé : objectifs, sélection, déroulé, suivi, risques et partenariat recherché." },
    { key: "presentation", file: "/downloads/weblack-presentation-fr.pdf", title: "Présentation de rendez-vous", summary: "L’essentiel en quelques écrans, pour un premier échange." },
  ],
  en: [
    { key: "capacity", file: "/downloads/weblack-capability-statement-en.pdf", title: "Capability statement", summary: "WEBLACK’s role, method, offers, references and working framework." },
    { key: "pilot-note", file: "/downloads/weblack-pilot-concept-note-en.pdf", title: "Pilot concept note", summary: "The proposed programme: objectives, selection, phases, monitoring, risks and the partnership sought." },
    { key: "presentation", file: "/downloads/weblack-presentation-en.pdf", title: "Meeting presentation", summary: "The essentials in a few slides, for a first conversation." },
  ],
};
