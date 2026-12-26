/**
 * « En ce moment » — la règle de fraîcheur, isolée pour être vérifiable seule.
 *
 * Un onglet n'existe que s'il a quelque chose d'actuel à montrer ; si les
 * trois sont vides, la rubrique quitte la navigation et l'accueil. Recalculée
 * à chaque construction du site (une par jour au moins, ops/daily-rebuild).
 */
import type { AgendaEventData } from "./agenda-public.ts";
import type { LivePublicData } from "./live-public.ts";
import { isClosed, type Opportunity } from "./opportunities.ts";

export type MomentTab = "rendez-vous" | "opportunites" | "replays";

export interface Moment {
  events: AgendaEventData[];
  opportunities: Opportunity[];
  replays: LivePublicData[];
  /** Le seul cas où le mot « direct » s'affiche. */
  onAir?: LivePublicData;
  tabs: MomentTab[];
  isFresh: boolean;
}

/**
 * Un replay n'est montré que daté — et si sa date ne contredit pas l'année
 * inscrite dans son titre ou son adresse : une date fausse ne date rien.
 */
export function isDatedReplay(live: Pick<LivePublicData, "state" | "scheduledStart" | "title" | "slug">): boolean {
  if (live.state !== "REPLAY" && live.state !== "ARCHIVED") return false;
  const time = live.scheduledStart ? Date.parse(live.scheduledStart) : Number.NaN;
  if (Number.isNaN(time)) return false;
  const years = `${live.title} ${live.slug}`.match(/\b20\d{2}\b/g);
  return !years || years.includes(String(new Date(time).getUTCFullYear()));
}

export function buildMoment(
  input: { events: AgendaEventData[]; opportunities: Opportunity[]; lives: LivePublicData[] },
  now: Date,
): Moment {
  const today = now.toISOString().slice(0, 10);
  const events = input.events
    .filter((event) => (event.endDate || event.startDate) >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const opportunities = input.opportunities.filter((item) => !isClosed(item, now.getTime()));
  const replays = input.lives.filter(isDatedReplay).sort((a, b) => b.scheduledStart!.localeCompare(a.scheduledStart!));
  const onAir = input.lives.find((live) => live.state === "ON_AIR" || live.state === "ENDING");

  const tabs: MomentTab[] = [];
  if (events.length) tabs.push("rendez-vous");
  if (opportunities.length) tabs.push("opportunites");
  if (replays.length) tabs.push("replays");
  return { events, opportunities, replays, onAir, tabs, isFresh: tabs.length > 0 || Boolean(onAir) };
}
