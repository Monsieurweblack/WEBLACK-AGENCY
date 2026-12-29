/**
 * Pour les organisations — les offres du bras agence, une seule source.
 *
 * Chaque offre nomme son livrable et porte son propre appel. `need` et
 * `service` préremplissent /commencer/organisation/ avec des valeurs que le
 * serveur connaît (functions/lib/inquiryOptions.ts, vérifié par test).
 * Aucun prix, délai, client ni résultat ici : voir DONNEES-A-FOURNIR.md.
 */
import type { Lang } from "../i18n/ui.ts";
import type { Need } from "../../functions/lib/inquiryOptions.ts";

export interface OrgOffer {
  name: string;
  body: string;
  deliverable: string;
  cta: string;
  /** Absent : l'offre mène au parcours « proposer une opportunité ». */
  need?: Need;
  service?: string;
}

/** `ancre` : les anciennes pages Créatif et Consulting redirigent ici (public/_redirects). */
interface OrgGroup {
  ancre: string;
  title: string;
  offers: OrgOffer[];
}

export interface OrgCopy {
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  h1: string;
  lead: string;
  groups: OrgGroup[];
  offers: OrgOffer[];
  deliverables: string[];
  faq: { question: string; answer: string }[];
}

const fr: OrgGroup[] = [
  {
    ancre: "casting",
    title: "Casting et programmation",
    offers: [
      { need: "casting", service: "connection", name: "Casting et mise en relation", body: "Une sélection de profils guidée par la direction artistique et les besoins réels du projet.", deliverable: "Une sélection de profils présentée pour votre projet.", cta: "Confier un casting" },
      { need: "casting", service: "event_partnership", name: "Programmation de talents", body: "La présence de talents dans un événement, composée avec ses organisateurs.", deliverable: "Une programmation, avec le rôle et les conditions de chacun.", cta: "Programmer des talents" },
    ],
  },
  {
    ancre: "creatif",
    title: "Création et production",
    offers: [
      { need: "production", service: "direction", name: "Direction créative et artistique", body: "L’univers visuel et narratif d’une marque ou d’un projet, traduit en choix concrets.", deliverable: "Une direction artistique écrite et illustrée.", cta: "Demander une direction créative" },
      { need: "production", service: "campaign", name: "Campagnes, contenus et éditorial", body: "La conception d’un récit visuel, puis sa production en photo, en vidéo ou en édition.", deliverable: "Les contenus photo, vidéo ou éditoriaux convenus.", cta: "Préparer une campagne" },
      { need: "production", service: "events", name: "Défilés, événements et expériences", body: "La mise en scène et la production d’un moment vécu, de l’idée à la conduite.", deliverable: "La mise en scène et la conduite de l’événement.", cta: "Préparer un événement" },
    ],
  },
  {
    ancre: "conseil",
    title: "Conseil et développement",
    offers: [
      { need: "consulting", service: "strategy", name: "Stratégie de marque et positionnement", body: "Ce que la marque affirme face à son marché, et les mots pour le dire.", deliverable: "Un diagnostic, un positionnement et ses messages clés.", cta: "Demander un conseil" },
      { need: "consulting", service: "cultural", name: "Intelligence culturelle", body: "Une lecture précise des codes, des publics et des dynamiques culturelles utiles à la décision.", deliverable: "Une note de lecture et ses recommandations.", cta: "Demander une lecture culturelle" },
      { need: "partnership", service: "partnerships", name: "Partenariats et nouveaux marchés", body: "L’identification et la structuration des alliances qui ouvrent un marché.", deliverable: "Une feuille de route priorisée.", cta: "Étudier un partenariat" },
    ],
  },
  {
    ancre: "opportunites",
    title: "Ouvrir une porte au réseau",
    offers: [
      { name: "Proposer une opportunité au réseau", body: "Commande, lieu, résidence, mentorat : votre proposition est examinée, puis publiée avec ses conditions.", deliverable: "Une annonce datée, relue avec vous avant sa publication.", cta: "Proposer une opportunité" },
    ],
  },
];

