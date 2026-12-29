import { buildMoment, type Moment } from "./moment.ts";
import { cityName, polishDocument } from "./text-fixes.ts";
import { AVAILABILITY, isPublishable, offeringCodes, publicEmail, seekingCodes, type Availability } from "./talents.ts";
import { createClient, type SanityClient } from "@sanity/client";
import { normalizeOpportunity, OPPORTUNITY_PROJECTION, type Opportunity } from "./opportunities";
import { HOME_VIDEO_PROJECTION, normalizeHomeVideo, type HomeVideo } from "./home-video";
import { toHTML } from "@portabletext/to-html";
import { parseSanityImageUrl, sanityResponsiveImage } from "./sanity-image";
import type { PortableTextBlock } from "@portabletext/types";
import type { Lang } from "../i18n/utils";
import { toPublicEvent, startsAfterPublication, isRunningNow, type AgendaEventData } from "./agenda-public";
import { toPublicLive, type LivePublicData } from "./live-public";

export const sanityClient: SanityClient = createClient({
  projectId: import.meta.env.SANITY_PROJECT_ID,
  dataset: import.meta.env.SANITY_DATASET,
  apiVersion: "2025-01-01",
  // Content is read exactly once per build (SSG, no runtime requests), so there is
  // no request volume to justify the CDN's ~30-60s propagation lag. Reading the
  // live API instead guarantees a build always sees the latest published content.
  useCdn: false,
  // Without this, a wildcard query like `*[_type == "journal"]` returns BOTH the
  // published document and any `drafts.<id>` version — confirmed empirically by
  // creating a real draft and querying it with the exact shape used below. This
  // means an editorial-engine draft (deliberately unpublished, pending human
  // review) would otherwise render on the live site at the next build. Forcing
  // the "published" perspective excludes every `drafts.*` document from every
  // query this client makes, site-wide, in one place instead of patching each
  // GROQ string individually.
  perspective: "published",
});

export interface ImageCredit {
  photographer: string;
  photographerUrl?: string;
}

export interface EntryImage {
  url: string;
  alt: string;
  width: number;
  height: number;
  credit?: ImageCredit;
}

export interface EntryLocation {
  city: string;
  country: string;
}

export interface Seo {
  title?: string;
  description?: string;
}

export type TalentCategory =
  | "models"
  | "creatives"
  | "artists"
  | "designers"
  | "photographers"
  | "stylists"
  | "other";

/**
 * Editorial taxonomy: ACTUALITÉS / MODE / CRÉATEURS / INDUSTRIE / CULTURE /
 * INTERVIEWS / ANALYSES / REPORTAGES — a set the site can realistically
 * sustain rather than a speculative list of categories with nothing behind
 * them. "projects" is kept as a 9th, legacy category: it already holds a
 * real published article and renaming or migrating it requires a Sanity
 * write (out of scope here — see the editorial audit report).
 *
 * Two categories that existed in code with zero published content
 * ("fashion-weeks", "talent-stories") were removed for this reason; they
 * can come back the day there is a real, recurring reason to split them
 * out from "fashion" / "interviews" again.
 */
export type JournalCategory =
  | "news"
  | "fashion"
  | "designers"
  | "industry-perspectives"
  | "culture"
  | "interviews"
  | "insights"
  | "reports"
  | "projects";

/**
 * Editorial treatment, distinct from JournalCategory (the subject). No
 * document in Sanity has this field yet — it doesn't exist in the Studio
 * schema, which lives outside this repo and wasn't touched here. This type
 * plus the optional `format` field below only make the front-end ready to
 * read and display it the day the field is added on the Sanity side and
 * populated; until then it's always undefined and nothing renders.
 */
export type JournalFormat =
  | "news"
  | "analysis"
  | "portrait"
  | "interview"
  | "report"
  | "opinion"
  | "project-partnership";

/**
 * Canonical editorial ordering for category tabs. Pages derive the actual
 * tab set from published articles (never show a tab with nothing behind
 * it) but sort it against this order for a stable, intentional sequence.
 */
export const JOURNAL_CATEGORY_ORDER: JournalCategory[] = [
  "news",
  "fashion",
  "designers",
  "industry-perspectives",
  "culture",
  "interviews",
  "insights",
  "reports",
  "projects",
];

export type TalentStatus = "draft" | "active" | "archived";

export interface TalentData {
  slug: string;
  lang: Lang;
  name: string;
  role: string;
  category: TalentCategory;
  country: string;
  specialties?: string[];
  portraitImage: EntryImage;
  gallery?: EntryImage[];
  instagram?: string;
  portfolioUrl?: string;
  highlights?: string[];
  bioHtml: string;
  featured: boolean;
  /** Undefined on documents saved before this field existed — never treated as "active". */
  status?: TalentStatus;
  /** Date de l'accord écrit de publication. Sans elle, le profil ne paraît pas (lib/talents.ts). */
  consentDate?: string;
  city?: string;
  /** Codes ISO 639-1. */
  languages: string[];
  availability?: Availability;
  availabilityNote?: string;
  seeking: string[];
  seekingNote?: string;
  offering: string[];
  offeringNote?: string;
  links: { label: string; url: string }[];
  /** Présent seulement si un accord écrit distinct autorise à publier l'adresse. */
  publicEmail?: string;
  seo?: Seo;
}

export interface WorkData {
  slug: string;
  lang: Lang;
  title: string;
  client: string;
  year: number;
  startDate: Date;
  location: EntryLocation;
  disciplines: string[];
  context: string;
  challenge: string;
  role: string;
  creativeResponse: string;
  coverImage: EntryImage;
  galleryImages?: EntryImage[];
  results?: string[];
  relatedWorkSlugs?: string[];
  /** Le projet cherche des collaborateurs : ce qu'il cherche, et jusqu'à quand. Absent = rien d'affiché. */
  openCall?: { text: string; until: string };
  featured: boolean;
  /** Optional manual display order — undefined on every document today; callers fall back to date-sort. */
  order?: number;
  seo?: Seo;
}

/**
 * Moderated comments, added directly in Sanity by an editor after review —
 * there is no public submission pipeline into this field (see the comment
 * form's mailto: flow below). No document has this field in the Studio
 * schema yet; like `format`, it's additive and simply reads as empty until
 * populated.
 */
export interface JournalComment {
  name: string;
  text: string;
  date: string;
}

export interface JournalData {
  slug: string;
  lang: Lang;
  title: string;
  excerpt: string;
  category: JournalCategory;
  format?: JournalFormat;
  publishDate: Date;
  updatedAt: Date;
  author?: string;
  coverImage: EntryImage;
  relatedWorkSlug?: string;
  bodyHtml: string;
  comments?: JournalComment[];
  featured: boolean;
  seo?: Seo;
}

export interface PartnerData {
  slug: string;
  lang: Lang;
  name: string;
  description: string;
  location: EntryLocation;
  coverImage: EntryImage;
  relatedWorkSlug?: string;
  seo?: Seo;
}

export interface TalentEntry {
  data: TalentData;
}
export interface WorkEntry {
  data: WorkData;
}
export interface JournalEntry {
  data: JournalData;
}
export interface PartnerEntry {
  data: PartnerData;
}

interface CollectionMap {
  talent: TalentEntry;
  work: WorkEntry;
  journal: JournalEntry;
  partners: PartnerEntry;
}

export type CollectionKey = keyof CollectionMap;

function escapeAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/**
 * Resolves a Sanity image asset reference (`image-{id}-{w}x{h}-{format}`)
 * to a real CDN URL. No @sanity/image-url dependency needed — the
 * reference format is stable and documented by Sanity.
 */
