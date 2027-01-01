/**
 * Inscription à la lettre : première étape. L'adresse reçoit un lien de
 * confirmation ; elle n'est inscrite qu'une fois ce lien validé
 * (newsletter/confirm.ts). Même réponse pour une adresse déjà inscrite : rien
 * ne révèle qui figure dans la liste.
 */
import { json } from "../lib/json.ts";
import { checkRateLimit } from "../lib/rateLimit.ts";
import { writesAllowed } from "../lib/environment.ts";
import { sha256 } from "../lib/member.ts";
import { configured, newsletterPage, PAGE, requestSubscription, type NewsletterEnv } from "../lib/newsletter.ts";

const MAX_BODY_BYTES = 4 * 1024;
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

/** Le service est-il en état de fonctionner ? Un booléen, jamais une clé. */
export const onRequestGet: PagesFunction<NewsletterEnv> = async ({ request, env }) => json({ configured: configured(env) && writesAllowed(env, request) }, 200);

export const onRequestPost: PagesFunction<NewsletterEnv> = async ({ request, env }) => {
  // Sans JavaScript, le formulaire poste directement : la réponse est alors une page.
  const plain = !(request.headers.get("Content-Type") ?? "").includes("application/json");
  let lang: "fr" | "en" = "fr";
  const answer = (body: Record<string, unknown>, status: number) => (plain ? newsletterPage(lang, status, ...PAGE[lang][body.ok ? "sent" : "refused"]) : json(body, status));

  let payload: { email?: unknown; company?: unknown; lang?: unknown };
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return answer({ ok: false, reason: "too_large" }, 413);
    payload = plain ? Object.fromEntries(new URLSearchParams(text)) : JSON.parse(text);
    if (typeof payload !== "object" || payload === null) throw new Error("invalid");
  } catch {
    return answer({ ok: false, reason: "invalid" }, 400);
  }
  lang = payload.lang === "en" ? "en" : "fr";

  // Leurre rempli par un robot : même réponse qu'un succès.
  if (typeof payload.company === "string" && payload.company.trim() !== "") return answer({ ok: true }, 200);

  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) return answer({ ok: false, reason: "invalid" }, 400);
  if (!configured(env) || !writesAllowed(env, request)) return answer({ ok: false, reason: "unconfigured" }, 503);

  const rate = await checkRateLimit(env.PHOTOS, request, "newsletter", 5, 60 * 60);
  if (!rate.allowed) return answer({ ok: false, reason: "rate_limited" }, 429);
  // Trois liens par adresse et par heure : personne ne peut inonder la boîte d'un tiers.
  const emailKey = `ratelimit:newsletter-email:${(await sha256(email)).slice(0, 24)}`;
  const sent = Number((await env.PHOTOS.get(emailKey)) ?? "0");
  if (sent >= 3) return answer({ ok: true }, 200);
  await env.PHOTOS.put(emailKey, String(sent + 1), { expirationTtl: 60 * 60 });

  const url = new URL(request.url);
  const result = await requestSubscription(env, url.origin, email, lang);
  if (!result.ok) return answer({ ok: false, reason: "provider" }, 502);
  return answer(LOCAL_HOSTS.has(url.hostname) ? { ok: true, devLink: result.link } : { ok: true }, 200);
};
