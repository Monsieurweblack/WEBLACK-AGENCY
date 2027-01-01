/**
 * Les quatre expertises de WEBLACK, une seule source : accueil, Expertises,
 * pages de service, données structurées, llms.txt et recherche.
 *
 * Rien ici n'affirme un résultat, un client ou un programme livré : ce sont
 * des méthodes et des livrables proposés, définis au contrat à chaque mission.
 */
import type { Lang } from "../i18n/ui.ts";

export interface ServicePhoto {
  src: string;
  width: number;
  height: number;
  position?: string;
  alt: Record<Lang, string>;
  legende: string;
}

export interface Service {
  /** Clé interne de la route (src/i18n/routes.ts). */
  route: string;
  name: string;
  summary: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  lead: string;
  problem: string[];
  objective: string;
  scope: string[];
  method: { title: string; body: string }[];
  deliverables: string[];
  value: { title: string; body: string }[];
  engagement: string;
  cta: string;
  /** Appel de fin de page, propre à l'expertise. */
  ctaTitle: string;
  ctaLead: string;
}

export const SERVICE_ROUTES = ["/expertises/ingenierie", "/expertises/entreprises", "/expertises/marches", "/expertises/pilotage"] as const;

const fr: Service[] = [
  {
    route: SERVICE_ROUTES[0],
    name: "Conception et ingénierie de programmes",
    summary: "Du diagnostic au dossier de programme : objectifs, publics, parcours, budget, gouvernance et cadre de suivi.",
    seoTitle: "Conception et ingénierie de programmes",
    seoDescription: "WEBLACK conçoit des programmes pour les industries créatives : diagnostic, théorie du changement, parcours, budget, gouvernance et cadre de suivi.",
    h1: "Concevoir un programme qui peut être mis en œuvre.",
    lead: "Nous traduisons une intention institutionnelle en un programme complet : à qui il s’adresse, ce qu’il change, comment il se déroule et comment on le mesure.",
    problem: [
      "Une institution peut disposer d’un budget et d’une priorité claire sans disposer d’un programme. Entre les deux manquent souvent la connaissance fine des métiers, un parcours adapté à des entreprises de petite taille et un cadre de suivi défini avant le lancement.",
      "Conçu trop loin du terrain, un programme produit des activités. Il ne produit pas toujours des entreprises plus solides.",
    ],
    objective: "Remettre à l’institution un dossier de programme complet, chiffré et prêt à être décidé, qui tienne compte des réalités économiques de la mode, du design et de l’artisanat.",
    scope: [
      "Diagnostic du secteur et des besoins des entreprises visées",
      "Théorie du changement et cadre logique",
      "Profils des bénéficiaires et critères de sélection",
      "Architecture du parcours, contenus et calendrier",
      "Budget, gouvernance et répartition des responsabilités",
      "Indicateurs, sources de vérification et plan d’évaluation",
    ],
    method: [
      { title: "Cadrer", body: "Clarifier la priorité de l’institution, son périmètre géographique, ses contraintes et ses critères de décision." },
      { title: "Diagnostiquer", body: "Étudier la filière, consulter des professionnels et relever les besoins auxquels le programme doit répondre." },
      { title: "Construire", body: "Définir le parcours, les ressources, le budget et le cadre de suivi, puis les éprouver avec les parties prenantes." },
      { title: "Remettre", body: "Livrer un dossier de programme que l’institution peut instruire, financer et confier à un opérateur." },
    ],
    deliverables: ["Note de diagnostic", "Dossier de programme", "Cadre logique et indicateurs", "Budget prévisionnel et calendrier", "Critères et procédure de sélection"],
    value: [
      { title: "Une décision éclairée", body: "Les hypothèses, les coûts et les risques sont écrits avant l’engagement des fonds." },
      { title: "Un programme évaluable", body: "Les indicateurs sont définis dès la conception, avec leurs sources." },
      { title: "Une lecture juste du secteur", body: "Le parcours part des métiers et de leurs contraintes, pas d’un modèle générique d’entrepreneuriat." },
    ],
    engagement: "Une mission de conception s’ouvre par un échange de cadrage. Son périmètre, son calendrier et ses honoraires sont fixés par écrit avant tout démarrage.",
    cta: "Concevoir un programme",
    ctaTitle: "Partir de votre priorité.",
    ctaLead: "Décrivez le public, le territoire et l’échéance. Nous étudions ce qu’un dossier de programme devrait contenir.",
  },
  {
    route: SERVICE_ROUTES[1],
    name: "Développement des entreprises créatives",
    summary: "Structurer des entreprises de mode, de design et d’artisanat : modèle économique, gestion, production et offre.",
    seoTitle: "Développement des entreprises créatives",
    seoDescription: "Accompagner créateurs, marques, ateliers et artisans dans leur structuration : modèle économique, coûts, gestion, production et compétences.",
    h1: "Faire d’un savoir-faire une entreprise solide.",
    lead: "Nous accompagnons des créateurs, des marques émergentes, des ateliers et des artisans dans la structuration de leur activité, au sein de programmes commandés par des institutions.",
    problem: [
      "Dans les industries créatives, la qualité du travail précède souvent l’organisation de l’entreprise. Les prix se fixent sans calcul complet des coûts, la production repose sur une seule personne, et les documents attendus par un acheteur ou un financeur n’existent pas.",
      "Les formations généralistes répondent mal à ces situations : elles ignorent les collections, les séries courtes, la matière et le rythme d’un atelier.",
    ],
    objective: "Donner à chaque entreprise accompagnée les outils, les compétences et les documents nécessaires pour gérer son activité et dialoguer avec ses partenaires économiques.",
    scope: [
      "Diagnostic individuel d’entreprise",
      "Modèle économique, coûts et politique de prix",
      "Gestion, trésorerie et outils de pilotage",
      "Organisation de la production et constance de la qualité",
      "Construction de l’offre, de la collection et de l’identité de marque",
      "Développement des compétences professionnelles",
    ],
    method: [
      { title: "Situer", body: "Établir un point de départ pour chaque entreprise, sur une grille commune." },
      { title: "Former", body: "Des ateliers collectifs courts, construits sur les cas réels des participants." },
      { title: "Accompagner", body: "Un suivi individuel par des professionnels du secteur, avec un plan de travail écrit." },
      { title: "Consolider", body: "Relire les acquis, compléter les documents de l’entreprise et définir la suite." },
    ],
    deliverables: ["Diagnostic par entreprise", "Plan de développement individuel", "Outils de gestion et de calcul des coûts", "Supports de formation", "Rapport de progression par cohorte"],
    value: [
      { title: "Des progrès observables", body: "Chaque entreprise est suivie depuis le même point de départ, avec les mêmes critères." },
      { title: "Des compétences qui restent", body: "Les outils sont remis aux entreprises et utilisables après la fin du programme." },
      { title: "Un accompagnement de métier", body: "Les intervenants sont choisis pour leur pratique de la mode, du design ou de l’artisanat." },
    ],
    engagement: "Cette expertise se déploie auprès d’une cohorte définie avec l’institution. L’effectif, la durée et le pays sont arrêtés ensemble, selon le budget et les objectifs.",
    cta: "Accompagner des entreprises",
    ctaTitle: "Définir la cohorte à accompagner.",
    ctaLead: "Indiquez la filière, la zone et le profil des entreprises visées. Nous étudions le parcours qui leur conviendrait.",
  },
  {
    route: SERVICE_ROUTES[2],
    name: "Accès aux marchés et mise en relation",
    summary: "Préparer les entreprises à vendre, puis organiser des rencontres utiles avec acheteurs, distributeurs et partenaires.",
    seoTitle: "Accès aux marchés pour les industries créatives",
    seoDescription: "Préparer des entreprises créatives aux exigences des marchés et organiser des mises en relation qualifiées avec acheteurs, distributeurs et partenaires.",
    h1: "Relier la création aux marchés.",
    lead: "Nous préparons les entreprises aux exigences commerciales, puis nous organisons des mises en relation choisies, préparées et suivies.",
    problem: [
      "La visibilité ne suffit pas à ouvrir un marché. Une entreprise peut participer à un salon ou à un défilé sans disposer d’un tarif professionnel, d’une capacité de production vérifiée ou d’un interlocuteur après l’événement.",
      "Pour une institution, ces opérations sont coûteuses et leurs effets restent difficiles à démontrer lorsque la préparation et le suivi manquent.",
    ],
    objective: "Faire de chaque mise en relation une étape commerciale préparée, avec une offre présentable, un interlocuteur identifié et un suivi documenté.",
    scope: [
      "Évaluation de la maturité commerciale",
      "Préparation de l’offre, des tarifs et des supports de vente",
      "Identification d’acheteurs, de distributeurs et de partenaires",
      "Rencontres professionnelles, présentations et missions sectorielles",
      "Suivi des échanges et des engagements",
    ],
    method: [
      { title: "Qualifier", body: "Déterminer quels marchés correspondent à l’offre et à la capacité réelle de chaque entreprise." },
      { title: "Préparer", body: "Mettre au point l’offre, les prix, les échantillons et les documents commerciaux." },
      { title: "Relier", body: "Organiser des rencontres ciblées, avec des informations partagées en amont." },
      { title: "Suivre", body: "Documenter les échanges après la rencontre et lever les obstacles identifiés." },
    ],
    deliverables: ["Grille de maturité commerciale", "Dossiers de présentation des entreprises", "Programme de rencontres professionnelles", "Relevé des contacts et des suites données"],
    value: [
      { title: "Des rencontres préparées", body: "Les partenaires économiques rencontrent des entreprises prêtes à répondre." },
      { title: "Un suivi documenté", body: "L’institution sait ce que chaque mise en relation a permis, ou non." },
      { title: "Une promesse honnête", body: "WEBLACK organise l’accès au marché ; aucune vente n’est garantie." },
    ],
    engagement: "Cette expertise complète un programme existant ou en constitue la dernière phase. Elle peut aussi faire l’objet d’une mission autonome.",
    cta: "Ouvrir un accès aux marchés",
    ctaTitle: "Préparer les prochaines rencontres.",
    ctaLead: "Dites-nous quelles entreprises et quels marchés vous souhaitez rapprocher. Nous étudions le travail de préparation nécessaire.",
  },
  {
    route: SERVICE_ROUTES[3],
    name: "Pilotage de programmes et mesure d’impact",
    summary: "Coordonner la mise en œuvre, suivre les engagements, rendre compte et évaluer ce que le programme a changé.",
    seoTitle: "Pilotage de programmes et mesure d’impact",
    seoDescription: "Coordination opérationnelle, suivi budgétaire, rapports et évaluation de programmes de développement pour la mode, le design et l’artisanat.",
    h1: "Piloter, rendre compte, évaluer.",
    lead: "Nous assurons la mise en œuvre d’un programme pour le compte de l’institution qui le finance, et nous documentons ses résultats avec la même exigence que ses activités.",
    problem: [
      "Un programme mobilise des bénéficiaires, des intervenants, des partenaires locaux et des financeurs, chacun avec son calendrier et ses obligations. Sans coordination unique, les décisions se dispersent et le compte rendu se reconstruit après coup.",
      "L’évaluation arrive alors trop tard : sans point de départ mesuré, le changement ne peut plus être établi.",
    ],
    objective: "Offrir à l’institution un interlocuteur responsable de l’exécution, un suivi régulier et une évaluation fondée sur des données collectées dès le départ.",
    scope: [
      "Coordination opérationnelle et calendrier",
      "Appel à candidatures et sélection des participants",
      "Mobilisation et encadrement des intervenants",
      "Suivi budgétaire et administratif",
      "Collecte de données, suivi et rapports",
      "Évaluation finale et capitalisation",
    ],
    method: [
      { title: "Installer", body: "Fixer la gouvernance, les responsabilités, les outils de suivi et le point de départ." },
      { title: "Coordonner", body: "Conduire les activités, encadrer les intervenants et traiter les écarts." },
      { title: "Rendre compte", body: "Transmettre des rapports réguliers, dans le format attendu par le financeur." },
      { title: "Évaluer", body: "Comparer l’arrivée au point de départ, puis écrire ce qui a fonctionné et ce qui doit changer." },
    ],
    deliverables: ["Plan de mise en œuvre", "Tableau de suivi des activités et des indicateurs", "Rapports d’avancement", "Rapport d’évaluation final", "Note d’enseignements"],
    value: [
      { title: "Un responsable identifié", body: "Une seule structure répond de l’exécution devant l’institution." },
      { title: "Une traçabilité complète", body: "Les décisions, les écarts et les données sont documentés au fil du programme." },
      { title: "Des résultats distingués", body: "Réalisations, effets et impact sont présentés séparément, avec leurs limites." },
    ],
    engagement: "WEBLACK peut piloter un programme qu’elle a conçu ou reprendre un programme déjà défini par l’institution, après une revue de faisabilité.",
    cta: "Confier un pilotage",
    ctaTitle: "Confier l’exécution d’un programme.",
    ctaLead: "Présentez le programme, son calendrier et ses obligations. Nous en étudions la faisabilité avant tout engagement.",
  },
];

