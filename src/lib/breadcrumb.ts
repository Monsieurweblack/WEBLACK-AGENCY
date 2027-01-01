/** Fil d'Ariane : une seule source pour la page (Breadcrumb.astro) et le balisage (Seo.astro). */
import { useTranslations, localizedPath, type Lang, type UiKey } from "../i18n/utils";
import { keyFor } from "../i18n/routes";

const LABELS: Record<string, UiKey> = {
  "/expertises": "nav.services",
  "/programmes": "nav.programmes",
  "/offres": "nav.offers",
  "/dossier": "nav.dossier",
  "/impact": "nav.impact",
  "/talents": "nav.talent",
  "/projets": "nav.selectedwork",
  "/opportunites": "nav.opportunities",
  "/journal": "nav.journal",
  "/a-propos": "nav.about",
  "/contact": "nav.contact",
  "/candidater": "nav.join",
  "/mentions-legales": "footer.mentions",
  "/politique-de-confidentialite": "footer.privacy",
};

export interface Crumb {
  name: string;
  path: string;
}

/** Vide sur l'accueil. Un segment qui n'a pas de page à lui (« rendez-vous ») n'est pas un maillon. */
export function breadcrumb(lang: Lang, pathname: string, title?: string): Crumb[] {
  const t = useTranslations(lang);
  const home = localizedPath(lang, "/");
  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] === lang) segments.shift();
  if (!segments.length) return [];
  const crumbs: Crumb[] = [{ name: t("nav.home"), path: home }];
  // Le fondateur appartient à la rubrique À propos, même si son adresse est à la racine.
  if (segments[0] === "deo-gratias-kpodo") crumbs.push({ name: t("nav.about"), path: localizedPath(lang, "/a-propos/") });
  segments.forEach((_, index) => {
    const path = `${home}${segments.slice(0, index + 1).join("/")}/`;
    const label = LABELS[keyFor(lang, `/${segments.slice(0, index + 1).join("/")}`)];
    if (label) crumbs.push({ name: t(label), path });
    else if (index === segments.length - 1 && title) crumbs.push({ name: title, path });
  });
  return crumbs;
}
