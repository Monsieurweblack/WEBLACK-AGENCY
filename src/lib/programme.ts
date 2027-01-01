/**
 * Le cycle de programme, le programme proposé et le cadre d'impact.
 *
 * RÈGLE : le programme pilote est un MODÈLE PROPOSÉ. Il n'a pas été réalisé,
 * n'a ni financeur, ni partenaire, ni participant. Chaque page qui le montre
 * le dit UNE fois (statusText), comme une invitation à le construire. Ne
 * retirer cette mention qu'avec un contrat signé.
 *
 * CYCLE est la seule version de la méthode ; les autres pages y renvoient.
 */
import type { Lang } from "../i18n/ui.ts";

export interface Item {
  title: string;
  body: string;
}

/** Les six étapes d'un programme, de la commande à l'évaluation. */
export const CYCLE: Record<Lang, Item[]> = {
  fr: [
    { title: "Diagnostiquer", body: "Lire la filière, le territoire et les besoins des entreprises visées." },
    { title: "Concevoir", body: "Fixer les objectifs, le parcours, le budget et le cadre de suivi." },
    { title: "Sélectionner", body: "Ouvrir un appel, appliquer des critères publics, motiver chaque décision." },
    { title: "Accompagner", body: "Former, structurer et suivre chaque entreprise selon son plan." },
    { title: "Relier", body: "Préparer puis organiser les rencontres avec les acteurs du marché." },
    { title: "Évaluer", body: "Comparer au point de départ, rendre compte et transmettre les enseignements." },
  ],
  en: [
    { title: "Diagnose", body: "Read the sector, the territory and the needs of the businesses concerned." },
    { title: "Design", body: "Set objectives, pathway, budget and monitoring framework." },
    { title: "Select", body: "Open a call, apply published criteria and give reasons for each decision." },
    { title: "Support", body: "Train, structure and mentor each business against its own plan." },
    { title: "Connect", body: "Prepare, then arrange, meetings with market players." },
    { title: "Evaluate", body: "Compare with the baseline, report and pass on what was learned." },
  ],
};

interface ProgrammeCopy {
  name: string;
  subtitle: string;
  /** Mention obligatoire partout où le programme apparaît. */
  status: string;
  statusText: string;
  seoTitle: string;
  seoDescription: string;
  lead: string;
  facts: { label: string; value: string }[];
  objectives: string[];
  beneficiaries: Item[];
  selection: string[];
  selectionNote: string;
  phases: { when: string; title: string; body: string; output: string }[];
  delivery: Item[];
  outputs: string[];
  monitoring: Item[];
  partnership: { who: string; role: string }[];
  /** Ce qui est prêt, ce qui se négocie, ce qui manque encore. */
  readiness: { title: string; items: string[] }[];
}

