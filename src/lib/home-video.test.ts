import test from "node:test";
import assert from "node:assert/strict";
import { homeVideoUrl, normalizeHomeVideo } from "./home-video.ts";

const asset = (over = {}) => ({ url: "https://cdn.sanity.io/files/p/production/a.mp4", sha1hash: "a".repeat(40), mimeType: "video/mp4", size: 2_000_000, ...over });
const doc = (over = {}) => ({
  active: true,
  video: asset(),
  poster: { hotspot: { x: 0.3, y: 0.6 }, asset: { url: "https://cdn.sanity.io/images/p/production/b-1560x1040.jpg", width: 1560, height: 1040 } },
  altFr: "Mannequins sur le podium",
  altEn: "Models on the runway",
  captionFr: "Paris, 2026",
  ...over,
});

test("vidéo complète : fichier publié sous un nom tiré de son contenu", () => {
  const video = normalizeHomeVideo(doc());
  assert.equal(video && homeVideoUrl(video.desktop), `/videos/${"a".repeat(16)}.mp4`);
  assert.equal(video?.poster.position, "30% 60%");
  assert.equal(video?.caption.en, "Paris, 2026");
});

test("sans version téléphone, la vidéo ordinateur sert partout", () => {
  const video = normalizeHomeVideo(doc());
  assert.deepEqual(video?.mobile, video?.desktop);
  assert.equal(normalizeHomeVideo(doc({ videoMobile: asset({ sha1hash: "b".repeat(40) }) }))?.mobile.name, "b".repeat(16));
});

test("rubrique vide, désactivée ou incomplète : la vidéo du code reste", () => {
  for (const raw of [null, {}, doc({ active: false }), doc({ video: null }), doc({ poster: null }), doc({ altFr: " " }), doc({ altEn: undefined })]) assert.equal(normalizeHomeVideo(raw), undefined);
});

test("fichier d'un autre format, trop lourd ou hors de Sanity : refusé", () => {
  for (const over of [{ mimeType: "video/quicktime" }, { size: 13 * 1024 * 1024 }, { url: "https://exemple.org/a.mp4" }, { sha1hash: "../x" }]) assert.equal(normalizeHomeVideo(doc({ video: asset(over) })), undefined);
});
