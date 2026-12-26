/**
 * Les pages d'aperçu (/apercu/…) ne doivent jamais atteindre la production.
 * Elles existent en développement, sur les préversions Cloudflare (toute
 * branche autre que main) et dans un build local lancé avec
 * DESIGN_PREVIEW=true. Partout ailleurs, dans le doute, elles sont absentes.
 *
 * Elles vivent hors de src/pages/ et ne sont déclarées que si l'aperçu est
 * permis : une page de src/pages/ sans route générée laissait tout de même
 * ses images dans dist/.
 * @param {Record<string, string | undefined>} env
 */
export function designPreviewEnabled(env, dev = false) {
  if (dev) return true;
  if (env.CF_PAGES_BRANCH) return env.CF_PAGES_BRANCH !== "main";
  return env.DESIGN_PREVIEW === "true";
}

/** Intégration Astro qui déclare les routes d'aperçu. */
export function designPreview() {
  return {
    name: "weblack:design-preview",
    hooks: {
      "astro:config:setup": ({ command, injectRoute }) => {
        if (designPreviewEnabled(process.env, command === "dev")) {
          for (const page of ["systeme", "core"]) {
            injectRoute({ pattern: `/apercu/${page}`, entrypoint: `./src/apercu/${page}.astro`, prerender: true });
          }
        }
      },
    },
  };
}
