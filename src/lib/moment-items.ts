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
  /** Annonces : lues à la requête par functions/lib/opportunities.ts. */
  opportunity?: { slug: string; status: string; deadline: string };
}

const COPY = {
  fr: { organized: "Organisé par WEBLACK", spotted: "Repéré par WEBLACK", to: "au", until: "Jusqu’au", closedOn: "Clôturée le", opportunity: "Opportunité", replay: "Replay", live: "En direct" },
  en: { organized: "Organised by WEBLACK", spotted: "Spotted by WEBLACK", to: "to", until: "Until", closedOn: "Closed on", opportunity: "Opportunity", replay: "Replay", live: "Live now" },
} as const satisfies Record<Lang, Record<string, string>>;

export const eventBadge = (event: AgendaEventData, lang: Lang): string => (event.organizedByWeblack ? COPY[lang].organized : COPY[lang].spotted);

export function eventItem(event: AgendaEventData, lang: Lang): MomentItem {
  return {
    href: localizedPath(lang, `/opportunites/rendez-vous/${event.slug}`),
    title: insecable(event.eventName),
    date: dateRange(event, lang, COPY[lang].to),
    place: placeLine(event),
    badge: eventBadge(event, lang),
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
