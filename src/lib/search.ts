import { getEntriesByLang } from "./content";
import { SERVICES } from "./services";
import { OFFERS, OFFER_ROUTES } from "./formats";
import { localizedPath, defaultLang, type Lang } from "../i18n/utils";

export interface SearchEntry {
  title: string;
  description: string;
  url: string;
  type: "page" | "journal" | "work" | "talent";
}

const STATIC_PAGES: Partial<Record<Lang, { path: string; title: string; description: string }[]>> = {
  fr: [
    { path: "/", title: "Accueil", description: "Opérateur de programmes pour les industries créatives" },
    { path: "/a-propos", title: "À propos", description: "Mission, vision, fonctionnement, direction" },
    { path: "/expertises", title: "Expertises", description: "Quatre expertises pour les institutions" },
    { path: "/offres", title: "Offres", description: "Cinq formats de mission pour les institutions" },
    { path: "/dossier", title: "Dossier de capacité", description: "Dossier, note conceptuelle et présentation à télécharger" },
    { path: "/programmes", title: "Programmes", description: "La méthode en six étapes et le programme pilote" },
    { path: "/programmes/creative-enterprise-programme", title: "Programme WEBLACK pour les entreprises créatives", description: "Programme pilote proposé, six mois" },
    { path: "/impact", title: "Impact et analyses", description: "Suivi, évaluation et indicateurs" },
    { path: "/projets", title: "Références", description: "Missions de conseil documentées" },
    { path: "/journal", title: "Journal", description: "Analyses et reportages" },
    { path: "/opportunites", title: "Appels et rendez-vous", description: "Appels à candidatures et rendez-vous professionnels repérés" },
    { path: "/talents", title: "Entreprises et talents", description: "Registre privé, distinct des programmes" },
    { path: "/candidater", title: "Déposer une candidature", description: "Candidature au registre privé de talents" },
    { path: "/contact?category=expert&from=search", title: "Proposer son expertise", description: "Candidature d’expert pour intervenir dans un programme" },
    { path: "/a-propos#engagements", title: "Engagements", description: "Critères publics, décisions motivées, consentement" },
    { path: "/contact", title: "Contact", description: "Partenariat, programme, expertise, presse" },
  ],
  en: [
    { path: "/", title: "Home", description: "Programme operator for the creative industries" },
    { path: "/a-propos", title: "About", description: "Mission, vision, operating model, leadership" },
    { path: "/expertises", title: "Expertise", description: "Four areas of expertise for institutions" },
    { path: "/offres", title: "Offers", description: "Five assignment formats for institutions" },
    { path: "/dossier", title: "Capability statement", description: "Statement, concept note and presentation to download" },
    { path: "/programmes", title: "Programmes", description: "The six-stage method and the pilot programme" },
    { path: "/programmes/creative-enterprise-programme", title: "WEBLACK Creative Enterprise Programme", description: "Proposed pilot programme, six months" },
    { path: "/impact", title: "Impact & Insights", description: "Monitoring, evaluation and indicators" },
    { path: "/projets", title: "References", description: "Documented advisory assignments" },
    { path: "/journal", title: "Journal", description: "Analysis and reporting" },
    { path: "/opportunites", title: "Calls and events", description: "Calls for applications and industry events we have spotted" },
    { path: "/talents", title: "Businesses and talent", description: "Private register, separate from the programmes" },
    { path: "/candidater", title: "Submit an application", description: "Application to the private talent register" },
    { path: "/contact?category=expert&from=search", title: "Offer your expertise", description: "Expert application to work on a programme" },
    { path: "/a-propos#engagements", title: "Commitments", description: "Published criteria, reasoned decisions, consent" },
    { path: "/contact", title: "Contact", description: "Partnership, programme, expertise, press" },
  ],
};

export async function buildSearchIndex(lang: Lang): Promise<SearchEntry[]> {
  const [journal, work, talent] = await Promise.all([
    getEntriesByLang("journal", lang),
    getEntriesByLang("work", lang),
    getEntriesByLang("talent", lang),
  ]);

  const pages: SearchEntry[] = (STATIC_PAGES[lang] ?? STATIC_PAGES[defaultLang]!).map((page) => ({
    title: page.title,
    description: page.description,
    url: localizedPath(lang, page.path),
    type: "page",
  }));

  const services: SearchEntry[] = SERVICES[lang].map((service) => ({ title: service.name, description: service.summary, url: localizedPath(lang, service.route), type: "page" }));

  const offers: SearchEntry[] = OFFERS[lang].map((offer) => ({ title: offer.name, description: offer.summary, url: localizedPath(lang, OFFER_ROUTES[offer.key]), type: "page" }));

  const journalEntries: SearchEntry[] = journal.map((entry) => ({
    title: entry.data.title,
    description: entry.data.excerpt,
    url: localizedPath(lang, `/journal/${entry.data.slug}`),
    type: "journal",
  }));

  const workEntries: SearchEntry[] = work.map((entry) => ({
    title: entry.data.title,
    description: `${entry.data.client} — ${entry.data.year}`,
    url: localizedPath(lang, `/projets/${entry.data.slug}`),
    type: "work",
  }));

  const talentEntries: SearchEntry[] = talent.map((entry) => ({
    title: entry.data.name,
    description: entry.data.role,
    url: localizedPath(lang, `/talents/${entry.data.slug}`),
    type: "talent",
  }));

  return [...pages, ...services, ...offers, ...journalEntries, ...workEntries, ...talentEntries];
}
