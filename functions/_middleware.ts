/**
 * Un seul domaine canonique : weblack.fr. Tout autre hôte public du même site
 * (www) est renvoyé en 301 vers la même adresse, requête comprise.
 *
 * Pourquoi ici : public/_redirects ne sait pas filtrer sur le nom d'hôte. Une
 * règle de redirection Cloudflare ferait la même chose sans exécuter de
 * fonction ; si elle est créée un jour, ce fichier peut être supprimé.
 */
export const CANONICAL_HOST = "weblack.fr";

export function canonicalRedirect(url: URL): string | undefined {
  if (url.hostname !== `www.${CANONICAL_HOST}`) return undefined;
  return `https://${CANONICAL_HOST}${url.pathname}${url.search}`;
}

export const onRequest: PagesFunction = async (ctx) => {
  const target = canonicalRedirect(new URL(ctx.request.url));
  return target ? new Response(null, { status: 301, headers: { Location: target } }) : ctx.next!();
};
