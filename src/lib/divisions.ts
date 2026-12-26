/**
 * Les trois divisions — un seul gabarit (DivisionPage.astro), une seule source.
 *
 * Partage : Créatif conçoit et produit ; Consulting décide et positionne ;
 * Talent représente et fait circuler. Cinq offres au plus par division,
 * regroupées depuis les anciennes listes, sans doublon (divisions.test.ts).
 * Aucun prix, délai, client ni résultat ici : voir DONNEES-A-FOURNIR.md.
 */
import type { Lang } from "../i18n/utils";
import type { Division } from "../../functions/lib/inquiryOptions.ts";

export type OfferDivision = Exclude<Division, "unsure">;

export interface Offer {
  /** Valeur préremplie dans le brief (functions/lib/inquiryOptions.ts). */
  service: string;
  name: string;
  body: string;
}

interface Faq {
  question: string;
  answer: string;
}

export interface DivisionCopy {
  name: string;
  verb: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  lead: string;
  /** Une ligne pour l'accueil : pour qui, quel résultat. */
  forWhom: string;
  outcome: string;
  audiences: string[];
  problems: string[];
  offers: Offer[];
  deliverables: string[];
  faq: Faq[];
  cta: string;
}

export const DIVISION_ORDER = ["talent", "creative", "consulting"] as const satisfies readonly OfferDivision[];

/** Projet réel qui sert de preuve, par fragment d'adresse (stable entre FR et EN). */
export const PROOF: Record<OfferDivision, string> = {
  talent: "ze-defile",
  creative: "ze-defile",
  consulting: "nuit-du-textile",
};