function sanityImageUrl(ref: string | undefined): string | null {
  if (!ref) return null;
  const match = ref.match(/^image-([a-f0-9]+)-(\d+x\d+)-(\w+)$/);
  if (!match) return null;
  const [, id, dimensions, format] = match;
  const projectId = import.meta.env.SANITY_PROJECT_ID;
  const dataset = import.meta.env.SANITY_DATASET;
  return `https://cdn.sanity.io/images/${projectId}/${dataset}/${id}-${dimensions}.${format}?w=1600&auto=format`;
}

/**
 * A real, uploaded Sanity image asset (the `editorialImage` object type
 * used by the CMS-managed types below), as opposed to `EntryImage`
 * (`externalImage` — a plain URL string, still used by journal/work/
 * talent/partners and left untouched).
 */
export interface EditorialImageData {
  url: string;
  alt: string;
  caption?: string;
  /** Parsed from the same asset ref as `url` — always resolves together with it for a real Sanity image asset. */
  width: number;
  height: number;
}

/**
 * Un logo ne se rogne pas ; une photographie se rogne pour remplir son
 * cadre sans en souffrir. Plutôt qu'une liste de cas particuliers par
 * projet, l'image décide elle-même de son cadrage à partir de ses
 * proportions réelles — même seuil partout où ce choix se pose (fiche
 * projet, composition éditoriale à 1-2 projets, carte CardWork).
 */
export function imageFit(image: { width: number; height: number }): "cover" | "contain" {
  return image.width / image.height >= 1.5 ? "cover" : "contain";
}

function mapEditorialImage(raw: any): EditorialImageData | undefined {
  const ref: string | undefined = raw?.asset?._ref;
  const url = sanityImageUrl(ref);
  const dims = ref?.match(/^image-[a-f0-9]+-(\d+)x(\d+)-\w+$/);
  if (!url || !dims) return undefined;
  return {
    url,
    alt: raw.alt ?? "",
    caption: raw.caption,
    width: Number(dims[1]),
    height: Number(dims[2]),
  };
}

/**
 * Renders portable text to HTML, including inline image blocks (used by
 * both talent bios and journal article bodies) — a plain block-content
 * field embeds images the same way whether the editor is writing a bio
 * or an article body, so one renderer serves both.
 */
function toHtmlSafe(blocks: (PortableTextBlock | { _type: "image"; asset?: { _ref?: string }; alt?: string; caption?: string })[] | undefined): string {
  if (!blocks || blocks.length === 0) return "";
  return toHTML(blocks, {
    components: {
      types: {
        image: ({ value }) => {
          const url = sanityImageUrl(value?.asset?._ref);
          if (!url) return "";
          const alt = escapeAttr(value.alt ?? "");
          const caption = value.caption ? `<figcaption>${escapeAttr(value.caption)}</figcaption>` : "";
          // Colonne d'article max-w-3xl (48rem) : paliers par l'image builder,
          // dimensions explicites pour réserver la place (CLS).
          const info = parseSanityImageUrl(url);
          const responsive = sanityResponsiveImage(url, 1600);
          if (!info || !responsive) return `<figure><img src="${url}" alt="${alt}" loading="lazy" />${caption}</figure>`;
          return `<figure><img src="${escapeAttr(responsive.src)}" srcset="${escapeAttr(responsive.srcset)}" sizes="(min-width: 48rem) 48rem, 100vw" width="${info.width}" height="${info.height}" alt="${alt}" loading="lazy" decoding="async" />${caption}</figure>`;
        },
      },
    },
  });
}

