/**
 * Lettre d'information : inscription confirmée par e-mail, désinscription en
 * un lien. L'adresse n'entre dans la liste Resend qu'après confirmation ;
 * d'ici là elle n'existe que dans KV, 48 heures au plus, sous l'empreinte
 * d'un jeton aléatoire. Aucun lien ne contient l'adresse.
 */
import { sendEmail } from "./email.ts";
import { sha256 } from "./member.ts";

export interface NewsletterEnv {
  /** Compte Resend, secret Cloudflare Pages, jamais dans le dépôt. */
  NEWSLETTER_API_KEY?: string;
  /** Liste qui reçoit la lettre. */
  NEWSLETTER_AUDIENCE_ID?: string;
  RESEND_FROM?: string;
  PHOTOS: KVNamespace;
  APP_ENV?: string;
}
export type NewsletterLang = "fr" | "en";

export const PENDING_TTL = 48 * 60 * 60;
const pendingKey = async (token: string) => `newsletter:pending:${await sha256(token)}`;
const offKey = async (token: string) => `newsletter:off:${await sha256(token)}`;
const TOKEN = /^[A-Za-z0-9_-]{43}$/;

export const configured = (env: NewsletterEnv): boolean => Boolean(env.NEWSLETTER_API_KEY && env.NEWSLETTER_AUDIENCE_ID && env.RESEND_FROM && env.PHOTOS);