export const PROGRAMME: Record<Lang, ProgrammeCopy> = {
  fr: {
    name: "Programme WEBLACK pour les entreprises créatives",
    subtitle: "Développement professionnel, structuration d’entreprise et accès aux marchés pour les entrepreneurs de la mode, du design et de l’artisanat.",
    status: "Programme pilote proposé",
    statusText: "Ce modèle est prêt à être adapté. Il n’a pas encore été réalisé et n’a ni financeur ni partenaire engagé : nous cherchons l’institution avec laquelle le construire.",
    seoTitle: "Programme pour les entreprises créatives",
    seoDescription: "Un modèle de programme proposé aux institutions : six mois pour structurer quinze entreprises de mode, de design et d’artisanat, et préparer leur accès aux marchés.",
    lead: "Un parcours de six mois, pensé pour des entreprises créatives déjà en activité et proposé aux institutions qui souhaitent renforcer une filière.",
    facts: [
      { label: "Participants", value: "15 entreprises" },
      { label: "Durée", value: "6 mois" },
      { label: "Zone envisagée", value: "Un pays francophone d’Afrique de l’Ouest, à choisir avec l’institution partenaire" },
      { label: "Secteurs", value: "Mode, design, artisanat" },
    ],
    objectives: [
      "Structurer la gestion, les coûts et l’organisation de chaque entreprise.",
      "Renforcer les compétences professionnelles des dirigeants et de leurs équipes.",
      "Préparer une offre commerciale présentable à des acheteurs et à des partenaires.",
      "Remettre à l’institution une évaluation exploitable pour décider de la suite.",
    ],
    beneficiaries: [
      { title: "Créateurs de mode et designers indépendants", body: "Une activité engagée, des pièces déjà vendues, une organisation à consolider." },
      { title: "Marques émergentes", body: "Une identité installée, une production à fiabiliser et des marchés à ouvrir." },
      { title: "Artisans et ateliers", body: "Un savoir-faire maîtrisé, une offre et des prix à structurer." },
    ],
    selection: [
      "Une activité réelle dans la mode, le design ou l’artisanat",
      "La qualité et la singularité du travail",
      "Le potentiel de développement de l’entreprise",
      "La disponibilité du dirigeant pendant les six mois",
      "La diversité de la cohorte : métiers, territoires, femmes et hommes",
    ],
    selectionNote: "Appel public, dossier écrit, entretien, puis décision d’un comité associant l’institution partenaire. Les critères sont publiés avec l’appel et chaque candidat reçoit une réponse.",
    phases: [
      { when: "Mois 1", title: "Diagnostic", body: "Point de départ de chaque entreprise, entretien individuel et plan de développement.", output: "15 diagnostics et 15 plans prévus" },
      { when: "Mois 2 et 3", title: "Structuration", body: "Ateliers sur le modèle économique, les coûts, les prix, la gestion et la production.", output: "Outils de gestion mis en place" },
      { when: "Mois 4 et 5", title: "Offre et marché", body: "Mentorat de métier, mise au point de l’offre, des tarifs et des supports commerciaux.", output: "Un dossier commercial par entreprise" },
      { when: "Mois 6", title: "Mise en relation et évaluation", body: "Rencontres professionnelles préparées, mesure finale et bilan avec l’institution.", output: "Rapport d’évaluation remis à l’institution" },
    ],
    delivery: [
      { title: "Ateliers collectifs", body: "Des sessions courtes en présentiel, fondées sur les cas des participants." },
      { title: "Suivi individuel", body: "Des rendez-vous réguliers avec un mentor, sur place ou à distance." },
      { title: "Rencontres professionnelles", body: "Des échanges ciblés avec des acheteurs, des distributeurs et des acteurs de la filière." },
    ],
    outputs: [
      "Un diagnostic initial et un diagnostic final pour chaque entreprise",
      "Un plan de développement individuel",
      "Une méthode de calcul des coûts et des prix",
      "Un dossier commercial prêt à être présenté",
      "Un rapport d’évaluation et une note d’enseignements",
    ],
    monitoring: [
      { title: "Point de départ", body: "Les mêmes données sont relevées pour chaque entreprise avant la première session." },
      { title: "Suivi mensuel", body: "Participation, avancement des plans, difficultés rencontrées et mesures prises." },
      { title: "Évaluation finale", body: "Comparaison avec le point de départ et entretien avec chaque participant." },
      { title: "Regard différé", body: "Un point après la fin du programme, si l’institution le retient, pour observer ce qui dure." },
    ],
    partnership: [
      { who: "L’institution partenaire", role: "Commande et finance le programme, fixe les priorités, siège au comité de sélection et reçoit les rapports." },
      { who: "WEBLACK", role: "Conçoit, coordonne et met en œuvre le programme ; répond de son exécution et de son évaluation." },
      { who: "Les partenaires locaux", role: "Apportent un lieu, une connaissance du territoire et un relais auprès des professionnels." },
      { who: "Les experts mobilisés", role: "Interviennent selon leur spécialité, sur mission définie et contractualisée." },
    ],
    readiness: [
      { title: "Ce qui est défini", items: ["Les objectifs et le déroulé en quatre temps", "Les critères de sélection proposés", "Les livrables et le cadre de suivi"] },
      { title: "Ce qui se convient avec l’institution", items: ["Le pays, les dates et l’effectif", "Le budget et sa répartition", "La gouvernance et le format des rapports"] },
      { title: "Ce qui reste à décider", items: ["L’institution partenaire", "Les relais locaux et les experts mobilisés", "La composition du comité de sélection"] },
    ],
  },
  en: {
    name: "WEBLACK Creative Enterprise Programme",
    subtitle: "Professional Development, Business Structuring and Market Access for Fashion, Design and Craft Entrepreneurs.",
    status: "Proposed pilot programme",
    statusText: "This model is ready to be adapted. It has not yet been delivered and has no committed funder or partner: we are looking for the institution to build it with.",
    seoTitle: "WEBLACK Creative Enterprise Programme",
    seoDescription: "A proposed programme model for institutions: six months to structure fifteen fashion, design and craft businesses and prepare their access to markets.",
    lead: "A six-month pathway for creative businesses already in operation, offered to institutions that want to strengthen a sector.",
    facts: [
      { label: "Participants", value: "15 businesses" },
      { label: "Duration", value: "6 months" },
      { label: "Region considered", value: "One francophone West African country, to be selected with the partner institution" },
      { label: "Sectors", value: "Fashion, design, craft" },
    ],
    objectives: [
      "Structure the management, costing and organisation of each business.",
      "Strengthen the professional skills of founders and their teams.",
      "Prepare a commercial offer fit to be shown to buyers and partners.",
      "Give the institution an evaluation it can use to decide what comes next.",
    ],
    beneficiaries: [
      { title: "Independent fashion and product designers", body: "Trading already, with pieces sold and an organisation to consolidate." },
      { title: "Emerging brands", body: "An established identity, production to make reliable and markets to open." },
      { title: "Artisans and workshops", body: "Mastered skills, with an offer and prices still to be structured." },
    ],
    selection: [
      "A genuine activity in fashion, design or craft",
      "The quality and singularity of the work",
      "The development potential of the business",
      "The founder’s availability over the six months",
      "A balanced cohort across trades, places and gender",
    ],
    selectionNote: "An open call, a written application, an interview, then a decision by a committee that includes the partner institution. Criteria are published with the call and every applicant receives an answer.",
    phases: [
      { when: "Month 1", title: "Diagnosis", body: "A baseline for each business, an individual interview and a development plan.", output: "15 diagnoses and 15 plans expected" },
      { when: "Months 2 and 3", title: "Structuring", body: "Workshops on business model, costing, pricing, management and production.", output: "Management tools in place" },
      { when: "Months 4 and 5", title: "Offer and market", body: "Trade mentoring, with work on the offer, price lists and sales materials.", output: "One commercial file per business" },
      { when: "Month 6", title: "Connections and evaluation", body: "Prepared industry meetings, final measurement and review with the institution.", output: "Evaluation report delivered to the institution" },
    ],
    delivery: [
      { title: "Group workshops", body: "Short in-person sessions built around participants’ own cases." },
      { title: "Individual mentoring", body: "Regular meetings with a mentor, on site or remotely." },
      { title: "Industry meetings", body: "Targeted conversations with buyers, distributors and sector professionals." },
    ],
    outputs: [
      "An initial and a final diagnosis for each business",
      "An individual development plan",
      "A costing and pricing method",
      "A commercial file ready to present",
      "An evaluation report and a lessons-learned note",
    ],
    monitoring: [
      { title: "Baseline", body: "The same data is collected from every business before the first session." },
      { title: "Monthly monitoring", body: "Attendance, progress against plans, difficulties met and action taken." },
      { title: "Final evaluation", body: "Comparison with the baseline and an interview with each participant." },
      { title: "Later review", body: "A check after the programme ends, if the institution includes it, to see what has lasted." },
    ],
    partnership: [
      { who: "Partner institution", role: "Commissions and funds the programme, sets priorities, sits on the selection committee and receives the reports." },
      { who: "WEBLACK", role: "Designs, coordinates and implements the programme, and is accountable for its delivery and evaluation." },
      { who: "Local partners", role: "Provide a venue, knowledge of the territory and links to professionals." },
      { who: "Associated experts", role: "Contribute in their field, on defined and contracted assignments." },
    ],
    readiness: [
      { title: "What is defined", items: ["Objectives and the four-phase schedule", "Proposed selection criteria", "Outputs and the monitoring framework"] },
      { title: "What is agreed with the institution", items: ["Country, dates and number of participants", "Budget and how it is allocated", "Governance and reporting format"] },
      { title: "What remains to be decided", items: ["The partner institution", "Local partners and the experts engaged", "Membership of the selection committee"] },
    ],
  },
};

