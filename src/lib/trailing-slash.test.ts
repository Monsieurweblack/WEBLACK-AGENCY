import assert from "node:assert/strict";
import { test } from "node:test";
import { withTrailingSlash } from "./trailing-slash.ts";

test("une route reçoit la barre finale, une seule fois", () => {
  assert.equal(withTrailingSlash("/talents"), "/talents/");
  assert.equal(withTrailingSlash("/talents/"), "/talents/");
  assert.equal(withTrailingSlash("/"), "/");
});

test("requête et ancre restent après la barre", () => {
  assert.equal(withTrailingSlash("/commencer?from=header"), "/commencer/?from=header");
  assert.equal(withTrailingSlash("/commencer/?from=header"), "/commencer/?from=header");
  assert.equal(withTrailingSlash("/about#equipe"), "/about/#equipe");
  assert.equal(withTrailingSlash("/#work"), "/#work");
});

test("un fichier n'en reçoit jamais", () => {
  assert.equal(withTrailingSlash("/search-index.json"), "/search-index.json");
  assert.equal(withTrailingSlash("/journal/rss.xml"), "/journal/rss.xml");
});
