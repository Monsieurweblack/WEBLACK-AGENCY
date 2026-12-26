import test from "node:test";
import assert from "node:assert/strict";
import { SEASON_TIME_ZONE, isSnowSeason, seasonDay, SNOW_SEASONS } from "./seasonal.ts";

test("la neige couvre du 24 décembre 2026 au 3 janvier 2027 inclus, heure de Paris", () => {
  assert.equal(isSnowSeason(new Date("2026-12-23T23:59:59+01:00")), false);
  assert.equal(isSnowSeason(new Date("2026-12-24T00:00:00+01:00")), true);
  assert.equal(isSnowSeason(new Date("2026-12-31T23:59:59+01:00")), true);
  assert.equal(isSnowSeason(new Date("2027-01-01T00:00:00+01:00")), true);
  assert.equal(isSnowSeason(new Date("2027-01-03T23:59:59+01:00")), true);
  assert.equal(isSnowSeason(new Date("2027-01-04T00:00:00+01:00")), false);
});

test("inactive le reste de l'année et l'hiver suivant tant qu'aucune saison n'est ajoutée", () => {
  assert.equal(isSnowSeason(new Date("2026-07-14T12:00:00Z")), false);
  assert.equal(isSnowSeason(new Date("2027-12-25T12:00:00Z")), false);
  assert.equal(isSnowSeason(new Date("2026-12-25T12:00:00Z"), []), false);
});

test("les saisons déclarées sont bien formées", () => {
  for (const { from, to } of SNOW_SEASONS) {
    assert.match(from, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(to, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(from <= to);
  }
  assert.equal(seasonDay(new Date("2026-12-23T23:30:00Z")), "2026-12-24");
});

test("le calcul rapide donne le jour de Paris à chaque heure de l'année, changements d'heure compris", () => {
  const paris = new Intl.DateTimeFormat("sv-SE", { timeZone: SEASON_TIME_ZONE });
  for (let t = Date.UTC(2026, 11, 1, 0, 30); t < Date.UTC(2028, 0, 5); t += 3_600_000) {
    const now = new Date(t);
    assert.equal(seasonDay(now), paris.format(now), now.toISOString());
  }
});