const en: Service[] = [
  {
    route: SERVICE_ROUTES[0],
    name: "Programme Design & Engineering",
    summary: "From diagnosis to a complete programme file: objectives, participants, pathway, budget, governance and monitoring framework.",
    seoTitle: "Programme Design & Engineering",
    seoDescription: "WEBLACK designs programmes for creative industries: sector diagnosis, theory of change, participant pathway, budget, governance and monitoring framework.",
    h1: "Programmes designed to be delivered.",
    lead: "We turn an institutional priority into a complete programme: who it serves, what it should change, how it runs and how it is measured.",
    problem: [
      "An institution may have a budget and a clear priority without yet having a programme. What is often missing is close knowledge of the trades, a pathway suited to very small businesses, and a monitoring framework agreed before launch.",
      "Designed too far from the field, a programme generates activity. It does not always generate stronger businesses.",
    ],
    objective: "To give the institution a complete, costed programme file, ready for decision and grounded in the economics of fashion, design and craft.",
    scope: [
      "Sector diagnosis and needs assessment",
      "Theory of change and logical framework",
      "Participant profiles and selection criteria",
      "Pathway design, content and calendar",
      "Budget, governance and allocation of responsibilities",
      "Indicators, means of verification and evaluation plan",
    ],
    method: [
      { title: "Frame", body: "Clarify the institution’s priority, geography, constraints and decision criteria." },
      { title: "Diagnose", body: "Study the sector, consult practitioners and establish the needs the programme must address." },
      { title: "Build", body: "Define the pathway, resources, budget and monitoring framework, then test them with stakeholders." },
      { title: "Hand over", body: "Deliver a programme file the institution can appraise, fund and assign to an operator." },
    ],
    deliverables: ["Diagnostic note", "Programme file", "Logical framework and indicators", "Budget forecast and calendar", "Selection criteria and procedure"],
    value: [
      { title: "An informed decision", body: "Assumptions, costs and risks are written down before funds are committed." },
      { title: "A programme that can be evaluated", body: "Indicators and their sources are set at the design stage." },
      { title: "An accurate reading of the sector", body: "The pathway starts from the trades and their constraints, not from a generic enterprise model." },
    ],
    engagement: "A design assignment opens with a scoping conversation. Scope, calendar and fees are agreed in writing before any work begins.",
    cta: "Design a programme",
    ctaTitle: "Start from your priority.",
    ctaLead: "Describe the audience, the territory and the timeframe. We will study what a programme file should contain.",
  },
  {
    route: SERVICE_ROUTES[1],
    name: "Creative Enterprise Development",
    summary: "Structuring fashion, design and craft businesses: business model, management, production and offer.",
    seoTitle: "Creative Enterprise Development",
    seoDescription: "Helping designers, emerging brands, workshops and artisans structure their business: model, costing, management, production and professional skills.",
    h1: "From craft and talent to a sound business.",
    lead: "Within programmes commissioned by institutions, we help designers, emerging brands, workshops and artisans put their businesses on a firmer footing.",
    problem: [
      "In creative industries, the quality of the work often runs ahead of the organisation behind it. Prices are set without full costing, production rests on one person, and the documents a buyer or funder expects do not exist.",
      "General business training rarely fits. It overlooks collections, short runs, materials and the rhythm of a workshop.",
    ],
    objective: "To equip each participating business with the tools, skills and documents it needs to manage its activity and deal with commercial partners.",
    scope: [
      "Individual business diagnosis",
      "Business model, costing and pricing",
      "Management, cash flow and reporting tools",
      "Production planning and consistent quality",
      "Offer, collection and brand development",
      "Professional skills development",
    ],
    method: [
      { title: "Establish", body: "Set a starting point for every business, using one shared framework." },
      { title: "Train", body: "Run short group workshops built around participants’ own cases." },
      { title: "Mentor", body: "Provide individual support from sector professionals, against a written work plan." },
      { title: "Consolidate", body: "Review progress, complete the business file and agree what comes next." },
    ],
    deliverables: ["Business diagnosis for each participant", "Individual development plan", "Costing and management tools", "Training materials", "Cohort progress report"],
    value: [
      { title: "Observable progress", body: "Every business is followed from the same baseline, against the same criteria." },
      { title: "Skills that remain", body: "Tools are handed over and stay usable once the programme ends." },
      { title: "Support grounded in the trade", body: "Contributors are chosen for their practice in fashion, design or craft." },
    ],
    engagement: "This expertise is delivered to a cohort defined with the institution. Size, duration and country are agreed together, in line with budget and objectives.",
    cta: "Support creative businesses",
    ctaTitle: "Define the cohort to support.",
    ctaLead: "Tell us the sector, the region and the kind of businesses concerned. We will study the pathway that would suit them.",
  },
  {
    route: SERVICE_ROUTES[2],
    name: "Market Access & Industry Connections",
    summary: "Preparing businesses to sell, then arranging useful meetings with buyers, distributors and industry partners.",
    seoTitle: "Market Access & Industry Connections",
    seoDescription: "Preparing creative businesses for market requirements and arranging qualified introductions to buyers, distributors and industry partners.",
    h1: "Connecting creative work to markets.",
    lead: "We prepare businesses for commercial requirements, then arrange introductions that are selected, prepared and followed up.",
    problem: [
      "Visibility alone does not open a market. A business can take part in a trade fair or a runway show without a wholesale price list, a verified production capacity or anyone to speak to afterwards.",
      "For an institution, such operations are costly, and their effects are hard to demonstrate when preparation and follow-up are missing.",
    ],
    objective: "To make each introduction a prepared commercial step: a presentable offer, a named contact and documented follow-up.",
    scope: [
      "Commercial readiness assessment",
      "Offer, pricing and sales materials",
      "Identification of buyers, distributors and partners",
      "Business meetings, presentations and sector missions",
      "Follow-up of discussions and commitments",
    ],
    method: [
      { title: "Qualify", body: "Establish which markets match each business’s offer and actual capacity." },
      { title: "Prepare", body: "Refine the offer, prices, samples and commercial documents." },
      { title: "Connect", body: "Arrange targeted meetings, with information shared beforehand." },
      { title: "Follow up", body: "Record what happens after each meeting and address the obstacles identified." },
    ],
    deliverables: ["Commercial readiness grid", "Business presentation files", "Schedule of industry meetings", "Record of contacts and next steps"],
    value: [
      { title: "Meetings worth having", body: "Industry partners meet businesses that are ready to respond." },
      { title: "Documented follow-up", body: "The institution knows what each introduction led to, or did not." },
      { title: "An honest commitment", body: "WEBLACK organises access to markets. It does not guarantee sales." },
    ],
    engagement: "This expertise can complement an existing programme, form its final phase or be commissioned on its own.",
    cta: "Open access to markets",
    ctaTitle: "Prepare the next meetings.",
    ctaLead: "Tell us which businesses and which markets you wish to bring together. We will study the preparation required.",
  },
  {
    route: SERVICE_ROUTES[3],
    name: "Programme Management & Impact",
    summary: "Coordinating delivery, tracking commitments, reporting and evaluating what the programme has changed.",
    seoTitle: "Programme Management & Impact",
    seoDescription: "Operational coordination, budget tracking, reporting and evaluation of development programmes for fashion, design and craft.",
    h1: "Manage, report, evaluate.",
    lead: "We deliver a programme on behalf of the institution that funds it, and document its results with the same rigour as its activities.",
    problem: [
      "A programme brings together participants, contributors, local partners and funders, each with their own calendar and obligations. Without a single point of coordination, decisions scatter and reports are reconstructed after the event.",
      "Evaluation then comes too late. Without a measured baseline, change can no longer be established.",
    ],
    objective: "To give the institution one party accountable for delivery, regular monitoring, and an evaluation based on data collected from the outset.",
    scope: [
      "Operational coordination and scheduling",
      "Call for applications and participant selection",
      "Engagement and supervision of contributors",
      "Budget and administrative tracking",
      "Data collection, monitoring and reporting",
      "Final evaluation and lessons learned",
    ],
    method: [
      { title: "Set up", body: "Agree governance, responsibilities, monitoring tools and the baseline." },
      { title: "Coordinate", body: "Run activities, supervise contributors and deal with deviations." },
      { title: "Report", body: "Submit regular reports in the format the funder requires." },
      { title: "Evaluate", body: "Compare the end point with the baseline, then record what worked and what should change." },
    ],
    deliverables: ["Implementation plan", "Activity and indicator tracker", "Progress reports", "Final evaluation report", "Lessons-learned note"],
    value: [
      { title: "Clear accountability", body: "One organisation answers to the institution for delivery." },
      { title: "A complete record", body: "Decisions, deviations and data are documented as the programme unfolds." },
      { title: "Results kept distinct", body: "Outputs, outcomes and impact are reported separately, with their limitations." },
    ],
    engagement: "WEBLACK can manage a programme it has designed, or take on one already defined by the institution after a feasibility review.",
    cta: "Commission programme management",
    ctaTitle: "Entrust the delivery of a programme.",
    ctaLead: "Present the programme, its schedule and its obligations. We will study its feasibility before any commitment.",
  },
];

