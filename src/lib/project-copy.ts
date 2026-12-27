/**
 * Textes des deux études de cas, FR/EN, par projet (voir projectKey).
 * Ils priment sur le Studio, dont les versions française et anglaise ne
 * disent pas la même chose du rôle de l'agence. Aucun chiffre ni témoignage
 * ici : ils s'ajoutent dans contact.ts (PENDING) une fois fournis.
 */
import type { Lang } from "../i18n/utils";

export interface ProjectCopy {
  /** Une phrase : accueil, page Projets, chapô de la fiche. */
  summary: string;
  role: string;
  context: string;
  deliverables: string[];
  results: string[];
}

export const PROJECT_COPY: Record<string, Record<Lang, ProjectCopy>> = {
  "ze-defile": {
    fr: {
      summary: "Un défilé parisien porté au niveau d’exigence des grandes scènes : scénographie, mise en scène, direction éditoriale.",
      role: "Stratégie de communication et direction éditoriale.",
      context: "Porté par l’association WaxFashion, ZÉ DÉFILÉ est un événement parisien dédié à la mode africaine et à ses diasporas. L’enjeu : définir son positionnement et construire son image éditoriale.",
      deliverables: ["Positionnement et messages clés", "Stratégie de communication", "Ligne éditoriale et contenus", "Idée de scénographie", "Mise en scène et animation"],
      results: ["Retombées presse et réseaux sociaux renforcées."],
    },
    en: {
      summary: "A Paris runway show held to the standard of the great stages: set design, staging, editorial direction.",
      role: "Communication strategy and editorial direction.",
      context: "Run by the WaxFashion association, ZÉ DÉFILÉ is a Paris event devoted to African fashion and its diasporas. The challenge: to define its positioning and build its editorial image.",
      deliverables: ["Positioning and key messages", "Communication strategy", "Editorial line and content", "Set design concept", "Staging and hosting"],
      results: ["Stronger press and social media coverage."],
    },
  },
  "nuit-du-textile": {
    fr: {
      summary: "Le textile africain célébré chez lui, pensé pour rayonner au-delà : positionnement, récit, retombées.",
      role: "Conseil en positionnement et communication institutionnelle.",
      context: "La Nuit du Textile Africain est un événement annuel dédié à la valorisation des textiles africains, à Bamako. L’enjeu : renforcer son positionnement et structurer sa communication.",
      deliverables: ["Diagnostic stratégique et repositionnement", "Communication institutionnelle"],
      results: ["Consolidation des partenariats."],
    },
    en: {
      summary: "African textiles celebrated at home, and shaped to travel further: positioning, story, impact.",
      role: "Positioning consulting and institutional communication.",
      context: "The Nuit du Textile Africain is an annual event in Bamako devoted to African textiles. The challenge: to strengthen its positioning and structure its communication.",
      deliverables: ["Strategic diagnosis and repositioning", "Institutional communication"],
      results: ["Stronger partnerships."],
    },
  },
};
