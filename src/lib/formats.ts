/**
 * Les cinq offres de WEBLACK : une seule source pour l'accueil, Programmes,
 * les fiches, le formulaire de contact, llms.txt et les documents PDF.
 *
 * RÈGLE : ce sont des propositions de mission, pas des réalisations. Durée,
 * zone, effectif, calendrier et budget ne sont pas écrits ici : ils attendent
 * une validation (PENDING.offers dans lib/contact.ts, DONNEES-A-FOURNIR.md).
 */
import type { Lang } from "../i18n/ui.ts";
import { OFFER_KEYS } from "../../functions/lib/inquiryOptions.ts";

export { OFFER_KEYS };
export type OfferKey = (typeof OFFER_KEYS)[number];

export const OFFER_ROUTES: Record<OfferKey, string> = {
  diagnosis: "/offres/diagnostic",
  design: "/offres/conception",
  pilot: "/offres/pilote",
  market: "/offres/marches",
  evaluation: "/offres/evaluation",
};
/** Expertises mobilisées, par clé de route (lib/services.ts). */
export const OFFER_SERVICES: Record<OfferKey, readonly string[]> = {
  diagnosis: ["/expertises/ingenierie"],
  design: ["/expertises/ingenierie"],
  pilot: ["/expertises/entreprises", "/expertises/pilotage"],
  market: ["/expertises/marches"],
  evaluation: ["/expertises/pilotage"],
};

export interface Offer {
  key: OfferKey;
  name: string;
  /** La question que se pose l'institution : titre de la fiche. */
  question: string;
  summary: string;
  audience: string;
  problem: string;
  scope: string[];
  steps: { title: string; body: string }[];
  deliverables: string[];
  indicators: string[];
  prerequisites: string[];
  cta: string;
  seoTitle: string;
  seoDescription: string;
}

