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
    { path: "/", title: "Accueil", description: "Hub de talents créatifs" },
    { path: "/talents", title: "Talents", description: "Le réseau, ses critères et ses règles" },
    { path: "/projets", title: "Projets", description: "Projets réalisés et connexions" },
    { path: "/opportunites", title: "Opportunités", description: "Opportunités ouvertes et rendez-vous repérés" },
    { path: "/organisations", title: "Pour les organisations", description: "Casting, production, conseil et partenariats" },
    { path: "/journal", title: "Journal", description: "Portraits, récits et analyses" },
    { path: "/a-propos", title: "À propos", description: "Le hub, sa méthode, son fondateur" },
    { path: "/a-propos#engagements", title: "Engagements", description: "Personnes, culture, pratique" },
    { path: "/a-propos#partenaires", title: "Partenaires", description: "Les organisations des projets menés" },
    { path: "/showroom", title: "Showroom", description: "Des pièces de créateurs, sur demande" },
    { path: "/commencer", title: "Commencer", description: "Quatre parcours, selon ce qui vous amène" },
    { path: "/candidater", title: "Rejoindre le réseau", description: "Présenter son travail et candidater" },
    { path: "/commencer/projet", title: "Porter un projet", description: "Chercher des collaborateurs ou un accompagnement" },
    { path: "/commencer/opportunite", title: "Proposer une opportunité", description: "Commande, lieu, résidence, mentorat" },
    { path: "/commencer/organisation", title: "Travailler avec le réseau", description: "Marques, institutions, médias" },
    { path: "/contact", title: "Contact", description: "Nous écrire" },
  ],
  en: [
    { path: "/", title: "Home", description: "A hub for creative talent" },
    { path: "/talents", title: "Talents", description: "The network, its criteria and its rules" },
    { path: "/projets", title: "Projects", description: "Delivered projects and connections" },
    { path: "/opportunites", title: "Opportunities", description: "Open opportunities and dates we have spotted" },
    { path: "/organisations", title: "For organisations", description: "Casting, production, consulting and partnerships" },
    { path: "/journal", title: "Journal", description: "Portraits, stories and analysis" },
    { path: "/a-propos", title: "About", description: "The hub, its method, its founder" },
    { path: "/a-propos#engagements", title: "Commitments", description: "People, culture, practice" },
    { path: "/a-propos#partenaires", title: "Partners", description: "The organisations behind our projects" },
    { path: "/showroom", title: "Showroom", description: "Designers’ pieces, on request" },
    { path: "/commencer", title: "Get started", description: "Four routes, depending on what brings you here" },
    { path: "/candidater", title: "Join the network", description: "Present your work and apply" },
    { path: "/commencer/projet", title: "Bring a project", description: "Look for collaborators or support" },
    { path: "/commencer/opportunite", title: "Offer an opportunity", description: "Commission, venue, residency, mentoring" },
    { path: "/commencer/organisation", title: "Work with the network", description: "Brands, institutions, media" },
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
    url: localizedPath(lang, `/talents/${entry.data.slug}`),
    type: "talent",
  }));

  return [...pages, ...journalEntries, ...workEntries, ...talentEntries];
}
