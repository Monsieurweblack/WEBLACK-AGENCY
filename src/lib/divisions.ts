/**
 * Les trois divisions — un seul gabarit (DivisionPage.astro), une seule source.
 *
 * Partage : Créatif conçoit et produit ; Consulting pense et positionne ;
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
  /** Libellé du lien : propre à chaque offre. */
  cta: string;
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
  /** Une phrase, pour l'accueil et les renvois du Journal. */
  home: string;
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
      seoDescription: "Talents, marques et organisateurs : représentation, casting et programmation pour défilés, campagnes et événements, depuis Paris et Bamako.",
      h1: "Des talents représentés, reliés à des projets réels.",
      lead: "Mannequins, créateurs, artistes, photographes, stylistes. Nous les accompagnons vers les défilés, les campagnes et les événements — rôle, calendrier et conditions posés par écrit, avant tout engagement.",
      home: "Mannequins, créateurs, artistes, photographes, stylistes : nous les représentons et les relions à des projets réels, dans un cadre écrit.",
      problems: [
        "Un travail qui mérite d’être vu, sans structure pour le porter.",
        "Des profils à choisir pour une direction artistique précise.",
        "Des rôles et des conditions à poser avant de vous engager.",
      ],
      offers: [
        { service: "connection", name: "Casting et mise en relation", body: "Une sélection guidée par votre direction artistique, présentée pour le projet.", cta: "Demander un casting" },
        { service: "event_partnership", name: "Programmation de talents", body: "Composer la présence de talents d’un défilé ou d’un événement.", cta: "Programmer des talents" },
        { service: "representation", name: "Représentation", body: "Porter la voix d’un talent auprès des marques, des institutions et des médias.", cta: "Être représenté" },
        { service: "development", name: "Développement de carrière", body: "Construire une trajectoire dans la durée, au rythme de la personne.", cta: "Construire la suite" },
        { service: "direction", name: "Image du talent", body: "Travailler la manière de se présenter et de se raconter.", cta: "Travailler son image" },
      ],
      deliverables: ["Une sélection de profils présentée pour votre projet.", "Un cadre écrit : rôle, calendrier, conditions.", "Un interlocuteur unique, du premier échange au dernier jour."],
      faq: [
        { question: "Qui peut candidater ?", answer: "Toute personne de 18 ans et plus, mannequin, créateur, artiste, photographe, styliste ou autre profil créatif. Les débutants sont les bienvenus." },
        { question: "Une candidature vaut-elle représentation ?", answer: "Non. Elle ouvre l’examen de votre dossier. La représentation se décide ensuite, à deux, et s’écrit." },
        { question: "Pourquoi ne voit-on pas de talents sur cette page ?", answer: "Parce qu’aucun profil n’est publié sans l’accord écrit de la personne. C’est notre règle, pas un oubli." },
      ],
      cta: "Confier un casting",
    },
    creative: {
      name: "Créatif",
      verb: "Concevoir et produire",
      seoTitle: "Direction créative et production de défilés",
      seoDescription: "Marques et institutions : direction créative, campagnes, production de défilés et d’événements, contenus éditoriaux, à Paris, à Bamako et au-delà.",
      h1: "Des images et des récits, de l’idée à la diffusion.",
      lead: "Direction créative, campagnes, production de défilés et d’événements, contenus éditoriaux. Pour les marques et les institutions qui veulent des images justes, pas des images de plus.",
      home: "Direction créative, campagnes, production de défilés et d’événements : des images et des récits conçus, produits, diffusés.",
      problems: [
        "Une image qui ne dit plus ce que votre marque est devenue.",
        "Une campagne ou un défilé à tenir, de l’idée au jour J.",
        "Des contenus à réunir sous une même direction.",
      ],
      offers: [
        { service: "direction", name: "Direction créative", body: "Le concept et la direction artistique, du premier moodboard au dernier visuel.", cta: "Définir une direction" },
        { service: "campaign", name: "Campagnes", body: "De la conception à la diffusion, un récit tenu d’un bout à l’autre.", cta: "Préparer une campagne" },
        { service: "fashion", name: "Production de défilés et d’événements", body: "Scénographie, mise en scène, coordination : le jour J sans zone d’ombre.", cta: "Produire un événement" },
        { service: "content", name: "Contenus éditoriaux", body: "Récits, entretiens, formats qui font circuler une marque.", cta: "Commander des contenus" },
      ],
      deliverables: ["Une direction artistique écrite et illustrée.", "Les visuels et les contenus convenus.", "La mise en scène et la conduite de l’événement."],
      faq: [
        { question: "Créatif ou Consulting ?", answer: "Créatif conçoit et produit ce que le public verra. Consulting intervient avant, quand le positionnement reste à décider. Dans le doute, choisissez « Je ne sais pas encore » dans le brief." },
        { question: "Faut-il un budget arrêté ?", answer: "Non. Vous pouvez indiquer « à définir ensemble »." },
        { question: "Où intervenez-vous ?", answer: "Là où le projet se tient. Les deux projets documentés ont eu lieu à Paris et à Bamako." },
      ],
      cta: "Démarrer un brief",
    },
    consulting: {
      name: "Consulting",
      verb: "Penser et positionner",
      seoTitle: "Conseil en stratégie de marque et intelligence culturelle",
      seoDescription: "Marques et institutions : conseil en stratégie de marque, lecture des scènes africaines et afro-descendantes, ligne éditoriale, à Paris et Bamako.",
      h1: "Lire les cultures. Construire des marques.",
      lead: "Conseil en stratégie de marque, nourri par l’intelligence culturelle : comprendre les scènes, les codes et les publics africains et afro-descendants pour positionner une marque sans la trahir.",
      home: "Conseil en stratégie de marque et intelligence culturelle : lire les cultures pour construire des marques justes.",
      problems: [
        "Une marque connue, mais mal comprise.",
        "Un événement ou une institution dont le message a vieilli.",
        "Un public nouveau, dont les codes restent à lire.",
      ],
      offers: [
        { service: "strategy", name: "Stratégie de marque", body: "Une note de positionnement et ses déclinaisons.", cta: "Clarifier ma marque" },
        { service: "cultural", name: "Intelligence culturelle", body: "Une lecture documentée des scènes et des publics qui comptent pour vous.", cta: "Comprendre une scène" },
        { service: "communication", name: "Conseil éditorial", body: "Une ligne, des formats, un calendrier.", cta: "Poser une ligne" },
        { service: "events", name: "Accompagnement d’événement", body: "Le récit et le positionnement de votre rendez-vous, avant, pendant, après.", cta: "Préparer un rendez-vous" },
      ],
      deliverables: ["Un diagnostic écrit de votre situation.", "Une note de positionnement et ses messages clés.", "Une feuille de route par priorités."],
      faq: [
        { question: "Consulting ou Créatif ?", answer: "Consulting décide du positionnement. Créatif lui donne une forme et la produit. L’un peut suivre l’autre." },
        { question: "Travaillez-vous avec des institutions ?", answer: "Oui. Pour la Nuit du Textile Africain, à Bamako, nous avons travaillé le positionnement de l’événement et sa communication institutionnelle." },
        { question: "Qu’appelez-vous intelligence culturelle ?", answer: "La connaissance des scènes, des codes et des publics, mise au service d’une décision de marque." },
      ],
      cta: "Démarrer un brief",
    },
  },
  en: {
    talent: {
      name: "Talent",
      verb: "Represent and connect",
      seoTitle: "Talent agency: models, designers, artists",
      seoDescription: "For talent, brands and organisers: representation, casting and programming for runway shows, campaigns and events, from Paris and Bamako.",
      h1: "Talent represented, and connected to real projects.",
      lead: "Models, designers, artists, photographers, stylists. We guide them towards runway shows, campaigns and events, with role, timeline and terms set down in writing before any commitment.",
      home: "Models, designers, artists, photographers, stylists: we represent them and connect them to real projects, within a written framework.",
      problems: [
        "Work that deserves to be seen, with no structure to carry it.",
        "Profiles to choose for a precise art direction.",
        "Roles and terms to settle before you commit.",
      ],
      offers: [
        { service: "connection", name: "Casting and introductions", body: "A selection led by your art direction, presented for the project.", cta: "Request a casting" },
        { service: "event_partnership", name: "Talent programming", body: "Shaping the presence of talent at a runway show or an event.", cta: "Programme talent" },
        { service: "representation", name: "Representation", body: "Carrying a talent’s voice to brands, institutions and media.", cta: "Be represented" },
        { service: "development", name: "Career development", body: "Building a path over time, at the person’s own pace.", cta: "Build what comes next" },
        { service: "direction", name: "Talent image", body: "Refining how a talent presents themselves and tells their story.", cta: "Refine an image" },
      ],
      deliverables: ["A selection of profiles presented for your project.", "A written framework: role, timeline, terms.", "One point of contact, from the first conversation to the last day."],
      faq: [
        { question: "Who can apply?", answer: "Anyone aged 18 or over: models, designers, artists, photographers, stylists and other creative profiles. Beginners are welcome." },
        { question: "Does applying mean being represented?", answer: "No. It opens the review of your application. Representation is then decided together, and put in writing." },
        { question: "Why is no talent shown on this page?", answer: "Because no profile is published without the person’s written consent. It is our rule, not an oversight." },
      ],
      cta: "Commission a casting",
    },
    creative: {
      name: "Creative",
      verb: "Design and produce",
      seoTitle: "Creative direction and runway show production",
      seoDescription: "For brands and institutions: creative direction, campaigns, runway show and event production, editorial content, in Paris, Bamako and beyond.",
      h1: "Images and stories, from the idea to the audience.",
      lead: "Creative direction, campaigns, runway show and event production, editorial content. For brands and institutions that want the right images, not just more of them.",
      home: "Creative direction, campaigns, runway show and event production: images and stories designed, produced and shared.",
      problems: [
        "An image that no longer says what your brand has become.",
        "A campaign or a show to carry, from the idea to the day itself.",
        "Content to bring together under one direction.",
      ],
      offers: [
        { service: "direction", name: "Creative direction", body: "The concept and the art direction, from the first moodboard to the last visual.", cta: "Define a direction" },
        { service: "campaign", name: "Campaigns", body: "From concept to release, one story held from end to end.", cta: "Prepare a campaign" },
        { service: "fashion", name: "Runway show and event production", body: "Set design, staging, coordination: the day itself, with nothing left unclear.", cta: "Produce an event" },
        { service: "content", name: "Editorial content", body: "Stories, interviews and formats that help a brand travel.", cta: "Commission content" },
      ],
      deliverables: ["A written, illustrated art direction.", "The agreed visuals and content.", "The staging and running of the event."],
      faq: [
        { question: "Creative or Consulting?", answer: "Creative designs and produces what the audience will see. Consulting comes first, when the positioning is still to be decided. If in doubt, choose “Not sure yet” in the brief." },
        { question: "Do I need a fixed budget?", answer: "No. You can choose “to be defined together”." },
        { question: "Where do you work?", answer: "Wherever the project takes place. The two documented projects were held in Paris and Bamako." },
      ],
      cta: "Start a brief",
    },
    consulting: {
      name: "Consulting",
      verb: "Think and position",
      seoTitle: "Brand strategy and cultural intelligence consulting",
      seoDescription: "For brands and institutions: brand strategy, a close reading of African and Afro-descendant scenes, editorial direction, in Paris and Bamako.",
      h1: "Read cultures. Build brands.",
      lead: "Brand strategy consulting, informed by cultural intelligence: understanding African and Afro-descendant scenes, codes and audiences to position a brand without betraying it.",
      home: "Brand strategy consulting and cultural intelligence: reading cultures to build brands that ring true.",
      problems: [
        "A brand that is known, but misunderstood.",
        "An event or an institution whose message has aged.",
        "A new audience, whose codes are still to be read.",
      ],
      offers: [
        { service: "strategy", name: "Brand strategy", body: "A positioning paper and its applications.", cta: "Clarify my brand" },
        { service: "cultural", name: "Cultural intelligence", body: "A documented reading of the scenes and audiences that matter to you.", cta: "Understand a scene" },
        { service: "communication", name: "Editorial consulting", body: "A line, formats, a calendar.", cta: "Set a direction" },
        { service: "events", name: "Event guidance", body: "The story and positioning of your event: before, during and after.", cta: "Prepare an event" },
      ],
      deliverables: ["A written diagnosis of where you stand.", "A positioning paper and its key messages.", "A roadmap, by priority."],
      faq: [
        { question: "Consulting or Creative?", answer: "Consulting decides the positioning. Creative gives it form and produces it. One can follow the other." },
        { question: "Do you work with institutions?", answer: "Yes. For the Nuit du Textile Africain in Bamako, we worked on the event’s positioning and its institutional communication." },
        { question: "What do you mean by cultural intelligence?", answer: "Knowledge of scenes, codes and audiences, put to work in a brand decision." },
      ],
      cta: "Start a brief",
    },
  },
};

export function serviceName(lang: Lang, division: OfferDivision, service: string): string | undefined {
  return DIVISION_COPY[lang][division].offers.find((offer) => offer.service === service)?.name;
}