export const OFFERS: Record<Lang, Offer[]> = {
  fr: [
    {
      key: "diagnosis",
      name: "Diagnostic créatif territorial ou sectoriel",
      question: "De quoi cette filière a-t-elle besoin ?",
      summary: "Une lecture structurée d’un territoire ou d’un secteur, pour décider sur des faits avant d’engager un budget.",
      audience: "Institutions qui préparent une stratégie, un appel ou un programme.",
      problem: "Les entreprises créatives sont souvent petites, dispersées et peu présentes dans les données disponibles. Une décision prise sans les avoir écoutées risque de répondre à un besoin supposé.",
      scope: [
        "Périmètre et questions fixés avec l’institution",
        "Revue des études et des dispositifs existants",
        "Entretiens avec des entreprises, des ateliers et des acteurs du marché",
        "Forces, freins et besoins, par type d’entreprise",
        "Pistes d’action classées selon leur faisabilité",
      ],
      steps: [
        { title: "Cadrer", body: "Fixer le territoire, les métiers concernés et la décision à éclairer." },
        { title: "Recueillir", body: "Lire l’existant, puis mener les entretiens selon une même grille." },
        { title: "Analyser", body: "Croiser les sources et distinguer les faits des perceptions." },
        { title: "Restituer", body: "Présenter les constats et discuter les priorités avec l’institution." },
      ],
      deliverables: ["Note de cadrage", "Grille d’entretien", "Rapport de diagnostic", "Note de priorités pour la décision"],
      indicators: ["Diversité des métiers et des territoires entendus", "Part des constats appuyés par plusieurs sources", "Priorités retenues par l’institution"],
      prerequisites: ["Une question à éclairer et un décideur identifié", "L’accès aux études déjà disponibles", "Un relais sur place pour joindre les entreprises"],
      cta: "Demander un diagnostic",
      seoTitle: "Diagnostic créatif territorial ou sectoriel",
      seoDescription: "Un diagnostic de filière ou de territoire pour les industries créatives : entretiens, analyse des besoins et priorités d’action remises à l’institution.",
    },
    {
      key: "design",
      name: "Sprint de conception de programme",
      question: "Comment passer d’une priorité à un programme ?",
      summary: "Un travail resserré avec vos équipes, pour transformer une priorité en dossier de programme prêt à être instruit.",
      audience: "Équipes qui disposent d’une priorité ou d’un budget, mais pas encore d’un programme écrit.",
      problem: "Entre l’intention et l’exécution manquent souvent un parcours réaliste, des responsabilités claires et des indicateurs fixés à temps. Les corriger après le lancement coûte davantage.",
      scope: [
        "Objectifs, publics et critères de sélection",
        "Parcours, contenus et rythme d’accompagnement",
        "Gouvernance et rôles de chaque partie",
        "Hypothèses de budget et scénarios de mise en œuvre",
        "Cadre de suivi, risques et points de décision",
      ],
      steps: [
        { title: "Préparer", body: "Réunir les documents, les contraintes et les personnes qui décident." },
        { title: "Concevoir ensemble", body: "Arrêter en ateliers le public, le parcours et la gouvernance." },
        { title: "Éprouver", body: "Confronter le modèle à des professionnels et aux réalités du terrain." },
        { title: "Écrire", body: "Remettre un dossier complet, relu avec l’institution." },
      ],
      deliverables: ["Dossier de programme", "Cadre logique et indicateurs", "Scénarios de budget", "Plan de mise en œuvre", "Registre des risques"],
      indicators: ["Décisions arrêtées à l’issue des ateliers", "Indicateurs dotés d’une source et d’un responsable", "Dossier jugé recevable par l’instance qui décide"],
      prerequisites: ["Une priorité validée en interne", "Des interlocuteurs disponibles pour les ateliers", "Un ordre de grandeur budgétaire, même provisoire"],
      cta: "Préparer un sprint",
      seoTitle: "Sprint de conception de programme",
      seoDescription: "Un sprint de conception pour transformer une priorité institutionnelle en dossier de programme : parcours, gouvernance, budget, indicateurs et risques.",
    },
    {
      key: "pilot",
      name: "Programme pilote avec cohorte",
      question: "Comment vérifier qu’un modèle fonctionne ?",
      summary: "Un groupe d’entreprises accompagné du diagnostic à l’évaluation, pour éprouver un modèle avant de l’étendre.",
      audience: "Institutions prêtes à financer une première édition et à en suivre les résultats.",
      problem: "Étendre un programme non testé expose à répéter ses défauts à plus grande échelle. Un pilote montre ce qui change réellement, pour qui et à quelles conditions.",
      scope: [
        "Appel à candidatures et sélection sur critères publics",
        "Diagnostic individuel et point de départ mesuré",
        "Ateliers, mentorat et plans de développement",
        "Préparation commerciale et mises en relation",
        "Évaluation finale et recommandations",
      ],
      steps: [
        { title: "Sélectionner", body: "Publier l’appel, étudier les dossiers et motiver chaque décision." },
        { title: "Structurer", body: "Établir le point de départ, puis travailler la gestion, les coûts et l’offre." },
        { title: "Relier", body: "Préparer chaque entreprise et organiser des rencontres ciblées." },
        { title: "Évaluer", body: "Comparer au point de départ et décider des suites avec l’institution." },
      ],
      deliverables: ["Appel et grille de sélection", "Diagnostics et plans de développement", "Supports et outils de gestion", "Dossiers commerciaux", "Rapport d’évaluation"],
      indicators: ["Assiduité et avancement des plans", "Usage réel des outils de gestion", "Contacts qualifiés et suites données", "Écart constaté avec le point de départ"],
      prerequisites: ["Une institution qui commande et finance", "Un relais local et un lieu d’accueil", "Une gouvernance et un comité de sélection convenus par écrit"],
      cta: "Construire un pilote",
      seoTitle: "Programme pilote avec cohorte d’entreprises",
      seoDescription: "Un programme pilote pour entreprises créatives, de la sélection à l’évaluation, proposé aux institutions qui veulent éprouver un modèle avant de l’étendre.",
    },
    {
      key: "market",
      name: "Mission d’accès aux marchés",
      question: "Ces entreprises sont-elles prêtes à vendre ?",
      summary: "Une préparation commerciale suivie de rencontres ciblées, pour des entreprises dont l’offre est déjà constituée.",
      audience: "Institutions, réseaux et programmes qui accompagnent des entreprises créatives.",
      problem: "Une rencontre professionnelle organisée trop tôt laisse peu de suites. Il faut d’abord un prix juste, des délais tenables et des documents clairs.",
      scope: [
        "Évaluation de la maturité commerciale",
        "Travail sur la gamme, les prix et les conditions de vente",
        "Dossier de présentation de chaque entreprise",
        "Recherche et qualification d’interlocuteurs",
        "Organisation des rencontres et suivi des échanges",
      ],
      steps: [
        { title: "Évaluer", body: "Situer chaque entreprise avec la même grille de maturité." },
        { title: "Préparer", body: "Compléter l’offre, les prix et les supports avant toute rencontre." },
        { title: "Mettre en relation", body: "Organiser des rendez-vous utiles aux deux parties." },
        { title: "Suivre", body: "Consigner les suites et rendre compte à l’institution." },
      ],
      deliverables: ["Grille de maturité commerciale", "Dossiers de présentation", "Programme de rencontres", "Relevé des contacts et des suites"],
      indicators: ["Entreprises dotées d’un dossier complet", "Rencontres tenues avec un interlocuteur qualifié", "Suites données : échantillon, devis ou commande"],
      prerequisites: ["Des entreprises déjà en activité", "Une capacité de production connue", "Un marché ou un type d’acheteur visé"],
      cta: "Préparer l’accès aux marchés",
      seoTitle: "Mission d’accès aux marchés créatifs",
      seoDescription: "Préparation commerciale et rencontres professionnelles pour entreprises de mode, de design et d’artisanat. Aucune vente n’est garantie, chaque suite est consignée.",
    },
    {
      key: "evaluation",
      name: "Suivi, évaluation et capitalisation",
      question: "Que retenir de ce qui a été fait ?",
      summary: "Un cadre de mesure et une lecture extérieure d’un programme, pour décider de sa suite et transmettre ses enseignements.",
      audience: "Institutions et opérateurs dont un programme est en préparation, en cours ou terminé.",
      problem: "Un bilan d’activités dit ce qui a été organisé, rarement ce qui a changé. Sans point de départ ni méthode constante, les résultats restent difficiles à défendre.",
      scope: [
        "Indicateurs, sources et calendrier de collecte",
        "Outils de suivi adaptés à des entreprises de petite taille",
        "Entretiens avec les participants et les partenaires",
        "Analyse des écarts et des autres explications possibles",
        "Enseignements et recommandations",
      ],
      steps: [
        { title: "Définir", body: "Choisir peu d’indicateurs, utiles à une décision." },
        { title: "Collecter", body: "Relever les mêmes données, selon une méthode constante." },
        { title: "Interpréter", body: "Comparer, vérifier et exposer les limites." },
        { title: "Transmettre", body: "Restituer aux parties prenantes et documenter la méthode." },
      ],
      deliverables: ["Plan de suivi et d’évaluation", "Tableau de suivi", "Rapport d’évaluation", "Note d’enseignements"],
      indicators: ["Données recueillies complètes et vérifiables", "Recommandations suivies d’une décision", "Enseignements réutilisés dans une action suivante"],
      prerequisites: ["L’accès aux données et aux participants", "Un accord sur la confidentialité et la diffusion", "Une personne référente au sein de l’institution"],
      cta: "Évaluer un programme",
      seoTitle: "Suivi, évaluation et capitalisation",
      seoDescription: "Cadre de suivi, évaluation et enseignements pour les programmes consacrés aux industries créatives : indicateurs utiles, méthode constante, limites exposées.",
    },
  ],
  en: [
    {
      key: "diagnosis",
      name: "Creative diagnosis of a territory or sector",
      question: "What does this sector need?",
      summary: "A structured reading of a territory or sector, so that decisions rest on facts before a budget is committed.",
      audience: "Institutions preparing a strategy, a call or a programme.",
      problem: "Creative businesses are often small, scattered and barely visible in available data. A decision made without hearing from them may answer an assumed need.",
      scope: [
        "Scope and questions set with the institution",
        "Review of existing studies and support schemes",
        "Interviews with businesses, workshops and market players",
        "Strengths, obstacles and needs by type of business",
        "Options for action ranked by feasibility",
      ],
      steps: [
        { title: "Scope", body: "Set the territory, the trades concerned and the decision to inform." },
        { title: "Gather", body: "Read what exists, then hold interviews using one common guide." },
        { title: "Analyse", body: "Cross-check sources and separate facts from perceptions." },
        { title: "Report back", body: "Present the findings and discuss priorities with the institution." },
      ],
      deliverables: ["Scoping note", "Interview guide", "Diagnostic report", "Priorities note for decision-makers"],
      indicators: ["Range of trades and places heard", "Share of findings supported by several sources", "Priorities adopted by the institution"],
      prerequisites: ["A question to answer and an identified decision-maker", "Access to existing studies", "A local contact to reach businesses"],
      cta: "Request a diagnosis",
      seoTitle: "Creative diagnosis of a territory or sector",
      seoDescription: "A territory or sector diagnosis for the creative industries: interviews, analysis of needs and priorities for action delivered to the institution.",
    },
    {
      key: "design",
      name: "Programme design sprint",
      question: "How does a priority become a programme?",
      summary: "Focused work with your teams to turn a priority into a programme file ready for review.",
      audience: "Teams with a priority or a budget, but no written programme yet.",
      problem: "Between intention and delivery, a realistic pathway, clear responsibilities and timely indicators are often missing. Correcting them after launch costs more.",
      scope: [
        "Objectives, audiences and selection criteria",
        "Pathway, content and pace of support",
        "Governance and the role of each party",
        "Budget assumptions and delivery scenarios",
        "Monitoring framework, risks and decision points",
      ],
      steps: [
        { title: "Prepare", body: "Bring together documents, constraints and the people who decide." },
        { title: "Design together", body: "Settle the audience, pathway and governance in workshops." },
        { title: "Test", body: "Put the model to professionals and to conditions on the ground." },
        { title: "Write", body: "Deliver a complete file, reviewed with the institution." },
      ],
      deliverables: ["Programme file", "Logical framework and indicators", "Budget scenarios", "Implementation plan", "Risk register"],
      indicators: ["Decisions settled by the end of the workshops", "Indicators with a source and an owner", "File accepted for review by the deciding body"],
      prerequisites: ["A priority approved internally", "People available for the workshops", "An order of magnitude for the budget, even provisional"],
      cta: "Plan a sprint",
      seoTitle: "Programme design sprint",
      seoDescription: "A design sprint that turns an institutional priority into a programme file: pathway, governance, budget, indicators and risks.",
    },
    {
      key: "pilot",
      name: "Pilot programme with a cohort",
      question: "How do we check that a model works?",
      summary: "A group of businesses supported from diagnosis to evaluation, to test a model before extending it.",
      audience: "Institutions ready to fund a first edition and follow its results.",
      problem: "Extending an untested programme risks repeating its faults on a larger scale. A pilot shows what actually changes, for whom and under which conditions.",
      scope: [
        "Call for applications and selection on published criteria",
        "Individual diagnosis and measured baseline",
        "Workshops, mentoring and development plans",
        "Commercial preparation and introductions",
        "Final evaluation and recommendations",
      ],
      steps: [
        { title: "Select", body: "Publish the call, review applications and give reasons for each decision." },
        { title: "Structure", body: "Set the baseline, then work on management, costs and offer." },
        { title: "Connect", body: "Prepare each business and arrange targeted meetings." },
        { title: "Evaluate", body: "Compare with the baseline and decide what follows with the institution." },
      ],
      deliverables: ["Call and selection grid", "Diagnoses and development plans", "Training materials and management tools", "Commercial files", "Evaluation report"],
      indicators: ["Attendance and progress against plans", "Actual use of management tools", "Qualified contacts and follow-up", "Measured change from the baseline"],
      prerequisites: ["An institution that commissions and funds", "A local partner and a venue", "Governance and a selection committee agreed in writing"],
      cta: "Build a pilot",
      seoTitle: "Pilot programme with a business cohort",
      seoDescription: "A pilot programme for creative businesses, from selection to evaluation, offered to institutions that want to test a model before extending it.",
    },
    {
      key: "market",
      name: "Market access assignment",
      question: "Are these businesses ready to sell?",
      summary: "Commercial preparation followed by targeted meetings, for businesses whose offer already exists.",
      audience: "Institutions, networks and programmes that support creative businesses.",
      problem: "An industry meeting arranged too early leads to little. A fair price, realistic lead times and clear documents have to come first.",
      scope: [
        "Assessment of commercial readiness",
        "Work on range, pricing and terms of sale",
        "A presentation file for each business",
        "Identification and qualification of contacts",
        "Arrangement of meetings and follow-up",
      ],
      steps: [
        { title: "Assess", body: "Place each business on the same readiness grid." },
        { title: "Prepare", body: "Complete the offer, prices and materials before any meeting." },
        { title: "Introduce", body: "Arrange meetings that are useful to both parties." },
        { title: "Follow up", body: "Record what happens next and report to the institution." },
      ],
      deliverables: ["Commercial readiness grid", "Presentation files", "Schedule of meetings", "Record of contacts and follow-up"],
      indicators: ["Businesses with a complete file", "Meetings held with a qualified contact", "Follow-up: sample, quotation or order"],
      prerequisites: ["Businesses already trading", "A known production capacity", "A target market or type of buyer"],
      cta: "Prepare market access",
      seoTitle: "Market access for creative businesses",
      seoDescription: "Commercial preparation and industry meetings for fashion, design and craft businesses. No sale is guaranteed, and every follow-up is recorded.",
    },
    {
      key: "evaluation",
      name: "Monitoring, evaluation and learning",
      question: "What should we take from what was done?",
      summary: "A measurement framework and an outside reading of a programme, to decide what follows and share what was learned.",
      audience: "Institutions and operators with a programme in preparation, under way or completed.",
      problem: "An activity report says what was organised, rarely what changed. Without a baseline or a consistent method, results remain hard to defend.",
      scope: [
        "Indicators, sources and collection calendar",
        "Monitoring tools suited to small businesses",
        "Interviews with participants and partners",
        "Analysis of change and other possible explanations",
        "Lessons and recommendations",
      ],
      steps: [
        { title: "Define", body: "Choose few indicators, each useful to a decision." },
        { title: "Collect", body: "Record the same data using a consistent method." },
        { title: "Interpret", body: "Compare, verify and set out the limitations." },
        { title: "Share", body: "Report to stakeholders and document the method." },
      ],
      deliverables: ["Monitoring and evaluation plan", "Monitoring table", "Evaluation report", "Lessons-learned note"],
      indicators: ["Complete and verifiable data collected", "Recommendations followed by a decision", "Lessons reused in a later action"],
      prerequisites: ["Access to data and participants", "Agreement on confidentiality and circulation", "A reference person within the institution"],
      cta: "Evaluate a programme",
      seoTitle: "Monitoring, evaluation and learning",
      seoDescription: "Monitoring framework, evaluation and lessons for programmes in the creative industries: useful indicators, a consistent method, stated limitations.",
    },
  ],
};

/** Ce qui se fixe au contrat, dit une fois par fiche. */
export const OFFER_TERMS: Record<Lang, string> = {
  fr: "La durée, le territoire, l’effectif et le budget se fixent ensemble. Ils figurent dans la proposition écrite, avant tout engagement.",
  en: "Duration, territory, number of participants and budget are agreed together. They appear in the written proposal, before any commitment.",
};