function newToken(): string {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
const sender = (env: NewsletterEnv) => env.RESEND_FROM!.replace(/^[^<]*</, "WEBLACK <");

const MAIL = {
  fr: {
    confirm: "Confirmez votre inscription à la lettre WEBLACK",
    confirmText: (link: string) => `Bonjour,\n\nVous avez demandé à recevoir la lettre WEBLACK. Pour confirmer, ouvrez ce lien :\n${link}\n\nIl est valable 48 heures. Si cette demande ne vient pas de vous, ignorez ce message : votre adresse sera effacée.\n\nWEBLACK`,
    welcome: "Votre inscription à la lettre WEBLACK",
    welcomeText: (link: string) => `Bonjour,\n\nVotre inscription est confirmée.\n\nPour vous désinscrire, à tout moment :\n${link}\n\nWEBLACK`,
  },
  en: {
    confirm: "Confirm your subscription to the WEBLACK letter",
    confirmText: (link: string) => `Hello,\n\nYou asked to receive the WEBLACK letter. To confirm, open this link:\n${link}\n\nIt is valid for 48 hours. If you did not make this request, ignore this message: your address will be erased.\n\nWEBLACK`,
    welcome: "Your subscription to the WEBLACK letter",
    welcomeText: (link: string) => `Hello,\n\nYour subscription is confirmed.\n\nTo unsubscribe at any time:\n${link}\n\nWEBLACK`,
  },
};

/** Garde l'adresse en attente et envoie le lien. `link` ne sort qu'en développement local. */
export async function requestSubscription(env: NewsletterEnv, origin: string, email: string, lang: NewsletterLang): Promise<{ ok: boolean; link: string }> {
  const token = newToken();
  const key = await pendingKey(token);
  await env.PHOTOS.put(key, JSON.stringify({ email, lang }), { expirationTtl: PENDING_TTL });
  const link = `${origin}/api/newsletter/confirm?t=${token}`;
  const sent = await sendEmail({ apiKey: env.NEWSLETTER_API_KEY!, from: sender(env), to: email, subject: MAIL[lang].confirm, text: MAIL[lang].confirmText(link) });
  if (!sent.ok) await env.PHOTOS.delete(key);
  return { ok: sent.ok, link };
}

export async function pendingSubscription(env: NewsletterEnv, token: string): Promise<{ email: string; lang: NewsletterLang } | null> {
  if (!TOKEN.test(token)) return null;
  const raw = await env.PHOTOS.get(await pendingKey(token));
  return raw ? (JSON.parse(raw) as { email: string; lang: NewsletterLang }) : null;
}

const contacts = (env: NewsletterEnv, path = "") => `https://api.resend.com/audiences/${env.NEWSLETTER_AUDIENCE_ID}/contacts${path}`;
const headers = (env: NewsletterEnv) => ({ Authorization: `Bearer ${env.NEWSLETTER_API_KEY}`, "Content-Type": "application/json" });

/** Inscrit l'adresse confirmée, puis envoie le lien de désinscription. */
export async function confirmSubscription(env: NewsletterEnv, origin: string, token: string): Promise<"done" | "expired" | "provider"> {
  const pending = await pendingSubscription(env, token);
  if (!pending) return "expired";
  const { email, lang } = pending;
  let id = "";
  try {
    const created = await fetch(contacts(env), { method: "POST", headers: headers(env), body: JSON.stringify({ email, unsubscribed: false }), signal: AbortSignal.timeout(10_000) });
    if (created.ok) id = String(((await created.json().catch(() => ({}))) as { id?: unknown }).id ?? "");
    else if (created.status === 409 || created.status === 422) {
      // Déjà connue, peut-être désinscrite : la confirmation vaut nouvel accord.
      const updated = await fetch(contacts(env, `/${encodeURIComponent(email)}`), { method: "PATCH", headers: headers(env), body: JSON.stringify({ unsubscribed: false }), signal: AbortSignal.timeout(10_000) });
      if (!updated.ok) return "provider";
      id = String(((await updated.json().catch(() => ({}))) as { id?: unknown }).id ?? "");
    } else return "provider";
  } catch {
    return "provider";
  }
  await env.PHOTOS.delete(await pendingKey(token));
  // Le lien de désinscription ne garde que l'identifiant Resend, pas l'adresse.
  if (/^[\w-]{8,64}$/.test(id)) {
    const off = newToken();
    await env.PHOTOS.put(await offKey(off), JSON.stringify({ id, lang }));
    await sendEmail({ apiKey: env.NEWSLETTER_API_KEY!, from: sender(env), to: email, subject: MAIL[lang].welcome, text: MAIL[lang].welcomeText(`${origin}/api/newsletter/unsubscribe?t=${off}`) });
  }
  return "done";
}

export async function unsubscribeTarget(env: NewsletterEnv, token: string): Promise<{ id: string; lang: NewsletterLang } | null> {
  if (!TOKEN.test(token)) return null;
  const raw = await env.PHOTOS.get(await offKey(token));
  return raw ? (JSON.parse(raw) as { id: string; lang: NewsletterLang }) : null;
}

/** Désinscription : l'adresse est retirée de la liste, pas seulement suspendue. */
export async function unsubscribe(env: NewsletterEnv, token: string): Promise<"done" | "expired" | "provider"> {
  const target = await unsubscribeTarget(env, token);
  if (!target) return "expired";
  try {
    const removed = await fetch(contacts(env, `/${target.id}`), { method: "DELETE", headers: headers(env), signal: AbortSignal.timeout(10_000) });
    if (!removed.ok && removed.status !== 404) return "provider";
  } catch {
    return "provider";
  }
  await env.PHOTOS.delete(await offKey(token));
  return "done";
}

/** Page autonome : ces adresses s'ouvrent depuis un e-mail, sans script. Un bouton évite qu'un antivirus confirme à la place de la personne. */
export function newsletterPage(lang: NewsletterLang, status: number, title: string, text: string, form?: { action: string; token: string; button: string }): Response {
  const home = lang === "fr" ? "/" : "/en/";
  return new Response(
    `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} — WEBLACK</title><style>:root{color-scheme:light}body{margin:0;min-height:100vh;display:grid;align-content:center;padding:24px;background:#faf8f4;color:#1d1b18;font:17px/1.6 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif}main{max-width:34rem;margin:0 auto}h1{font-size:clamp(2rem,6vw,3rem);line-height:1.08;letter-spacing:-.025em;font-weight:600}button{min-height:48px;padding:0 24px;border:0;border-radius:999px;background:#1d1b18;color:#faf8f4;font:inherit;font-weight:600;cursor:pointer}a{color:inherit}:focus-visible{outline:2px solid #1d1b18;outline-offset:3px}</style></head><body><main><p>WEBLACK</p><h1>${title}</h1><p>${text}</p>${form ? `<form method="post" action="${form.action}"><input type="hidden" name="t" value="${form.token}"><button>${form.button}</button></form>` : ""}<p><a href="${home}">weblack.fr</a></p></main></body></html>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      },
    },
  );
}

type Texts = Record<"confirm" | "off", readonly [string, string, string]> & Record<"confirmed" | "offDone" | "expired" | "provider" | "sent" | "refused", readonly [string, string]>;
export const PAGE: Record<NewsletterLang, Texts> = {
  fr: {
    confirm: ["Confirmer l’inscription", "Un dernier geste pour recevoir la lettre WEBLACK.", "Confirmer"],
    confirmed: ["Inscription confirmée", "Un e-mail contenant votre lien de désinscription vient de partir."],
    off: ["Se désinscrire", "Votre adresse sera retirée de la liste d’envoi.", "Me désinscrire"],
    offDone: ["Vous êtes désinscrit·e", "Votre adresse a été retirée de la liste d’envoi."],
    expired: ["Ce lien n’est plus valable", "Il a déjà servi ou a expiré. Vous pouvez refaire une demande depuis le bas de chaque page du site."],
    provider: ["L’opération n’a pas abouti", "Le service d’envoi ne répond pas. Réessayez dans quelques minutes avec le même lien."],
    sent: ["Vérifiez votre messagerie", "Un lien de confirmation vient de vous être envoyé. Il est valable 48 heures."],
    refused: ["La demande n’a pas abouti", "Vérifiez l’adresse saisie, puis réessayez dans quelques minutes."],
  },
  en: {
    confirm: ["Confirm your subscription", "One last step to receive the WEBLACK letter.", "Confirm"],
    confirmed: ["Subscription confirmed", "An email with your unsubscribe link is on its way."],
    off: ["Unsubscribe", "Your address will be removed from the mailing list.", "Unsubscribe"],
    offDone: ["You are unsubscribed", "Your address has been removed from the mailing list."],
    expired: ["This link is no longer valid", "It has been used or has expired. You can make a new request at the foot of any page of the site."],
    provider: ["The operation did not complete", "The sending service is not responding. Please try again in a few minutes with the same link."],
    sent: ["Check your inbox", "A confirmation link has just been sent to you. It is valid for 48 hours."],
    refused: ["The request did not go through", "Check the address, then try again in a few minutes."],
  },
};