const en: OrgGroup[] = [
  {
    ancre: "casting",
    title: "Casting and programming",
    offers: [
      { need: "casting", service: "connection", name: "Casting and introductions", body: "A selection of profiles led by the art direction and the real needs of the project.", deliverable: "A selection of profiles presented for your project.", cta: "Entrust a casting" },
      { need: "casting", service: "event_partnership", name: "Talent programming", body: "The presence of talent at an event, shaped with its organisers.", deliverable: "A programme, with each person’s role and terms.", cta: "Programme talent" },
    ],
  },
  {
    ancre: "creative",
    title: "Creative and production",
    offers: [
      { need: "production", service: "direction", name: "Creative and art direction", body: "The visual and narrative world of a brand or project, translated into concrete choices.", deliverable: "A written, illustrated art direction.", cta: "Request creative direction" },
      { need: "production", service: "campaign", name: "Campaigns, content and editorial", body: "A visual narrative, designed and then produced in photography, video or print.", deliverable: "The agreed photo, video or editorial content.", cta: "Prepare a campaign" },
      { need: "production", service: "events", name: "Runway shows, events and experiences", body: "Staging and producing a live moment, from the idea to the running order.", deliverable: "The staging and running of the event.", cta: "Prepare an event" },
    ],
  },
  {
    ancre: "consulting",
    title: "Consulting and growth",
    offers: [
      { need: "consulting", service: "strategy", name: "Brand strategy and positioning", body: "What the brand stands for in its market, and the words to say it.", deliverable: "A diagnosis, a positioning and its key messages.", cta: "Request advice" },
      { need: "consulting", service: "cultural", name: "Cultural intelligence", body: "A precise reading of the codes, audiences and cultural dynamics that matter to the decision.", deliverable: "A written reading and its recommendations.", cta: "Request a cultural reading" },
      { need: "partnership", service: "partnerships", name: "Partnerships and new markets", body: "Identifying and structuring the alliances that open a market.", deliverable: "A prioritised roadmap.", cta: "Explore a partnership" },
    ],
  },
  {
    ancre: "opportunities",
    title: "Open a door to the network",
    offers: [
      { name: "Offer an opportunity to the network", body: "Commission, venue, residency, mentoring: your proposal is reviewed, then published with its terms.", deliverable: "A dated listing, reviewed with you before publication.", cta: "Offer an opportunity" },
    ],
  },
];

export const ORG_COPY: Record<Lang, OrgCopy> = {
  fr: {
    seoTitle: "Casting, production et conseil pour organisations",
    seoDescription: "Confiez un casting, proposez une opportunité, co-produisez un projet ou demandez un conseil : WEBLACK met son réseau de talents au service des organisations.",
    eyebrow: "Pour les organisations",
    h1: "Le réseau, au service de vos projets.",
    lead: "Marques, maisons, institutions, médias, lieux : confiez un casting, proposez une opportunité aux talents du réseau, co-produisez un projet, ou demandez un conseil. Un seul interlocuteur, un cadre écrit.",
    groups: fr,
    offers: fr.flatMap((group) => group.offers),
    deliverables: ["Un interlocuteur unique pendant toute la collaboration", "Un cadre écrit : rôle, calendrier, conditions", "Les livrables convenus pour chaque offre, relus avec vous"],
    faq: [
      { question: "Faut-il avoir un budget arrêté ?", answer: "Non. Les fourchettes sont un simple repère, y compris « à définir ensemble »." },
      { question: "Où WEBLACK intervient-elle ?", answer: "Partout où le projet et le réseau le demandent. Les deux projets documentés se sont tenus à Paris et à Bamako." },
      { question: "Travaillez-vous avec des institutions ?", answer: "Oui. Pour la Nuit du Textile Africain, à Bamako, le travail portait sur le repositionnement de l’événement et sa communication institutionnelle." },
      { question: "Faut-il choisir entre création et conseil ?", answer: "Non. Le conseil tranche le positionnement, la création lui donne une forme ; l’un peut suivre l’autre. Dans le doute, choisissez « Je ne sais pas encore »." },
    ],
  },
  en: {
    seoTitle: "Casting, production and consulting for organisations",
    seoDescription: "Entrust a casting, offer an opportunity, co-produce a project or ask for advice: WEBLACK puts its talent network at the service of organisations.",
    eyebrow: "For organisations",
    h1: "The network, at the service of your projects.",
    lead: "Brands, fashion houses, institutions, media, venues: entrust a casting, offer an opportunity to the network’s talent, co-produce a project or ask for advice. One point of contact, one written framework.",
    groups: en,
    offers: en.flatMap((group) => group.offers),
    deliverables: ["One point of contact throughout the collaboration", "A written framework: role, timeline, terms", "The agreed deliverables for each service, reviewed with you"],
    faq: [
      { question: "Do I need a fixed budget?", answer: "No. The ranges are simply a reference point, including “to be defined together”." },
      { question: "Where does WEBLACK work?", answer: "Wherever the project and the network call for it. The two documented projects took place in Paris and Bamako." },
      { question: "Do you work with institutions?", answer: "Yes. For the Nuit du Textile Africain in Bamako, the work covered the repositioning of the event and its institutional communication." },
      { question: "Do I have to choose between creative and consulting?", answer: "No. Consulting settles the positioning, creative work gives it form; one can follow the other. If in doubt, choose “Not sure yet”." },
    ],
  },
};
