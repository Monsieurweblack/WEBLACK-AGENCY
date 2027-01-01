/** Confirmation de l'inscription à la lettre : le lien de l'e-mail affiche un bouton, seul le bouton agit. */
import { checkRateLimit } from "../../lib/rateLimit.ts";
import { writesAllowed } from "../../lib/environment.ts";
import { confirmSubscription, configured, newsletterPage, PAGE, pendingSubscription, type NewsletterEnv, type NewsletterLang } from "../../lib/newsletter.ts";

const expired = (lang: NewsletterLang) => newsletterPage(lang, 410, ...PAGE[lang].expired);

export const onRequestGet: PagesFunction<NewsletterEnv> = async ({ request, env }) => {
  if (!configured(env)) return newsletterPage("fr", 503, ...PAGE.fr.provider);
  const token = new URL(request.url).searchParams.get("t") ?? "";
  const found = await pendingSubscription(env, token);
  if (!found) return expired("fr");
  const [title, text, button] = PAGE[found.lang].confirm;
  return newsletterPage(found.lang, 200, title, text, { action: "/api/newsletter/confirm", token, button });
};

export const onRequestPost: PagesFunction<NewsletterEnv> = async ({ request, env }) => {
  if (!configured(env) || !writesAllowed(env, request)) return newsletterPage("fr", 503, ...PAGE.fr.provider);
  const rate = await checkRateLimit(env.PHOTOS, request, "newsletter-link", 20, 60 * 60);
  if (!rate.allowed) return newsletterPage("fr", 429, ...PAGE.fr.provider);
  const form = await request.formData().catch(() => null);
  const token = String(form?.get("t") ?? "");
  const lang = (await pendingSubscription(env, token))?.lang ?? "fr";
  const result = await confirmSubscription(env, new URL(request.url).origin, token);
  if (result === "expired") return expired(lang);
  return result === "done" ? newsletterPage(lang, 200, ...PAGE[lang].confirmed) : newsletterPage(lang, 502, ...PAGE[lang].provider);
};
