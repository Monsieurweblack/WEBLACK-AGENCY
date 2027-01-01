/** Lignes datées (opportunités, radar, replays), communes à la page Opportunités et à l'accueil. */
import { localizedPath, type Lang } from "../i18n/utils";
import { dateRange, placeLine } from "./agenda-format";
import { formatDeadline } from "./opportunity-copy";
import type { AgendaEventData, LivePublicData } from "./content";
import type { Moment } from "./moment";
import type { Opportunity } from "./opportunities";
import { BRIEF_OPTIONS } from "./start-options";
import { insecable } from "./offers";

export interface MomentItem {
  href: string;
  title: string;
  /** Toujours issue de la donnée, jamais écrite à la main. */
  date?: string;
  place?: string;
  /** « Organisé par WEBLACK », « Repéré par WEBLACK », « Replay »… */
  badge: string;
  /** Rendez-vous : famille et fin, pour filtrer et retirer la ligne une fois passée. */
  event?: { kind: EventKind; month: string; end: string };
  /** Annonces : lues à la requête par functions/lib/opportunities.ts. */
  opportunity?: { slug: string; status: string; deadline: string };
}

/** Les types saisis sont libres et bilingues ; cinq familles suffisent au filtre. */
export const EVENT_KINDS = {
  exhibition: { fr: "Expositions", en: "Exhibitions" },
  trade: { fr: "Mode, salons et foires", en: "Fashion, trade shows and fairs" },
  festival: { fr: "Festivals", en: "Festivals" },
  talk: { fr: "Conférences et ateliers", en: "Talks and workshops" },
  stage: { fr: "Spectacles et concerts", en: "Performances and concerts" },
} as const;
export type EventKind = keyof typeof EVENT_KINDS;
export function eventKind(type = ""): EventKind {
  if (/fashion week|salon|fair|foire/i.test(type)) return "trade";
  if (/festival/i.test(type)) return "festival";
  if (/talk|workshop|conf[ée]rence|table ronde|atelier/i.test(type)) return "talk";
  if (/exhibition|exposition/i.test(type)) return "exhibition";
  return "stage";
}

const COPY = {
  fr: { organized: "Organisé par WEBLACK", spotted: "Repéré par WEBLACK", to: "au", until: "Jusqu’au", closedOn: "Clôturée le", opportunity: "Opportunité", replay: "Replay", live: "En direct" },
  en: { organized: "Organised by WEBLACK", spotted: "Spotted by WEBLACK", to: "to", until: "Until", closedOn: "Closed on", opportunity: "Opportunity", replay: "Replay", live: "Live now" },
} as const satisfies Record<Lang, Record<string, string>>;

export const eventBadge = (event: AgendaEventData, lang: Lang): string => (event.organizedByWeblack ? COPY[lang].organized : COPY[lang].spotted);

export function eventItem(event: AgendaEventData, lang: Lang): MomentItem {
  return {
    href: localizedPath(lang, `/opportunites/rendez-vous/${event.slug}`),
    // Titres saisis librement : majuscule initiale à l’affichage.
    title: insecable(event.eventName.charAt(0).toUpperCase() + event.eventName.slice(1)),
    date: dateRange(event, lang, COPY[lang].to),
    place: placeLine(event),
    badge: eventBadge(event, lang),
    event: { kind: eventKind(event.eventType), month: event.startDate.slice(0, 7), end: event.endDate || event.startDate },
  };
}

export function opportunityItem(item: Opportunity, lang: Lang, closed = false): MomentItem {
  return {
    href: localizedPath(lang, `/opportunites/${item.slug}`),
    title: insecable(item.text[lang].title),
    date: `${closed ? COPY[lang].closedOn : COPY[lang].until} ${formatDeadline(item.deadline, lang)}`,
    place: item.text[lang].location,
    badge: item.kind ? BRIEF_OPTIONS[lang].opportunityKind[item.kind] : COPY[lang].opportunity,
    opportunity: { slug: item.slug, status: item.status, deadline: item.deadline },
  };
}

export function liveItem(live: LivePublicData, lang: Lang, onAir = false): MomentItem {
  return {
    href: localizedPath(lang, `/opportunites/replays/${live.slug}`),
    title: insecable(live.title),
    date: live.scheduledStart ? formatDeadline(live.scheduledStart, lang) : undefined,
    place: live.location,
    badge: onAir ? COPY[lang].live : COPY[lang].replay,
  };
}

/** Le direct, puis les échéances les plus proches. */
export function momentItems(moment: Moment, lang: Lang): MomentItem[] {
  return [
    ...(moment.onAir ? [liveItem(moment.onAir, lang, true)] : []),
    ...moment.opportunities.map((item) => opportunityItem(item, lang)),
    ...moment.events.map((event) => eventItem(event, lang)),
    ...moment.replays.map((live) => liveItem(live, lang)),
  ];
}