/**
 * WEBLACK Perspective, appliquée : chaque terme décide de quelque chose dans
 * le programme. Affichée sur Programmes, sous la méthode.
 */
export const PERSPECTIVE: Record<Lang, { title: string; stage: string; body: string }[]> = {
  fr: [
    { title: "Potentiel", stage: "Sélection", body: "Le dossier est lu pour ce que l’entreprise peut devenir, à partir d’un travail déjà visible. Les critères sont publiés et chaque décision est motivée." },
    { title: "Talent", stage: "Accompagnement", body: "Le diagnostic sépare le savoir-faire acquis des compétences à compléter. La formation porte sur les secondes." },
    { title: "Valeur", stage: "Structuration", body: "Coûts, prix, offre et organisation donnent au savoir-faire une forme économique." },
    { title: "Opportunité", stage: "Mise en relation", body: "Une rencontre est organisée lorsque l’offre et la capacité de production sont prêtes." },
    { title: "Impact", stage: "Évaluation", body: "Les changements sont comparés au point de départ et présentés avec leurs limites." },
  ],
  en: [
    { title: "Potential", stage: "Selection", body: "Applications are read for what the business can become, starting from work that already exists. Criteria are published and each decision is explained." },
    { title: "Talent", stage: "Support", body: "The diagnosis separates skills already mastered from those to be developed. Training addresses the latter." },
    { title: "Value", stage: "Structuring", body: "Costing, pricing, offer and organisation give a skill its economic form." },
    { title: "Opportunity", stage: "Connections", body: "A meeting is arranged once the offer and production capacity are ready." },
    { title: "Impact", stage: "Evaluation", body: "Changes are compared with the baseline and presented with their limitations." },
  ],
};

