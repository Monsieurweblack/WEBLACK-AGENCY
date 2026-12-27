import { defineMiddleware } from "astro:middleware";
import { ponctuation, ponctuationHtml } from "./lib/typography";

/** À la compilation (site statique) et en développement : ponctuation des pages, du flux RSS, de llms.txt et de l’index de recherche. */
export const onRequest = defineMiddleware(async ({ url }, next) => {
  const response = await next();
  const lang = /^\/en(\/|$)/.test(url.pathname) ? "en" : "fr";
  if (/(?:search-index\.json|rss\.xml|llms\.txt)$/.test(url.pathname)) return new Response(ponctuation(await response.text(), lang), response);
  if (!response.headers.get("content-type")?.includes("text/html")) return response;
  return new Response(ponctuationHtml(await response.text(), lang), response);
});