export const DIVISION_COPY: Record<Lang, Record<OfferDivision, DivisionCopy>> = {
  fr: {
    talent: {
      name: "Talent",
      verb: "Représenter et faire circuler",
      seoTitle: "Agence de talents : mannequins, créateurs, artistes",
      seoDescription:
        "WEBLACK représente et développe mannequins, créateurs, artistes, photographes et stylistes, et les relie à des défilés, campagnes et événements.",
      h1: "Des talents représentés, reliés à des projets réels.",
      lead: "WEBLACK accompagne mannequins, créateurs, artistes, photographes et stylistes, et les relie à des défilés, des campagnes et des événements, dans un cadre convenu par écrit.",
      forWhom: "Pour les talents de la création, et pour les marques et organisateurs qui les cherchent.",
      outcome: "Un talent accompagné dans la durée ; un projet servi par des profils choisis pour lui.",
      audiences: ["Talents : mannequins, créateurs, artistes, photographes, stylistes", "Marques et agences", "Organisateurs de défilés et d'événements"],
      problems: [
        "Un travail qui mérite d'être vu, sans structure pour le porter.",
        "Un défilé ou une campagne qui a besoin de profils choisis pour sa direction artistique.",
        "Des rôles, un calendrier et des conditions à poser avant tout engagement.",
      ],
      offers: [
        { service: "connection", name: "Casting et mise en relation", body: "Une sélection de profils guidée par la direction artistique et les besoins réels du défilé, de la campagne ou de l'événement." },
        { service: "event_partnership", name: "Programmation de talents", body: "Une collaboration avec promoteurs et organisateurs pour composer la présence de talents dans un événement." },
        { service: "representation", name: "Représentation", body: "Porter la voix d'un talent auprès de marques, d'institutions et de médias." },
        { service: "development", name: "Développement de carrière", body: "Construire une trajectoire dans la durée, au rythme de la personne." },
        { service: "direction", name: "Image du talent", body: "Comment un talent se présente, se raconte et se positionne pour un projet ou une prise de parole." },
      ],
      deliverables: ["Une sélection de profils présentée pour le projet", "Un cadre écrit : rôle, calendrier, conditions", "Un interlocuteur unique pendant la collaboration"],
      faq: [
        { question: "Qui peut candidater ?", answer: "Les personnes de 18 ans et plus : mannequins, créateurs, artistes, photographes, stylistes et autres profils créatifs. Les débutants sont les bienvenus." },
        { question: "La candidature garantit-elle une représentation ?", answer: "Non. Chaque dossier est étudié ; aucune sélection, représentation ni participation n'est garantie." },
        { question: "Pourquoi ne voit-on pas de talents sur cette page ?", answer: "Un profil n'est publié qu'avec l'accord écrit de la personne. Aucun ne l'est aujourd'hui." },
      ],
      cta: "Confier un talent ou un casting",
    },
    creative: {
      name: "Créatif",
      verb: "Concevoir et produire",
      seoTitle: "Direction créative, campagnes et production mode",
      seoDescription:
        "Direction créative et artistique, campagnes, contenus, défilés et événements : WEBLACK conçoit et produit pour les marques et les institutions.",
      h1: "Direction créative et production, sous une même équipe.",
      lead: "WEBLACK conçoit et produit des univers visuels, des campagnes, des défilés et des événements. Du premier parti pris au dernier livrable, la direction ne change pas de mains.",
      forWhom: "Pour les marques, les maisons de mode et les organisateurs d'événements.",
      outcome: "Une idée claire, dirigée et produite par la même équipe.",
      audiences: ["Marques et maisons de mode", "Institutions et organisations culturelles", "Organisateurs de défilés et d'événements"],
      problems: [
        "Une image qui ne dit pas ce que la marque est devenue.",
        "Une campagne ou un défilé où l'idée se perd entre la conception et la production.",
        "Des contenus produits au fil de l'eau, sans direction commune.",
      ],
      offers: [
        { service: "direction", name: "Direction créative et artistique", body: "L'univers visuel et narratif d'une marque ou d'un projet, traduit en direction artistique concrète." },
        { service: "campaign", name: "Campagnes", body: "La conception d'une campagne et de son récit visuel, puis son déploiement." },
        { service: "content", name: "Contenus et éditorial", body: "La production de contenus photo et vidéo, et de projets éditoriaux au croisement de la mode et de la culture." },
        { service: "fashion", name: "Défilés et production mode", body: "La mise en scène et la production de défilés et de prises de vue mode." },
        { service: "events", name: "Événements et expériences", body: "La conception et la production d'événements et d'expériences de marque." },
      ],
      deliverables: ["Une direction artistique écrite et illustrée", "Les contenus photo, vidéo ou éditoriaux convenus", "La mise en scène et la conduite de l'événement"],
      faq: [
        { question: "Créatif ou Consulting ?", answer: "Créatif conçoit et produit ce que le public verra. Consulting intervient avant, quand il faut décider du positionnement. Dans le doute, choisissez « Je ne sais pas encore » dans le brief." },
        { question: "Faut-il avoir un budget arrêté ?", answer: "Non. Le brief propose des fourchettes comme simple repère, y compris « à définir ensemble »." },
        { question: "Où WEBLACK intervient-elle ?", answer: "Partout où le projet le demande. Les deux projets publiés se sont tenus à Paris et à Bamako." },
      ],
      cta: "Démarrer un brief créatif",
    },
    consulting: {
      name: "Consulting",
      verb: "Décider et positionner",
      seoTitle: "Conseil en stratégie de marque et intelligence culturelle",
      seoDescription:
        "Stratégie de marque, positionnement, intelligence culturelle et partenariats : WEBLACK conseille marques et institutions des industries créatives africaines.",
      h1: "Décider qui vous êtes, avant de le montrer.",
      lead: "WEBLACK aide marques et institutions à préciser ce qu'elles sont, à qui elles parlent et comment elles se développent, avec une lecture fine des dynamiques culturelles de leurs publics.",
      forWhom: "Pour les marques et les institutions qui se lancent, se repositionnent ou changent d'échelle.",
      outcome: "Un positionnement tranché et une feuille de route pour l'appliquer.",
      audiences: ["Marques en création ou en repositionnement", "Institutions et organisations", "Créateurs et entrepreneurs culturels"],
      problems: [
        "Une marque connue, mais mal comprise.",
        "Un événement ou une institution dont le message a vieilli.",
        "Un nouveau public ou un nouveau marché dont les codes restent à lire.",
      ],
      offers: [
        { service: "strategy", name: "Stratégie de marque", body: "Un diagnostic de la situation de la marque et une feuille de route." },
        { service: "positioning", name: "Positionnement et messages clés", body: "Ce que la marque affirme face à son marché, et les mots pour le dire." },
        { service: "cultural", name: "Intelligence culturelle", body: "Une lecture précise des codes, des publics et des dynamiques culturelles utiles à la décision." },
        { service: "partnerships", name: "Partenariats", body: "L'identification et la structuration de partenariats stratégiques." },
        { service: "development", name: "Développement et nouveaux marchés", body: "Le modèle de la marque et son expansion vers de nouveaux marchés." },
      ],
      deliverables: ["Un diagnostic stratégique", "Une plateforme de positionnement et ses messages clés", "Une feuille de route priorisée"],
      faq: [
        { question: "Consulting ou Créatif ?", answer: "Consulting tranche la question du positionnement. Créatif lui donne ensuite une forme et la produit. Les deux peuvent s'enchaîner." },
        { question: "Travaillez-vous avec des institutions ?", answer: "Oui. L'accompagnement de la Nuit du Textile Africain, à Bamako, portait sur le repositionnement de l'événement et sa communication institutionnelle." },
        { question: "Que se passe-t-il après le brief ?", answer: "L'équipe étudie la demande, revient vers vous pour en préciser le cadre, puis vous remet une proposition avant tout engagement." },
      ],
      cta: "Démarrer un brief consulting",
    },
  },
  en: {
    talent: {
      name: "Talent",
      verb: "Represent and connect",
      seoTitle: "Talent agency: models, designers, artists",
      seoDescription:
        "WEBLACK represents and develops models, designers, artists, photographers and stylists, and connects them with runway shows, campaigns and events.",
      h1: "Talent represented, and connected to real projects.",
      lead: "WEBLACK supports models, designers, artists, photographers and stylists, and connects them with runway shows, campaigns and events, within terms agreed in writing.",
      forWhom: "For creative talent, and for the brands and organisers looking for them.",
      outcome: "A talent supported over time; a project served by profiles chosen for it.",
      audiences: ["Talent: models, designers, artists, photographers, stylists", "Brands and agencies", "Runway show and event organisers"],
      problems: [
        "Work that deserves to be seen, with no structure to carry it.",
        "A show or campaign that needs profiles chosen for its art direction.",
        "Roles, timing and terms to settle before any commitment.",
      ],
      offers: [
        { service: "connection", name: "Casting and matching", body: "A selection of profiles led by the art direction and the actual needs of the show, campaign or event." },
        { service: "event_partnership", name: "Talent programming", body: "Working with promoters and organisers to shape the presence of talent at an event." },
        { service: "representation", name: "Representation", body: "Carrying a talent's voice to brands, institutions and media." },
        { service: "development", name: "Career development", body: "Building a trajectory over time, at the person's own pace." },
        { service: "direction", name: "Talent image", body: "How a talent presents, narrates and positions themselves for a project or public appearance." },
      ],
      deliverables: ["A selection of profiles presented for the project", "A written framework: role, timeline, terms", "One point of contact throughout the collaboration"],
      faq: [
        { question: "Who can apply?", answer: "Anyone aged 18 or over: models, designers, artists, photographers, stylists and other creative profiles. Beginners are welcome." },
        { question: "Does applying guarantee representation?", answer: "No. Every application is reviewed; no selection, representation or participation is guaranteed." },
        { question: "Why is no talent shown on this page?", answer: "A profile is only published with the person's written consent. None is today." },
      ],
      cta: "Entrust a talent or a casting",
    },
    creative: {
      name: "Creative",
      verb: "Design and produce",
      seoTitle: "Creative direction, campaigns and fashion production",
      seoDescription:
        "Creative and art direction, campaigns, content, runway shows and events: WEBLACK designs and produces for brands and institutions.",
      h1: "Creative direction and production, under one team.",
      lead: "WEBLACK designs and produces visual worlds, campaigns, runway shows and events. From the first creative stance to the final deliverable, the direction never changes hands.",
      forWhom: "For brands, fashion houses and event organisers.",
      outcome: "A clear idea, directed and produced by the same team.",
      audiences: ["Brands and fashion houses", "Institutions and cultural organisations", "Runway show and event organisers"],
      problems: [
        "An image that no longer says what the brand has become.",
        "A campaign or show where the idea gets lost between concept and production.",
        "Content produced as it comes, with no shared direction.",
      ],
      offers: [
        { service: "direction", name: "Creative and art direction", body: "The visual and narrative world of a brand or project, translated into concrete art direction." },
        { service: "campaign", name: "Campaigns", body: "Designing a campaign and its visual narrative, then rolling it out." },
        { service: "content", name: "Content and editorial", body: "Photo and video content, and editorial projects at the crossroads of fashion and culture." },
        { service: "fashion", name: "Runway shows and fashion production", body: "Staging and producing runway shows and fashion shoots." },
        { service: "events", name: "Events and experiences", body: "Designing and producing events and brand experiences." },
      ],
      deliverables: ["A written, illustrated art direction", "The agreed photo, video or editorial content", "The staging and running of the event"],
      faq: [
        { question: "Creative or Consulting?", answer: "Creative designs and produces what the audience will see. Consulting comes first, when the positioning itself needs deciding. If in doubt, choose “Not sure yet” in the brief." },
        { question: "Do I need a fixed budget?", answer: "No. The brief offers ranges as a simple reference point, including “to be defined together”." },
        { question: "Where does WEBLACK work?", answer: "Wherever the project requires. The two published projects took place in Paris and Bamako." },
      ],
      cta: "Start a creative brief",
    },
    consulting: {
      name: "Consulting",
      verb: "Decide and position",
      seoTitle: "Brand strategy and cultural intelligence consulting",
      seoDescription:
        "Brand strategy, positioning, cultural intelligence and partnerships: WEBLACK advises brands and institutions in the African creative industries.",
      h1: "Decide who you are, before you show it.",
      lead: "WEBLACK helps brands and institutions define what they are, who they speak to and how they grow, with a close reading of the cultural dynamics of their audiences.",
      forWhom: "For brands and institutions launching, repositioning or scaling.",
      outcome: "A clear-cut positioning and a roadmap to apply it.",
      audiences: ["Brands launching or repositioning", "Institutions and organisations", "Designers and cultural entrepreneurs"],
      problems: [
        "A brand that is known, but misunderstood.",
        "An event or institution whose message has aged.",
        "A new audience or market whose codes still need reading.",
      ],
      offers: [
        { service: "strategy", name: "Brand strategy", body: "A diagnosis of where the brand stands, and a roadmap." },
        { service: "positioning", name: "Positioning and key messages", body: "What the brand asserts in its market, and the words to say it." },
        { service: "cultural", name: "Cultural intelligence", body: "A precise reading of the codes, audiences and cultural dynamics that matter to the decision." },
        { service: "partnerships", name: "Partnerships", body: "Identifying and structuring strategic partnerships." },
        { service: "development", name: "Growth and new markets", body: "The brand's model and its expansion into new markets." },
      ],
      deliverables: ["A strategic diagnosis", "A positioning platform and its key messages", "A prioritised roadmap"],
      faq: [
        { question: "Consulting or Creative?", answer: "Consulting settles the question of positioning. Creative then gives it form and produces it. One can follow the other." },
        { question: "Do you work with institutions?", answer: "Yes. The work on the Nuit du Textile Africain in Bamako covered the repositioning of the event and its institutional communication." },
        { question: "What happens after the brief?", answer: "The team reviews the request, comes back to you to clarify the scope, then gives you a proposal before any commitment." },
      ],
      cta: "Start a consulting brief",
    },
  },
};

export function serviceName(lang: Lang, division: OfferDivision, service: string): string | undefined {
  return DIVISION_COPY[lang][division].offers.find((offer) => offer.service === service)?.name;
}