export const SERVICES: Record<Lang, Service[]> = { fr, en };

/** Photographies de projets réels ; la légende nomme le projet, jamais le service. */
export const SERVICE_PHOTOS: ServicePhoto[] = [
  { src: "/photos/nta-exposition-textiles.jpg", width: 1440, height: 960, position: "50% 60%", alt: { fr: "Exposition de tenues textiles sur mannequins, sur une estrade rouge.", en: "Textile garments displayed on mannequins on a red platform." }, legende: "Nuit du Textile Africain, Bamako" },
  { src: "/photos/nta-textiles-cover.jpg", width: 1600, height: 1067, position: "50% 50%", alt: { fr: "Étoffes imprimées pliées et empilées.", en: "Folded and stacked printed fabrics." }, legende: "Nuit du Textile Africain, Bamako" },
  { src: "/photos/ze-defile-2026-cover.jpg", width: 1600, height: 900, position: "46% 50%", alt: { fr: "Mannequin en robe drapée sur le podium de ZÉ DÉFILÉ, devant le public.", en: "Model in a draped gown on the ZÉ DÉFILÉ runway, facing the audience." }, legende: "ZÉ DÉFILÉ by WAXFASHION, Paris" },
  { src: "/photos/nta-prise-de-parole.jpg", width: 1600, height: 1067, position: "50% 40%", alt: { fr: "Prise de parole au pupitre lors de la Nuit du Textile Africain.", en: "Speakers at the lectern during the Nuit du Textile Africain." }, legende: "Nuit du Textile Africain, Bamako" },
];
