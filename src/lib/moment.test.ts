import test from "node:test";
import assert from "node:assert/strict";
import { buildMoment, isDatedReplay } from "./moment.ts";

const now = new Date("2027-02-10T09:00:00Z");
const event = (startDate: string, endDate?: string) => ({ slug: startDate, eventName: "Test", startDate, endDate, city: "Paris" }) as any;
const call = (deadline: string, status = "published") => ({ slug: deadline, deadline, status }) as any;
const live = (over: object) => ({ slug: "defile", title: "Défilé", state: "REPLAY", scheduledStart: "2026-05-01T18:00:00Z", ...over }) as any;

test("rien d'actuel : aucun onglet, la rubrique disparaît", () => {
  const m = buildMoment({ events: [event("2027-01-02")], opportunities: [call("2026-12-01T22:59:59Z")], lives: [live({ scheduledStart: undefined })] }, now);
  assert.deepEqual(m.tabs, []);
  assert.equal(m.isFresh, false);
});

test("chaque onglet apparaît avec son contenu, et lui seul", () => {
  assert.deepEqual(buildMoment({ events: [event("2027-03-01")], opportunities: [], lives: [] }, now).tabs, ["rendez-vous"]);
  assert.deepEqual(buildMoment({ events: [], opportunities: [call("2027-03-01T22:59:59Z")], lives: [] }, now).tabs, ["opportunites"]);
  assert.deepEqual(buildMoment({ events: [], opportunities: [], lives: [live({})] }, now).tabs, ["replays"]);
});

test("un événement en cours reste affiché jusqu'à son dernier jour inclus", () => {
  assert.equal(buildMoment({ events: [event("2027-02-01", "2027-02-10")], opportunities: [], lives: [] }, now).events.length, 1);
  assert.equal(buildMoment({ events: [event("2027-02-01", "2027-02-09")], opportunities: [], lives: [] }, now).events.length, 0);
});

test("une annonce clôturée à la main n'est jamais ouverte", () => {
  assert.equal(buildMoment({ events: [], opportunities: [call("2027-03-01T22:59:59Z", "closed")], lives: [] }, now).opportunities.length, 0);
});

test("replay : sans date, ou daté d'une autre année que son titre, il n'est pas montré", () => {
  assert.equal(isDatedReplay(live({ scheduledStart: undefined })), false);
  assert.equal(isDatedReplay(live({ title: "ZE DEFILE PARIS 2026", scheduledStart: "2025-04-26T18:00:00Z" })), false);
  assert.equal(isDatedReplay(live({ title: "ZE DEFILE PARIS 2025", scheduledStart: "2025-04-26T18:00:00Z" })), true);
});

test("« direct » : seulement pendant un direct réel", () => {
  assert.equal(buildMoment({ events: [], opportunities: [], lives: [live({ state: "SCHEDULED" })] }, now).onAir, undefined);
  assert.equal(buildMoment({ events: [], opportunities: [], lives: [live({ state: "ON_AIR" })] }, now).onAir?.slug, "defile");
});