/** Ce qui suit une prise de contact. Aucun délai chiffré : voir PENDING.responseTime. */
export const NEXT_STEPS: Record<Lang, Item[]> = {
  fr: [
    { title: "Vous exposez votre priorité", body: "Par le formulaire, par e-mail ou par téléphone : le public visé, le territoire, l’échéance." },
    { title: "Nous étudions le contexte", body: "Le besoin, la filière et la zone envisagée sont lus avant tout échange." },
    { title: "Nous cadrons ensemble", body: "Un échange précise le périmètre, les contraintes et les critères de décision." },
    { title: "Nous proposons un cadre adapté", body: "Si le cadre convient aux deux parties, une proposition écrite réunit méthode, livrables, calendrier et budget." },
  ],
  en: [
    { title: "You set out your priority", body: "Through the form, by email or by phone: who it is for, where, and by when." },
    { title: "We study the context", body: "The need, the sector and the region considered are reviewed before we speak." },
    { title: "We scope it together", body: "A conversation clarifies scope, constraints and decision criteria." },
    { title: "We propose a suitable framework", body: "If the framework suits both parties, a written proposal sets out method, deliverables, calendar and budget." },
  ],
};

/** Réalisations, effets, impact : trois niveaux, jamais confondus. */
export const RESULT_LEVELS: Record<Lang, { title: string; body: string; examples: string[]; when: string }[]> = {
  fr: [
    { title: "Réalisations", body: "Ce que le programme a directement produit.", examples: ["Entreprises diagnostiquées", "Heures de mentorat assurées", "Dossiers commerciaux finalisés"], when: "Mesurées pendant le programme" },
    { title: "Effets", body: "Ce qui a changé pour les entreprises accompagnées.", examples: ["Usage régulier d’un outil de gestion", "Prix fondés sur un calcul de coûts", "Relations commerciales ouvertes"], when: "Mesurés à la fin, face au point de départ" },
    { title: "Impact à long terme", body: "Ce qui dure, et la part que le programme a pu y prendre.", examples: ["Activité maintenue dans le temps", "Emplois et revenus", "Structuration de la filière"], when: "Observé plus tard, avec prudence" },
  ],
  en: [
    { title: "Outputs", body: "What the programme directly produced.", examples: ["Businesses diagnosed", "Mentoring hours delivered", "Commercial files completed"], when: "Measured during the programme" },
    { title: "Outcomes", body: "What changed for the businesses supported.", examples: ["Regular use of a management tool", "Prices based on actual costing", "Commercial relationships opened"], when: "Measured at the end, against the baseline" },
    { title: "Long-term impact", body: "What lasts, and how far the programme may have contributed.", examples: ["Business still trading over time", "Jobs and income", "A better-structured sector"], when: "Observed later, and with caution" },
  ],
};