function mapEntry<C extends CollectionKey>(collection: C, raw: any): CollectionMap[C] {
  const doc = polishDocument(raw);
  const slug = doc.slug.current as string;
  switch (collection) {
    case "talent":
      return {
        data: {
          slug,
          lang: doc.lang,
          name: doc.name,
          role: doc.role,
          category: doc.category,
          country: doc.country,
          specialties: doc.specialties,
          portraitImage: doc.portraitImage,
          gallery: doc.gallery,
          instagram: doc.instagram,
          portfolioUrl: doc.portfolioUrl,
          highlights: doc.highlights,
          bioHtml: toHtmlSafe(doc.bio),
          featured: doc.featured ?? false,
          status: doc.status,
          consentDate: doc.consentDate,
          city: doc.city,
          languages: Array.isArray(doc.languages) ? doc.languages.filter((code: unknown) => typeof code === "string" && /^[a-z]{2,3}$/.test(code)) : [],
          availability: AVAILABILITY.find((code) => code === doc.availability),
          availabilityNote: doc.availabilityNote,
          seeking: seekingCodes(doc.seeking),
          seekingNote: doc.seekingNote,
          offering: offeringCodes(doc.offering),
          offeringNote: doc.offeringNote,
          links: (Array.isArray(doc.links) ? doc.links : []).filter((link: any) => link?.label && /^https?:\/\//.test(link?.url ?? "")).map(({ label, url }: any) => ({ label, url })),
          publicEmail: publicEmail(doc),
          seo: doc.seo,
        },
      } as CollectionMap[C];
    case "work":
      return {
        data: {
          slug,
          lang: doc.lang,
          title: doc.title,
          client: doc.client,
          year: doc.year,
          startDate: new Date(doc.startDate),
          location: doc.location,
          disciplines: doc.disciplines,
          context: doc.context,
          challenge: doc.challenge,
          role: doc.role,
          creativeResponse: doc.creativeResponse,
          coverImage: doc.coverImage,
          galleryImages: doc.galleryImages,
          results: doc.results,
          relatedWorkSlugs: doc.relatedWorkSlugs,
          openCall: doc.openCallText && doc.openCallUntil >= new Date().toISOString().slice(0, 10) ? { text: doc.openCallText, until: doc.openCallUntil } : undefined,
          featured: doc.featured ?? false,
          order: doc.order,
          seo: doc.seo,
        },
      } as CollectionMap[C];
    case "journal": {
      const bodyHtml = toHtmlSafe(doc.body);
      return {
        data: {
          slug,
          lang: doc.lang,
          title: doc.title,
          excerpt: doc.excerpt,
          category: doc.category,
          format: doc.format,
          publishDate: new Date(doc.publishDate),
          updatedAt: new Date(doc._updatedAt ?? doc.publishDate),
          author: doc.author,
          coverImage: doc.coverImage,
          relatedWorkSlug: doc.relatedWorkSlug,
          bodyHtml,
          comments: doc.comments,
          featured: doc.featured ?? false,
          seo: doc.seo,
        },
      } as CollectionMap[C];
    }
    case "partners":
      return {
        data: {
          slug,
          lang: doc.lang,
          name: doc.name,
          description: doc.description,
          location: doc.location,
          coverImage: doc.coverImage,
          relatedWorkSlug: doc.relatedWorkSlug,
          seo: doc.seo,
        },
      } as CollectionMap[C];
    default:
      throw new Error(`Unknown collection: ${collection}`);
  }
}

export async function getEntriesByLang<C extends CollectionKey>(
  collection: C,
  lang: Lang,
): Promise<CollectionMap[C][]> {
  const docs = await sanityClient.fetch(
    `*[_type == $type && lang == $lang]{
      ...,
      "relatedWorkSlug": coalesce(relatedWork->slug.current, relatedWorkSlug),
      "relatedWorkSlugs": coalesce(relatedWorks[]->slug.current, relatedWorkSlugs)
    }`,
    { type: collection, lang },
  );
  // Un profil sans accord écrit daté n'existe pour aucune page, liste, recherche ni flux.
  return docs.filter((doc: any) => collection !== "talent" || isPublishable(doc)).map((doc: any) => mapEntry(collection, doc));
}

export async function getEntryBySlugAndLang<C extends CollectionKey>(
  collection: C,
  slug: string,
  lang: Lang,
): Promise<CollectionMap[C] | undefined> {
  const doc = await sanityClient.fetch(
    `*[_type == $type && lang == $lang && slug.current == $slug][0]{
      ...,
      "relatedWorkSlug": coalesce(relatedWork->slug.current, relatedWorkSlug),
      "relatedWorkSlugs": coalesce(relatedWorks[]->slug.current, relatedWorkSlugs)
    }`,
    { type: collection, lang, slug },
  );
  return doc && (collection !== "talent" || isPublishable(doc)) ? mapEntry(collection, doc) : undefined;
}

export async function getFeatured<C extends CollectionKey>(
  collection: C,
  lang: Lang,
  limit?: number,
): Promise<CollectionMap[C][]> {
  const entries = await getEntriesByLang(collection, lang);
  const featured = entries.filter((entry) => (entry.data as { featured?: boolean }).featured);
  return limit ? featured.slice(0, limit) : featured;
}

export function sortByDateDesc<T extends { data: { publishDate?: Date; startDate?: Date } }>(
  entries: T[],
): T[] {
  return [...entries].sort((a, b) => {
    const dateA = (a.data.publishDate ?? a.data.startDate ?? new Date(0)).valueOf();
    const dateB = (b.data.publishDate ?? b.data.startDate ?? new Date(0)).valueOf();
    return dateB - dateA;
  });
}

// ---------------------------------------------------------------------------
// CMS content (Phase 4) — homepage, site settings, expertise, team, partner
// logos, live. Each of these is genuinely editable from Sanity Studio
// (WEBLACK-STUDIO) with no code change required; nothing here is invented —
// every field is either read as-is or, for the two singletons below, was
// migrated verbatim from this repo's own previously-hardcoded copy.
// ---------------------------------------------------------------------------

function localized(lang: Lang, fr: string | undefined, en: string | undefined): string {
  return (lang === "en" ? en : fr) ?? fr ?? en ?? "";
}

// --- Site Settings (singleton, _id "siteSettings") -------------------------

export interface SiteSettingsData {
  siteName: string;
  baseline?: string;
  logo?: EditorialImageData;
  symbol?: EditorialImageData;
  seoTitle?: string;
  seoDescription?: string;
  ogImage?: EditorialImageData;
  instagramUrl?: string;
  facebookUrl?: string;
  linkedinUrl?: string;
  youtubeUrl?: string;
  whatsappUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
  publicLocation?: string;
  footerText?: string;
}

export async function getSiteSettings(lang: Lang): Promise<SiteSettingsData | undefined> {
  const doc = await sanityClient.fetch(`*[_id == "siteSettings"][0]`);
  if (!doc) return undefined;
  return {
    siteName: doc.siteName,
    baseline: localized(lang, doc.baselineFr, doc.baselineEn) || undefined,
    logo: mapEditorialImage(doc.logo),
    symbol: mapEditorialImage(doc.symbol),
    seoTitle: localized(lang, doc.seoTitleFr, doc.seoTitleEn) || undefined,
    seoDescription: localized(lang, doc.seoDescriptionFr, doc.seoDescriptionEn) || undefined,
    ogImage: mapEditorialImage(doc.ogImage),
    instagramUrl: doc.instagramUrl,
    facebookUrl: doc.facebookUrl,
    linkedinUrl: doc.linkedinUrl,
    youtubeUrl: doc.youtubeUrl,
    whatsappUrl: doc.whatsappUrl,
    contactEmail: doc.contactEmail,
    contactPhone: doc.contactPhone,
    publicLocation: doc.publicLocation,
    footerText: localized(lang, doc.footerTextFr, doc.footerTextEn) || undefined,
  };
}

// --- Vidéo d'accueil (singleton, _id "homeVideo") ----------------------------

let homeVideoPromise: Promise<HomeVideo | undefined> | undefined;

/** undefined tant que la rubrique est vide, désactivée ou incomplète. Lue une seule fois par compilation. */
export function getHomeVideo(): Promise<HomeVideo | undefined> {
  homeVideoPromise ??= sanityClient.fetch(`*[_id == "homeVideo"][0]${HOME_VIDEO_PROJECTION}`).then(normalizeHomeVideo);
  return homeVideoPromise;
}

// --- Homepage (singleton, _id "homepage") -----------------------------------

export interface HomepageHero {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  image?: EditorialImageData;
  ctaPrimaryLabel?: string;
  ctaPrimaryUrl?: string;
  ctaSecondaryLabel?: string;
  ctaSecondaryUrl?: string;
}

export interface HomepageTextSection {
  title?: string;
  intro?: string;
}

export interface HomepageData {
  hero: HomepageHero;
  manifesto: { text?: string };
  journalSection: HomepageTextSection & { articleCount?: number; selectedSlugs: string[]; useFeaturedFallback: boolean };
  expertisesSection: HomepageTextSection;
  projectsSection: HomepageTextSection & { projectCount?: number; selectedSlugs: string[]; useFeaturedFallback: boolean };
  talentSection: HomepageTextSection & { ctaLabel?: string };
  partnersSection: HomepageTextSection & { logoCount?: number; selectedIds: string[] };
  teamSection: HomepageTextSection & { selectedIds: string[] };
  contactSection: HomepageTextSection & { text?: string; ctaLabel?: string };
}

/**
 * Manual-selection reference arrays are dereferenced to their slug/_id only
 * (one GROQ query, no follow-up fetches) — the caller resolves them against
 * entries it already fetches via getEntriesByLang/getFeatured, so this
 * never doubles up on requests.
 */
export async function getHomepage(lang: Lang): Promise<HomepageData | undefined> {
  const doc = await sanityClient.fetch(
    `*[_id == "homepage"][0]{
      hero, manifesto, expertisesSection,
      journalSection{..., "selectedSlugs": selectedArticles[]->slug.current},
      projectsSection{..., "selectedSlugs": selectedProjects[]->slug.current},
      talentSection,
      partnersSection{..., "selectedIds": selectedPartners[]._ref},
      teamSection{..., "selectedIds": selectedMembers[]._ref}
    }`,
  );
  if (!doc) return undefined;

  const text = (section: any): HomepageTextSection => ({
    title: localized(lang, section?.titleFr, section?.titleEn) || undefined,
    intro: localized(lang, section?.introFr, section?.introEn) || undefined,
  });

  return {
    hero: {
      eyebrow: localized(lang, doc.hero?.eyebrowFr, doc.hero?.eyebrowEn) || undefined,
      title: localized(lang, doc.hero?.titleFr, doc.hero?.titleEn) || undefined,
      subtitle: localized(lang, doc.hero?.subtitleFr, doc.hero?.subtitleEn) || undefined,
      image: mapEditorialImage(doc.hero?.image),
      ctaPrimaryLabel: localized(lang, doc.hero?.ctaPrimaryLabelFr, doc.hero?.ctaPrimaryLabelEn) || undefined,
      ctaPrimaryUrl: doc.hero?.ctaPrimaryUrl,
      ctaSecondaryLabel: localized(lang, doc.hero?.ctaSecondaryLabelFr, doc.hero?.ctaSecondaryLabelEn) || undefined,
      ctaSecondaryUrl: doc.hero?.ctaSecondaryUrl,
    },
    manifesto: { text: localized(lang, doc.manifesto?.textFr, doc.manifesto?.textEn) || undefined },
    journalSection: {
      ...text(doc.journalSection),
      articleCount: doc.journalSection?.articleCount,
      selectedSlugs: (doc.journalSection?.selectedSlugs ?? []).filter(Boolean),
      useFeaturedFallback: doc.journalSection?.useFeaturedFallback ?? true,
    },
    expertisesSection: text(doc.expertisesSection),
    projectsSection: {
      ...text(doc.projectsSection),
      projectCount: doc.projectsSection?.projectCount,
      selectedSlugs: (doc.projectsSection?.selectedSlugs ?? []).filter(Boolean),
      useFeaturedFallback: doc.projectsSection?.useFeaturedFallback ?? true,
    },
    talentSection: {
      ...text(doc.talentSection),
      ctaLabel: localized(lang, doc.talentSection?.ctaLabelFr, doc.talentSection?.ctaLabelEn) || undefined,
    },
    partnersSection: {
      ...text(doc.partnersSection),
      logoCount: doc.partnersSection?.logoCount,
      selectedIds: (doc.partnersSection?.selectedIds ?? []).filter(Boolean),
    },
    teamSection: { ...text(doc.teamSection), selectedIds: (doc.teamSection?.selectedIds ?? []).filter(Boolean) },
    contactSection: {
      ...text(doc.contactSection),
      text: localized(lang, doc.contactSection?.textFr, doc.contactSection?.textEn) || undefined,
      ctaLabel: localized(lang, doc.contactSection?.ctaLabelFr, doc.contactSection?.ctaLabelEn) || undefined,
    },
  };
}

// --- Expertise ---------------------------------------------------------------

export interface ExpertiseData {
  slug: string;
  title: string;
  tagline?: string;
  description?: string;
  image?: EditorialImageData;
  ctaLabel?: string;
  order: number;
}

export async function getExpertises(lang: Lang): Promise<ExpertiseData[]> {
  const docs = await sanityClient.fetch(
    `*[_type == "expertise" && active == true] | order(order asc)`,
  );
  return docs.map((doc: any) => ({
    slug: doc.slug?.current,
    title: localized(lang, doc.titleFr, doc.titleEn),
    tagline: localized(lang, doc.taglineFr, doc.taglineEn) || undefined,
    description: localized(lang, doc.descriptionFr, doc.descriptionEn) || undefined,
    image: mapEditorialImage(doc.image),
    ctaLabel: localized(lang, doc.ctaLabelFr, doc.ctaLabelEn) || undefined,
    order: doc.order,
  }));
}

// --- Team members --------------------------------------------------------------

export interface TeamMemberData {
  id: string;
  name: string;
  role?: string;
  photo?: EditorialImageData;
  bioHtml?: string;
  quote?: string;
  quoteAttribution?: string;
  gallery: EditorialImageData[];
  linkedinUrl?: string;
  instagramUrl?: string;
  portfolioUrl?: string;
  order?: number;
  featured: boolean;
}

export async function getTeamMembers(lang: Lang): Promise<TeamMemberData[]> {
  const docs = await sanityClient.fetch(
    `*[_type == "teamMember" && active == true] | order(order asc)`,
  );
  return docs.map((doc: any) => ({
    id: doc._id,
    name: doc.name,
    role: localized(lang, doc.roleFr, doc.roleEn) || undefined,
    photo: mapEditorialImage(doc.photo),
    bioHtml: toHtmlSafe(lang === "en" ? doc.bioEn : doc.bioFr) || undefined,
    quote: localized(lang, doc.quoteFr, doc.quoteEn) || undefined,
    quoteAttribution: doc.quoteAttribution,
    gallery: (doc.gallery ?? []).map(mapEditorialImage).filter(Boolean),
    linkedinUrl: doc.linkedinUrl,
    instagramUrl: doc.instagramUrl,
    portfolioUrl: doc.portfolioUrl,
    order: doc.order,
    featured: doc.featured ?? false,
  }));
}

// --- Partner (logo grid) — distinct from the existing `partners` type ------

export type PartnerCategory = "event" | "brand" | "institution" | "media" | "fashion" | "culture" | "other";
export type PartnerStatus = "current" | "past";

export interface PartnerLogoData {
  id: string;
  name: string;
  logo: EditorialImageData;
  website?: string;
  category: PartnerCategory;
  status: PartnerStatus;
  description?: string;
  year?: number;
  order?: number;
  featured: boolean;
}

export async function getPartnerLogos(lang: Lang): Promise<PartnerLogoData[]> {
  const docs = await sanityClient.fetch(
    `*[_type == "partner" && active == true] | order(order asc)`,
  );
  return docs
    .map((doc: any) => {
      const logo = mapEditorialImage(doc.logo);
      if (!logo) return null;
      const altOverride = localized(lang, doc.altFr, doc.altEn);
      return {
        id: doc._id,
        name: doc.name,
        logo: altOverride ? { ...logo, alt: altOverride } : logo,
        website: doc.website,
        category: doc.category,
        status: doc.status,
        description: localized(lang, doc.descriptionFr, doc.descriptionEn) || undefined,
        year: doc.year,
        order: doc.order,
        featured: doc.featured ?? false,
      };
    })
    .filter((p: PartnerLogoData | null): p is PartnerLogoData => p !== null);
}

// --- Live ----------------------------------------------------------------
//
// L'état public (SCHEDULED/PRELIVE/ON_AIR/.../REPLAY) n'est pas lu depuis
// Sanity : il est recalculé ici, au build, par src/lib/live-state.ts — la
// même règle que l'Agenda applique déjà à ses propres statuts. Cette
// fonction est la SEULE porte d'entrée vers les documents `live` ; aucune
// page ne doit interroger Sanity directement pour ce type.

export type { LiveState, ControlMode as LiveControlMode } from "./live-state";
export type { LivePublicData } from "./live-public";
export { primaryLive, archiveLives, liveFacets } from "./live-public";

const LIVE_PROJECTION = `{
  _id, slug, titleFr, titleEn, descriptionFr, descriptionEn,
  discipline, disciplineEn, location, eventName,
  "relatedEventSlug": relatedEvent->slug.current,
  "relatedEventName": relatedEvent->eventName,
  coverImage, youtubeUrl, youtubeVideoId,
  scheduledStart, scheduledEnd, timezone,
  chatEnabled, replayEnabled, featured, order,
  controlMode, manualStatus, visibility
}`;

// Mémoïsé au niveau du module : ce fetch brut ne dépend pas de `lang` (seule
// la mise en forme ci-dessous en dépend), et Header.astro appelle
// getLiveEntries() sur chacune des ~130 pages du build — sans ce cache, ce
// serait un aller-retour Sanity non mis en cache par page (même défaut de
// perf que celui corrigé pour getBoutiqueSettings, voir plus bas).
let liveDocsPromise: Promise<any[]> | undefined;
function fetchLiveDocs(): Promise<any[]> {
  if (!liveDocsPromise) {
    liveDocsPromise = sanityClient.fetch<any[]>(`*[_type == "live"] | order(order asc) ${LIVE_PROJECTION}`).then(polishDocument);
  }
  return liveDocsPromise;
}

/** Tous les documents `live` publics, dans l'état calculé au moment du build. */
export async function getLiveEntries(lang: Lang): Promise<LivePublicData[]> {
  const docs = await fetchLiveDocs();
  const now = new Date();
  const entries: LivePublicData[] = [];
  for (const doc of docs as any[]) {
    const image = mapEditorialImage(doc.coverImage);
    const entry = toPublicLive(
      {
        ...doc,
        title: localized(lang, doc.titleFr, doc.titleEn),
        description: localized(lang, doc.descriptionFr, doc.descriptionEn),
        discipline: localized(lang, doc.discipline, doc.disciplineEn),
        eventName: doc.relatedEventName ?? doc.eventName,
        eventSlug: doc.relatedEventSlug,
        coverImageUrl: image?.url,
        coverImageAlt: image?.alt || undefined,
      },
      now,
    );
    if (entry) entries.push(entry);
  }
  return entries;
}

/**
 * La diffusion associée à un événement Agenda, s'il en existe une — pour le
 * lien "Suivre en direct" / "Revoir" sur la page de l'événement (Phase 10).
 * Passe par la même liste publique que getLiveEntries : une diffusion en
 * brouillon reste invisible ici aussi, exactement comme sur /live.
 */
export async function getLiveForEvent(eventSlug: string, lang: Lang): Promise<LivePublicData | undefined> {
  const entries = await getLiveEntries(lang);
  return entries.find((live) => live.eventSlug === eventSlug);
}

// --- Agenda (type "event", écrit par le moteur éditorial) --------------------

/**
 * La lecture de l'Agenda. La règle qui décide ce qui a le droit d'être
 * annoncé vit dans src/lib/agenda-public.ts, sans dépendance à Sanity ni à
 * Astro : c'est la seule partie du site dont une erreur se verrait dehors,
 * et elle doit pouvoir être vérifiée seule.
 */
export type { AgendaStatus, PublicAgendaStatus, AgendaEventData } from "./agenda-public";
export { agendaFacets } from "./agenda-public";

const AGENDA_PROJECTION = `{
  _id, slug, eventName, eventType, discipline, artistOrCreator, institution,
  startDate, endDate, time, venue, city, country, organizer,
  disciplineEn, countryEn, descriptionFr, descriptionEn, officialUrl, sourceUrls,
  status, verificationStatus, lastVerifiedAt, editorialRelevance, geographicPriority, organizedByWeblack
}`;

/**
 * Le filtre qui exclut structurellement ce qui n'a pas à être annoncé —
 * expiré, annulé, reporté, en revue, non vérifié. `toPublicEvent`
 * (agenda-public.ts) applique la même règle et reste la barrière qui fait
 * foi ; celle-ci n'est qu'une seconde ligne, au niveau de la requête, pour
 * qu'une erreur de ce module ne soit jamais la seule chose qui empêche un
 * événement non éligible d'atteindre le site.
 */
const AGENDA_PUBLIC_FILTER = `_type == "event" && status in ["UPCOMING", "ONGOING"] && verificationStatus == "VERIFIED"`;

/** Les événements à annoncer, du plus proche au plus lointain. */
export async function getAgendaEvents(lang: Lang): Promise<AgendaEventData[]> {
  const docs = await sanityClient.fetch(`*[${AGENDA_PUBLIC_FILTER}] | order(startDate asc) ${AGENDA_PROJECTION}`);
  const today = new Date().toISOString().slice(0, 10);

  const events: AgendaEventData[] = [];
  for (const doc of docs as any[]) {
    const event = toPublicEvent(doc);
    if (!event || !startsAfterPublication(event, today)) continue;
    // La discipline sert d'étiquette ET de filtre : affichée dans une langue
    // et filtrée dans l'autre, une même discipline compterait deux fois.
    const description = localized(lang, doc.descriptionFr, doc.descriptionEn);
    const discipline = localized(lang, doc.discipline, doc.disciplineEn);
    const country = localized(lang, doc.country, doc.countryEn);
    events.push({
      ...event,
      city: cityName(event.city, lang),
      discipline: discipline || undefined,
      country: country || undefined,
      description: description || undefined,
    });
  }
  return events;
}


/**
 * Ce qui se tient en ce moment — la matière de WEBLACK NOW.
 *
 * Même porte d'entrée que l'Agenda : vérifié sur la page officielle,
 * complet, en territoire. Seule la fenêtre temporelle change. Les deux
 * listes sont disjointes : un événement est soit en cours, soit à venir.
 */
export async function getOngoingEvents(lang: Lang): Promise<AgendaEventData[]> {
  const docs = await sanityClient.fetch(`*[${AGENDA_PUBLIC_FILTER}] | order(startDate desc) ${AGENDA_PROJECTION}`);
  const today = new Date().toISOString().slice(0, 10);

  const events: AgendaEventData[] = [];
  for (const doc of docs as any[]) {
    const event = toPublicEvent(doc);
    if (!event || !isRunningNow(event, today)) continue;
    const description = localized(lang, doc.descriptionFr, doc.descriptionEn);
    const discipline = localized(lang, doc.discipline, doc.disciplineEn);
    const country = localized(lang, doc.country, doc.countryEn);
    events.push({ ...event, city: cityName(event.city, lang), discipline: discipline || undefined, country: country || undefined, description: description || undefined });
  }
  return events;
}

/**
 * Tout événement public, à venir ou en cours confondus — la matière des
 * pages détail individuelles (voir src/pages/agenda/[slug].astro, qui
 * annonce lui-même « vérifié, à venir ou en cours » dans son propre
 * commentaire). `getAgendaEvents` et `getOngoingEvents` sont deux vues
 * disjointes par construction (startsAfterPublication / isRunningNow ne se
 * recoupent jamais), mais un événement en cours n'a pas moins droit à sa
 * propre page qu'un événement à venir — WEBLACK NOW le montre en accueil
 * sans jamais pouvoir y mener directement sinon.
 */
export async function getAllPublicAgendaEvents(lang: Lang): Promise<AgendaEventData[]> {
  const [upcoming, ongoing] = await Promise.all([getAgendaEvents(lang), getOngoingEvents(lang)]);
  return [...upcoming, ...ongoing];
}

/**
 * Archives de l'Agenda — les événements vérifiés et terminés.
 *
 * Décision 2026-11-09 : une page d'événement ne disparaît plus le lendemain
 * de sa fin. Elle reste à la même adresse, marquée « Archive », hors de
 * l'annonce (getAgendaEvents/getOngoingEvents restent inchangées). Même
 * porte d'entrée que l'Agenda : vérifié, complet, statut public — un
 * événement annulé ou repassé en revue n'a pas d'archive, puisqu'il n'a
 * jamais été (ou n'est plus) une information établie.
 */
export async function getArchivedAgendaEvents(lang: Lang): Promise<AgendaEventData[]> {
  const docs = await sanityClient.fetch(`*[${AGENDA_PUBLIC_FILTER}] | order(startDate desc) ${AGENDA_PROJECTION}`);
  const today = new Date().toISOString().slice(0, 10);
  const events: AgendaEventData[] = [];
  const seen = new Set<string>();
  for (const doc of docs as any[]) {
    const event = toPublicEvent(doc);
    if (!event || seen.has(event.slug)) continue;
    if ((event.endDate || event.startDate) >= today) continue;
    seen.add(event.slug);
    const description = localized(lang, doc.descriptionFr, doc.descriptionEn);
    const discipline = localized(lang, doc.discipline, doc.disciplineEn);
    const country = localized(lang, doc.country, doc.countryEn);
    events.push({ ...event, city: cityName(event.city, lang), discipline: discipline || undefined, country: country || undefined, description: description || undefined });
  }
  return events;
}

/** Un événement précis, pour sa page propre. Même filtre que la liste : ce qui ne s'annonce pas n'a pas de page. */
export async function getAgendaEvent(slug: string, lang: Lang): Promise<AgendaEventData | undefined> {
  const events = await getAllPublicAgendaEvents(lang);
  return events.find((event) => event.slug === slug);
}

// --- WEBLACK NOW — radar culturel curaté -----------------------------------

export interface NowSignalData {
  id: string;
  title: string;
  territory: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
  /** Absent pour un signal sans date propre (une nomination, par exemple) — jamais déduite. */
  date?: string;
}

/**
 * Second filtre, indépendant de celui du moteur — même philosophie que
 * src/lib/agenda-public.ts : « le site ne doit pas dépendre de la prudence
 * de qui a écrit le document ». Un signal `nowSignal` plus vieux que la
 * fenêtre d'affichage (30 jours — même seuil que editorial-engine/now/
 * freshness.ts HISTORICAL, reproduit ici plutôt qu'importé : ce module Node
 * ne doit jamais entrer dans le bundle Vite, voir la note en tête de ce
 * fichier sur sanityClient) ne s'affiche plus, même s'il reste dans Sanity.
 */
function isNowSignalFresh(discoveredAt: string | undefined, eventDate: string | undefined, now = new Date()): boolean {
  const reference = eventDate || discoveredAt;
  if (!reference) return false;
  const date = new Date(reference);
  if (Number.isNaN(date.getTime())) return false;
  const ageDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
  return ageDays <= 30;
}

/**
 * Les signaux éditoriaux WEBLACK NOW ("editorial-signal" — voir
 * editorial-engine/now/types.ts) réellement publiés dans Sanity.
 *
 * Ne renvoie jamais d'erreur si le type `nowSignal` n'existe pas encore
 * dans le dataset (schéma pas encore déployé) : une requête GROQ sur un
 * `_type` inconnu renvoie simplement un tableau
 * vide, comme n'importe quel filtre qui ne trouve rien. WeblackNow.astro
 * continue alors de fonctionner sur les seuls événements Agenda ONGOING,
 * exactement comme avant ce chantier.
 */
export async function getNowSignals(lang: Lang): Promise<NowSignalData[]> {
  const docs = await sanityClient.fetch(
    `*[_type == "nowSignal"] | order(discoveredAt desc){
      engineId, title, titleEn, territory, summary, summaryEn,
      sourceName, sourceUrl, discoveredAt, eventDate
    }`,
  );
  const signals: NowSignalData[] = [];
  for (const doc of docs as any[]) {
    if (!doc.engineId || !doc.title || !doc.territory || !doc.sourceUrl) continue;
    if (!isNowSignalFresh(doc.discoveredAt, doc.eventDate)) continue;
    signals.push({
      id: doc.engineId,
      title: localized(lang, doc.title, doc.titleEn) || doc.title,
      territory: doc.territory,
      summary: localized(lang, doc.summary, doc.summaryEn) || doc.summary,
      sourceName: doc.sourceName ?? "",
      sourceUrl: doc.sourceUrl,
      date: doc.eventDate || undefined,
    });
  }
  return signals;
}

// --- Boutique (catalogue digital) -------------------------------------------
//
// Sanity est la seule source de vérité éditoriale et commerciale : aucune
// donnée produit/catégorie/collection n'est codée en dur ici — uniquement
// des types, des requêtes et du mapping. `publicationStatus` (visibilité)
// et `availability` (achetable) sont deux axes indépendants ; ne jamais
// déduire l'un de l'autre.

export type BoutiquePublicationStatus = "draft" | "published" | "archived";
export type BoutiqueAvailability = "available" | "limited" | "sold-out" | "unavailable";
export type BoutiquePriceDisplayMode = "exact" | "from" | "request";
export type BoutiqueCommerceMode = "inquiry" | "external-shop" | "none";
export type BoutiqueDownloadType = "images-hd" | "catalog-pdf" | "lookbook" | "press-kit" | "product-sheet" | "other";
export type BoutiqueSelectionMode = "featured" | "latest" | "manual";

export interface BoutiquePricing {
  displayMode: BoutiquePriceDisplayMode;
  amount?: number;
  currency?: string;
}

export interface BoutiqueDownload {
  title: string;
  type: BoutiqueDownloadType;
  url: string;
  order: number;
}

export interface BoutiqueVariantGroup {
  label: string;
  values: string[];
}

export interface BoutiqueCategoryData {
  id: string;
  slug: string;
  name: string;
  description?: string;
  image?: EditorialImageData;
  order: number;
}

export interface BoutiqueCollectionData {
  id: string;
  slug: string;
  name: string;
  description?: string;
  image?: EditorialImageData;
  heroImage?: EditorialImageData;
  order: number;
  featured: boolean;
  seo?: Seo;
}

export interface BoutiqueProductData {
  id: string;
  productCode: string;
  slug: string;
  name: string;
  shortDescription?: string;
  descriptionHtml?: string;
  category?: BoutiqueCategoryData;
  collection?: BoutiqueCollectionData;
  pricing: BoutiquePricing;
  availability: BoutiqueAvailability;
  publicationStatus: BoutiquePublicationStatus;
  commerceMode: BoutiqueCommerceMode;
  externalShopUrl?: string;
  variants: BoutiqueVariantGroup[];
  coverImage?: EditorialImageData;
  gallery: EditorialImageData[];
  downloads: BoutiqueDownload[];
  relatedProductSlugs: string[];
  featured: boolean;
  order: number;
  createdAt: string;
  seo?: Seo;
}

export interface BoutiqueSettingsData {
  active: boolean;
  navigationLabel: string;
  hero: { eyebrow?: string; title?: string; intro?: string; image?: EditorialImageData };
  showOnHomepage: boolean;
  homepageTitle?: string;
  homepageIntro?: string;
  homepageProductLimit: number;
  selectionMode: BoutiqueSelectionMode;
  selectedProductSlugs: string[];
  seoTitle?: string;
  seoDescription?: string;
}

const BOUTIQUE_CATEGORY_PROJECTION = `{
  _id, "slug": slug.current, nameFr, nameEn, descriptionFr, descriptionEn, image, order, active
}`;

const BOUTIQUE_COLLECTION_PROJECTION = `{
  _id, "slug": slug.current, nameFr, nameEn, descriptionFr, descriptionEn, image, heroImage, order, featured, active, seo
}`;

const BOUTIQUE_PRODUCT_PROJECTION = `{
  _id, productCode, "slug": slug.current, nameFr, nameEn, shortDescriptionFr, shortDescriptionEn,
  descriptionFr, descriptionEn,
  "category": category->${BOUTIQUE_CATEGORY_PROJECTION},
  "collection": collection->${BOUTIQUE_COLLECTION_PROJECTION},
  pricing, availability, publicationStatus, commerceMode, externalShopUrl,
  variants[]{labelFr, labelEn, values},
  coverImage, gallery,
  downloadableAssets[]{titleFr, titleEn, type, order, "url": file.asset->url},
  "relatedProductSlugs": relatedProducts[]->slug.current,
  featured, order, _createdAt, seo
}`;

function toPublicBoutiqueCategory(doc: any, lang: Lang): BoutiqueCategoryData | undefined {
  if (!doc?.slug) return undefined;
  return {
    id: doc._id,
    slug: doc.slug,
    name: localized(lang, doc.nameFr, doc.nameEn),
    description: localized(lang, doc.descriptionFr, doc.descriptionEn) || undefined,
    image: mapEditorialImage(doc.image),
    order: doc.order ?? 0,
  };
}

function toPublicBoutiqueCollection(doc: any, lang: Lang): BoutiqueCollectionData | undefined {
  // Une collection désactivée n'a plus de page publique — aucun produit ne
  // doit pointer vers un lien mort, donc elle disparaît aussi comme
  // référence portée par un produit (voir toPublicBoutiqueProduct).
  if (!doc?.slug || doc.active !== true) return undefined;
  return {
    id: doc._id,
    slug: doc.slug,
    name: localized(lang, doc.nameFr, doc.nameEn),
    description: localized(lang, doc.descriptionFr, doc.descriptionEn) || undefined,
    image: mapEditorialImage(doc.image),
    heroImage: mapEditorialImage(doc.heroImage),
    order: doc.order ?? 0,
    featured: doc.featured === true,
    seo: doc.seo,
  };
}

function toPublicBoutiqueProduct(doc: any, lang: Lang): BoutiqueProductData | undefined {
  if (!doc?.slug || !doc.productCode || !doc.coverImage) return undefined;
  // Les textes alternatifs du Studio n'existent qu'en français : en anglais, le nom de la pièce en tient lieu.
  const productImage = (raw: any) => {
    const image = mapEditorialImage(raw);
    return image && lang === "en" ? { ...image, alt: raw.altEn || localized(lang, doc.nameFr, doc.nameEn), caption: raw.captionEn } : image;
  };
  const cover = productImage(doc.coverImage);
  if (!cover) return undefined;

  const pricing: BoutiquePricing = {
    displayMode: doc.pricing?.displayMode ?? "request",
    amount: typeof doc.pricing?.amount === "number" ? doc.pricing.amount : undefined,
    currency: doc.pricing?.currency || undefined,
  };

  const downloads: BoutiqueDownload[] = (doc.downloadableAssets ?? [])
    .filter((d: any) => d?.url && d?.type)
    .map((d: any) => ({
      title: localized(lang, d.titleFr, d.titleEn),
      type: d.type,
      url: d.url,
      order: d.order ?? 0,
    }))
    .sort((a: BoutiqueDownload, b: BoutiqueDownload) => a.order - b.order);

  const variants: BoutiqueVariantGroup[] = (doc.variants ?? [])
    .filter((v: any) => v?.values?.length)
    .map((v: any) => ({ label: localized(lang, v.labelFr, v.labelEn), values: v.values }));

  return {
    id: doc._id,
    productCode: doc.productCode,
    slug: doc.slug,
    name: localized(lang, doc.nameFr, doc.nameEn),
    shortDescription: localized(lang, doc.shortDescriptionFr, doc.shortDescriptionEn) || undefined,
    descriptionHtml: toHtmlSafe(lang === "en" ? doc.descriptionEn : doc.descriptionFr) || undefined,
    category: toPublicBoutiqueCategory(doc.category, lang),
    collection: toPublicBoutiqueCollection(doc.collection, lang),
    pricing,
    availability: doc.availability ?? "unavailable",
    publicationStatus: doc.publicationStatus ?? "draft",
    commerceMode: doc.commerceMode ?? "none",
    externalShopUrl: doc.commerceMode === "external-shop" ? doc.externalShopUrl || undefined : undefined,
    variants,
    coverImage: cover,
    gallery: (doc.gallery ?? []).map(productImage).filter(Boolean) as EditorialImageData[],
    downloads,
    relatedProductSlugs: (doc.relatedProductSlugs ?? []).filter(Boolean),
    featured: doc.featured === true,
    order: doc.order ?? 0,
    createdAt: doc._createdAt,
    seo: doc.seo,
  };
}

/** Catalogue complet publié, trié par ordre éditorial — le filtrage/tri fin (recherche, prix...) se fait côté client sur ce même jeu de données, jamais par une nouvelle requête réseau. */
export async function getBoutiqueProducts(lang: Lang): Promise<BoutiqueProductData[]> {
  const docs = await sanityClient.fetch(
    `*[_type == "boutiqueProduct" && publicationStatus == "published"] | order(order asc) ${BOUTIQUE_PRODUCT_PROJECTION}`,
  );
  return (docs as any[]).map((doc) => toPublicBoutiqueProduct(doc, lang)).filter((p): p is BoutiqueProductData => Boolean(p));
}

export async function getBoutiqueProductBySlug(lang: Lang, slug: string): Promise<BoutiqueProductData | undefined> {
  const doc = await sanityClient.fetch(
    `*[_type == "boutiqueProduct" && publicationStatus == "published" && slug.current == $slug][0] ${BOUTIQUE_PRODUCT_PROJECTION}`,
    { slug },
  );
  return toPublicBoutiqueProduct(doc, lang);
}

export async function getFeaturedBoutiqueProducts(lang: Lang): Promise<BoutiqueProductData[]> {
  const docs = await sanityClient.fetch(
    `*[_type == "boutiqueProduct" && publicationStatus == "published" && featured == true] | order(order asc) ${BOUTIQUE_PRODUCT_PROJECTION}`,
  );
  return (docs as any[]).map((doc) => toPublicBoutiqueProduct(doc, lang)).filter((p): p is BoutiqueProductData => Boolean(p));
}

export async function getProductsByCategory(lang: Lang, categorySlug: string): Promise<BoutiqueProductData[]> {
  const docs = await sanityClient.fetch(
    `*[_type == "boutiqueProduct" && publicationStatus == "published" && category->slug.current == $categorySlug] | order(order asc) ${BOUTIQUE_PRODUCT_PROJECTION}`,
    { categorySlug },
  );
  return (docs as any[]).map((doc) => toPublicBoutiqueProduct(doc, lang)).filter((p): p is BoutiqueProductData => Boolean(p));
}

export async function getProductsByCollection(lang: Lang, collectionSlug: string): Promise<BoutiqueProductData[]> {
  const docs = await sanityClient.fetch(
    `*[_type == "boutiqueProduct" && publicationStatus == "published" && collection->slug.current == $collectionSlug] | order(order asc) ${BOUTIQUE_PRODUCT_PROJECTION}`,
    { collectionSlug },
  );
  return (docs as any[]).map((doc) => toPublicBoutiqueProduct(doc, lang)).filter((p): p is BoutiqueProductData => Boolean(p));
}

/** Seules les catégories actives apparaissent dans le filtre — les produits qui référencent une catégorie désactivée restent inchangés (voir toPublicBoutiqueProduct, qui ne filtre pas sur `active`). */
export async function getBoutiqueCategories(lang: Lang): Promise<BoutiqueCategoryData[]> {
  const docs = await sanityClient.fetch(
    `*[_type == "boutiqueCategory" && active == true] | order(order asc) ${BOUTIQUE_CATEGORY_PROJECTION}`,
  );
  return (docs as any[]).map((doc) => toPublicBoutiqueCategory(doc, lang)).filter((c): c is BoutiqueCategoryData => Boolean(c));
}

/** Seules les collections actives génèrent une page publique (getStaticPaths de /showroom/collection/[slug] s'appuie directement sur cette fonction). */
export async function getBoutiqueCollections(lang: Lang): Promise<BoutiqueCollectionData[]> {
  const docs = await sanityClient.fetch(
    `*[_type == "boutiqueCollection" && active == true] | order(order asc) ${BOUTIQUE_COLLECTION_PROJECTION}`,
  );
  return (docs as any[]).map((doc) => toPublicBoutiqueCollection(doc, lang)).filter((c): c is BoutiqueCollectionData => Boolean(c));
}

/**
 * Singleton — absent tant que personne n'a créé le document dans Studio
 * (rien n'est inventé) : dans ce cas `active` retombe sur `false`, donc la
 * Boutique reste invisible sur le site tant qu'un éditeur ne l'a pas
 * explicitement configurée.
 *
 * Header.astro appelle cette fonction sur CHAQUE page du site (pour savoir
 * si le lien "Boutique" doit apparaître) — sans mémoïsation, un document
 * language-agnostic identique aurait été re-récupéré par un aller-retour
 * réseau Sanity séparé sur chacune des ~130 pages du build (mesuré : ce
 * seul appel a fait passer le build de ~30s à plus de 4 minutes). Le build
 * Astro tourne dans un seul processus Node pour tout le site statique : un
 * cache module-level, valable le temps du build, est donc correct — la
 * donnée ne change jamais entre deux pages d'un même build.
 */
let boutiqueSettingsDocPromise: Promise<any> | undefined;
function fetchBoutiqueSettingsDoc(): Promise<any> {
  if (!boutiqueSettingsDocPromise) {
    boutiqueSettingsDocPromise = sanityClient.fetch(
      `*[_id == "boutiqueSettings"][0]{
        active, navigationLabelFr, navigationLabelEn,
        heroEyebrowFr, heroEyebrowEn, heroTitleFr, heroTitleEn, heroIntroFr, heroIntroEn, heroImage,
        showOnHomepage, homepageTitleFr, homepageTitleEn, homepageIntroFr, homepageIntroEn, homepageProductLimit,
        selectionMode, "selectedProductSlugs": selectedProducts[]->slug.current,
        seoTitleFr, seoTitleEn, seoDescriptionFr, seoDescriptionEn
      }`,
    );
  }
  return boutiqueSettingsDocPromise;
}

export async function getBoutiqueSettings(lang: Lang): Promise<BoutiqueSettingsData> {
  const doc = await fetchBoutiqueSettingsDoc();
  return {
    active: doc?.active === true,
    navigationLabel: localized(lang, doc?.navigationLabelFr, doc?.navigationLabelEn) || (lang === "en" ? "Shop" : "Boutique"),
    hero: {
      eyebrow: localized(lang, doc?.heroEyebrowFr, doc?.heroEyebrowEn) || undefined,
      title: localized(lang, doc?.heroTitleFr, doc?.heroTitleEn) || undefined,
      intro: localized(lang, doc?.heroIntroFr, doc?.heroIntroEn) || undefined,
      image: mapEditorialImage(doc?.heroImage),
    },
    showOnHomepage: doc?.showOnHomepage === true,
    homepageTitle: localized(lang, doc?.homepageTitleFr, doc?.homepageTitleEn) || undefined,
    homepageIntro: localized(lang, doc?.homepageIntroFr, doc?.homepageIntroEn) || undefined,
    homepageProductLimit: doc?.homepageProductLimit ?? 4,
    selectionMode: doc?.selectionMode ?? "featured",
    selectedProductSlugs: (doc?.selectedProductSlugs ?? []).filter(Boolean),
    seoTitle: localized(lang, doc?.seoTitleFr, doc?.seoTitleEn) || undefined,
    seoDescription: localized(lang, doc?.seoDescriptionFr, doc?.seoDescriptionEn) || undefined,
  };
}

// --- Candidature Talent (singleton "talentApplicationSettings") -----------
//
// Contenu public et non sensible uniquement (textes, FAQ, notice de
// confidentialité, bascule d'ouverture). Les candidatures elles-mêmes ne
// sont JAMAIS lues ni écrites via ce client Sanity — elles vivent dans
// Cloudflare D1 + KV (voir functions/api/talent-application/, functions/
// api/admin/), précisément parce que ce dataset est lisible sans
// authentification (confirmé lors de l'audit Agenda de cette session).

export interface TalentFaqItem {
  question: string;
  answer: string;
}

export interface TalentApplicationSettingsData {
  applicationsOpen: boolean;
  minorsAllowed: boolean;
  navigationLabel: string;
  internalNotificationEmail?: string;
  /** Écran d'accueil de /candidater — vides : textes i18n et photographie par défaut. */
  welcomeTitle?: string;
  welcomeSubtitle?: string;
  welcomeImage?: EditorialImageData;
  intro?: string;
  closedMessage?: string;
  minorsMessage?: string;
  confirmationMessage?: string;
  faqItems: TalentFaqItem[];
  privacyNoticeHtml: string;
  privacyNoticeVersion: string;
  seoTitle?: string;
  seoDescription?: string;
}

let talentApplicationSettingsDocPromise: Promise<any> | undefined;
function fetchTalentApplicationSettingsDoc(): Promise<any> {
  if (!talentApplicationSettingsDocPromise) {
    talentApplicationSettingsDocPromise = sanityClient.fetch(
      `*[_id == "talentApplicationSettings"][0]{
        applicationsOpen, minorsAllowed, navigationLabelFr, navigationLabelEn, internalNotificationEmail,
        welcomeTitleFr, welcomeTitleEn, welcomeSubtitleFr, welcomeSubtitleEn, welcomeImage,
        introFr, introEn, closedMessageFr, closedMessageEn, minorsMessageFr, minorsMessageEn,
        confirmationMessageFr, confirmationMessageEn,
        faqItems[]{ questionFr, questionEn, answerFr, answerEn },
        privacyNoticeFr, privacyNoticeEn, privacyNoticeVersion,
        seoTitleFr, seoTitleEn, seoDescriptionFr, seoDescriptionEn
      }`,
    );
  }
  return talentApplicationSettingsDocPromise;
}

export async function getTalentApplicationSettings(lang: Lang): Promise<TalentApplicationSettingsData> {
  const doc = await fetchTalentApplicationSettingsDoc();
  const faqItems: TalentFaqItem[] = (doc?.faqItems ?? [])
    .map((item: any) => ({
      question: localized(lang, item?.questionFr, item?.questionEn),
      answer: localized(lang, item?.answerFr, item?.answerEn),
    }))
    .filter((item: TalentFaqItem) => item.question && item.answer);

  return {
    applicationsOpen: doc?.applicationsOpen === true,
    minorsAllowed: doc?.minorsAllowed === true,
    navigationLabel: localized(lang, doc?.navigationLabelFr, doc?.navigationLabelEn) || (lang === "en" ? "Apply now" : "Proposer ma candidature"),
    internalNotificationEmail: doc?.internalNotificationEmail || undefined,
    // Strictement dans la langue de la page : un titre anglais manquant
    // retombe sur le texte i18n anglais, jamais sur le français de Sanity.
    welcomeTitle: (lang === "en" ? doc?.welcomeTitleEn : doc?.welcomeTitleFr) || undefined,
    welcomeSubtitle: (lang === "en" ? doc?.welcomeSubtitleEn : doc?.welcomeSubtitleFr) || undefined,
    welcomeImage: (() => {
      const image = mapEditorialImage(doc?.welcomeImage);
      return image ? { ...image, alt: (lang === "en" ? doc?.welcomeImage?.altEn : doc?.welcomeImage?.altFr) || "" } : undefined;
    })(),
    intro: localized(lang, doc?.introFr, doc?.introEn) || undefined,
    closedMessage: localized(lang, doc?.closedMessageFr, doc?.closedMessageEn) || undefined,
    minorsMessage: localized(lang, doc?.minorsMessageFr, doc?.minorsMessageEn) || undefined,
    confirmationMessage: localized(lang, doc?.confirmationMessageFr, doc?.confirmationMessageEn) || undefined,
    faqItems,
    // Domaine canonique du site : sans www.
    privacyNoticeHtml: (toHtmlSafe(lang === "en" ? doc?.privacyNoticeEn : doc?.privacyNoticeFr) || "").replaceAll("https://www.weblack.fr", "https://weblack.fr"),
    privacyNoticeVersion: doc?.privacyNoticeVersion || "non-definie",
    seoTitle: localized(lang, doc?.seoTitleFr, doc?.seoTitleEn) || undefined,
    seoDescription: localized(lang, doc?.seoDescriptionFr, doc?.seoDescriptionEn) || undefined,
  };
}

// ── WEBLACK Opportunities ────────────────────────────────────────────────
// Source unique : documents Sanity `opportunity` (voir src/lib/opportunities.ts).
// Lus une fois par build ; un document incomplet est écarté et signalé dans
// le journal de build plutôt que publié à moitié.
let opportunitiesPromise: Promise<Opportunity[]> | undefined;

export function getOpportunities(): Promise<Opportunity[]> {
  opportunitiesPromise ??= (async () => {
    const raw = await sanityClient.fetch<unknown[]>(`*[_type == "opportunity" && status in ["published", "closed", "archived"]] | order(deadline asc) ${OPPORTUNITY_PROJECTION}`);
    const target = { projectId: import.meta.env.SANITY_PROJECT_ID, dataset: import.meta.env.SANITY_DATASET };
    const out: Opportunity[] = [];
    const seen = new Set<string>();
    for (const doc of raw ?? []) {
      const r = normalizeOpportunity(doc, target);
      if (!r.ok) {
        console.warn(`[opportunities] document ${r.id} écarté : ${r.reasons.join(" ; ")}`);
        continue;
      }
      if (seen.has(r.opportunity.slug)) {
        console.warn(`[opportunities] slug en double « ${r.opportunity.slug} » : seul le premier document est publié`);
        continue;
      }
      seen.add(r.opportunity.slug);
      out.push(r.opportunity);
    }
    return out;
  })();
  return opportunitiesPromise;
}

// ── En ce moment ─────────────────────────────────────────────────────────
// Une lecture par langue et par build : l'en-tête, le pied de page et l'accueil la partagent.
const momentPromises = new Map<Lang, Promise<Moment>>();

export function getMoment(lang: Lang): Promise<Moment> {
  let promise = momentPromises.get(lang);
  if (!promise) {
    promise = Promise.all([getAllPublicAgendaEvents(lang), getOpportunities(), getLiveEntries(lang)]).then(([events, opportunities, lives]) =>
      buildMoment({ events, opportunities, lives }, new Date()),
    );
    momentPromises.set(lang, promise);
  }
  return promise;
}
