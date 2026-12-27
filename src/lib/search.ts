import { getEntriesByLang } from "./content";
import { localizedPath, defaultLang, type Lang } from "../i18n/utils";

export interface SearchEntry {
  title: string;
  description: string;
  url: string;
  type: "page" | "journal" | "work" | "talent";
}

const STATIC_PAGES: Partial<Record<Lang, { path: string; title: string; description: string }[]>> = {
  fr: [
    { path: "/", title: "Accueil", description: "Agence créative indépendante, de l’Afrique vers le monde" },
    { path: "/a-propos", title: "À propos", description: "L’agence, sa méthode, son équipe" },
    { path: "/talent", title: "Talent", description: "Management, représentation et développement de talents" },
    { path: "/creative", title: "Créatif", description: "Direction créative, campagnes, production de contenu" },
    { path: "/consulting", title: "Consulting", description: "Stratégie de marque et intelligence culturelle" },
    { path: "/projets", title: "Projets", description: "Les réalisations WEBLACK" },
    { path: "/journal", title: "Journal", description: "Actualités, analyses et reportages" },
    { path: "/a-propos#engagements", title: "Engagements", description: "La responsabilité de WEBLACK" },
    { path: "/a-propos#projets-menes", title: "Projets menés", description: "ZÉ DÉFILÉ, Nuit du Textile Africain" },
    { path: "/showroom", title: "Showroom", description: "Des pièces de créateurs, sur demande" },
    { path: "/moment", title: "En ce moment", description: "Rendez-vous, opportunités et replays" },
    { path: "/candidater", title: "Candidater", description: "Déposer une candidature de talent" },
    { path: "/brief", title: "Démarrer un brief", description: "Présenter un projet à WEBLACK" },
    { path: "/contact", title: "Contact", description: "Nous écrire" },
  ],
  en: [
    { path: "/", title: "Home", description: "Independent creative agency, from Africa to the world" },
    { path: "/a-propos", title: "About", description: "The agency, its method, its team" },
    { path: "/talent", title: "Talent", description: "Talent management, representation and development" },
    { path: "/creative", title: "Creative", description: "Creative direction, campaigns, content production" },
    { path: "/consulting", title: "Consulting", description: "Brand strategy and cultural intelligence" },
    { path: "/projets", title: "Projects", description: "WEBLACK case studies" },
    { path: "/journal", title: "Journal", description: "News, analysis and reports" },
    { path: "/a-propos#engagements", title: "Responsibility", description: "WEBLACK’s responsibility" },
    { path: "/a-propos#projets-menes", title: "Projects delivered", description: "ZÉ DÉFILÉ, Nuit du Textile Africain" },
    { path: "/showroom", title: "Showroom", description: "Designers' pieces, on request" },
    { path: "/moment", title: "Now", description: "Events, opportunities and replays" },
    { path: "/candidater", title: "Apply", description: "Submit a talent application" },
    { path: "/brief", title: "Start a brief", description: "Introduce a project to WEBLACK" },
    { path: "/contact", title: "Contact", description: "Get in touch" },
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
    url: localizedPath(lang, `/talent/${entry.data.slug}`),
    type: "talent",
  }));

  return [...pages, ...journalEntries, ...workEntries, ...talentEntries];
}
