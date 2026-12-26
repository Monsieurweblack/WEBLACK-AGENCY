import test from "node:test";
import assert from "node:assert/strict";
import { canonicalRedirect } from "../_middleware.ts";

test("www renvoie vers le domaine canonique, chemin et requête compris", () => {
  assert.equal(canonicalRedirect(new URL("https://www.weblack.fr/creatif/?a=1&b=2")), "https://weblack.fr/creatif/?a=1&b=2");
});

test("le domaine canonique, les previews et le local ne sont jamais redirigés", () => {
  for (const host of ["https://weblack.fr/", "https://abc.weblack.pages.dev/", "http://localhost:8788/"]) {
    assert.equal(canonicalRedirect(new URL(host)), undefined);
  }
});
