/**
 * Graphies de référence, appliquées à tout ce qui est lu dans Sanity
 * (src/lib/content.ts). Les adresses, identifiants et images ne changent pas :
 * les remplacements ne visent que du texte rédigé.
 */
import type { Lang } from "../i18n/utils";

const CORRECTIONS: [RegExp, string][] = [
  [/\bZE D[EÉ]FIL[EÉ](?!\p{L})/gu, "ZÉ DÉFILÉ"],
  [/\bafro descendant/g, "afro-descendant"],
  [/\bAfro descendant/g, "Afro-descendant"],
  [/\bmode africaine et de ses diasporas/g, "mode africaine et à ses diasporas"],
  [/\bproduction mode\b/g, "production de défilés"],
  [/\b[Ll]es standards internationaux/g, "les exigences des grandes scènes"],
];

export function corrigerTexte(texte: string): string {
  if (/^(https?:|\/|image-|file-)/.test(texte)) return texte;
  return CORRECTIONS.reduce((resultat, [motif, juste]) => resultat.replace(motif, juste), texte);
}

export function corriger<T>(valeur: T): T {
  if (typeof valeur === "string") return corrigerTexte(valeur) as T;
  if (Array.isArray(valeur)) return valeur.map(corriger) as T;
  if (valeur && typeof valeur === "object" && Object.getPrototypeOf(valeur) === Object.prototype) {
    return Object.fromEntries(Object.entries(valeur).map(([cle, item]) => [cle, corriger(item)])) as T;
  }
  return valeur;
}

/** Villes et pays : la source les écrit dans une seule langue, la page dans la sienne. */
const LIEUX: [fr: string, en: string][] = [
  ["Francfort", "Frankfurt"], ["Genève", "Geneva"], ["Londres", "London"], ["Le Caire", "Cairo"], ["Venise", "Venice"],
  ["Copenhague", "Copenhagen"], ["Bruxelles", "Brussels"], ["Lisbonne", "Lisbon"], ["Barcelone", "Barcelona"], ["Göteborg", "Gothenburg"],
  ["Le Cap", "Cape Town"], ["Marrakech", "Marrakesh"],
];

export function lieu(nom: string, lang: Lang): string {
  const propre = nom === nom.toUpperCase() && nom.length > 4 ? nom.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (lettre) => lettre.toUpperCase()) : nom;
  const paire = LIEUX.find(([fr, en]) => fr === propre || en === propre);
  return paire ? paire[lang === "fr" ? 0 : 1] : propre;
}
