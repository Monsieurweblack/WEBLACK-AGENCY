/**
 * Expériences saisonnières — seul endroit où se règlent leurs dates.
 *
 * Pour l'an prochain : ajouter une ligne à SNOW_SEASONS (ou modifier
 * celle-ci). Pour couper la neige immédiatement : vider le tableau.
 *
 * Les dates sont lues dans le navigateur au moment de la visite, pas à la
 * compilation : la neige commence et s'arrête seule, sans redéploiement.
 */
export interface Season {
  /** Premier jour, inclus (AAAA-MM-JJ). */
  from: string;
  /** Dernier jour, inclus (AAAA-MM-JJ). */
  to: string;
}

export const SNOW_SEASONS: readonly Season[] = [{ from: "2026-12-24", to: "2027-01-03" }];

/** Les bornes sont des journées de Paris, pour que tous les visiteurs voient la même période. */
export const SEASON_TIME_ZONE = "Europe/Paris";

/** Date du jour à Paris, au format AAAA-MM-JJ (comparable comme du texte). */
export function seasonDay(now: Date): string {
  // Paris est à UTC+1 ou UTC+2 : quand les deux donnent le même jour, soit 23 h sur 24, la réponse est là.
  // Charger les fuseaux du navigateur (ci-dessous) fige un téléphone lent plus de 100 ms, sur chaque page.
  const dayAt = (hours: number) => new Date(now.getTime() + hours * 3_600_000).toISOString().slice(0, 10);
  if (dayAt(1) === dayAt(2)) return dayAt(1);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SEASON_TIME_ZONE,
    calendar: "gregory",
    numberingSystem: "latn",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function isSnowSeason(now: Date = new Date(), seasons: readonly Season[] = SNOW_SEASONS): boolean {
  const day = seasonDay(now);
  return seasons.some((season) => day >= season.from && day <= season.to);
}
