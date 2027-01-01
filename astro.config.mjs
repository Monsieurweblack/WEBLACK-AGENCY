// @ts-check
import fs from 'node:fs';
import { journalSlug } from './src/lib/text-fixes.ts';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { designPreview } from './scripts/lib/design-preview.mjs';
import { pruneInlineCss } from './scripts/lib/prune-css.mjs';
import { typographieFinale } from './scripts/lib/typographie.mjs';

// https://astro.build/config
const NOINDEX_PATHS = ['/404/', '/en/404/', '/admin/', '/admin/candidatures/', '/admin/demandes/', '/espace/', '/en/espace/', '/malya/', '/en/malya/', '/apercu/systeme/', '/apercu/core/'];

// astro.config.mjs runs outside Vite, so `import.meta.env` (populated by
// Vite for the rest of the app) isn't available here — same constraint
// editorial-engine/config/env.ts and scripts/content-integrity.mjs already
// work around by reading .env directly; mirrored rather than reinvented.
function loadEnv() {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const envPath = path.join(__dirname, '.env');
  const env = { ...process.env };
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const i = line.indexOf('=');
      if (i > 0 && !line.trim().startsWith('#')) {
        const key = line.slice(0, i).trim();
        if (!(key in env)) env[key] = line.slice(i + 1).trim();
      }
    }
  }
  return env;
}

// Un vrai `_updatedAt` par document de contenu, indexé par son chemin sur
// le site — pour que le sitemap porte un <lastmod> honnête plutôt que de
// l'omettre ou de l'inventer.
//
// Seul le Journal était couvert. Les autres types n'avaient donc aucune
// date : pour un moteur, une étude de cas corrigée hier et une page
// inchangée depuis deux ans se présentaient exactement pareil, et rien ne
// l'incitait à repasser. Les quatre types que le site publie en pages de
// détail sont désormais lus en une seule requête — ils vivent dans le même
// dataset, les interroger séparément multipliait les allers-retours sans
// rien apporter.
//
// Les segments d'URL sont ceux des routes réelles (src/i18n/routes.ts), par
// langue. Jamais fabriqué : une page sans correspondance n'a pas de lastmod.
/** @type {Record<string, { fr: string, en: string }>} */
const SITEMAP_ROUTES = {
  journal: { fr: '/journal/', en: '/en/journal/' },
  work: { fr: '/projets/', en: '/en/projects/' },
  talent: { fr: '/talents/', en: '/en/talents/' },
  event: { fr: '/opportunites/rendez-vous/', en: '/en/opportunities/events/' },
  opportunity: { fr: '/opportunites/', en: '/en/opportunities/' },
  live: { fr: '/opportunites/replays/', en: '/en/opportunities/replays/' },
};
/** Pages de rubrique datées par leur contenu le plus récent. */
const SITEMAP_INDEXES = new Set(['journal', 'work']);

async function loadContentLastmodByPath() {
  const env = loadEnv();
  if (!env.SANITY_PROJECT_ID || !env.SANITY_DATASET) return new Map();
  try {
    const { createClient } = await import('@sanity/client');
    const client = createClient({
      projectId: env.SANITY_PROJECT_ID,
      dataset: env.SANITY_DATASET,
      apiVersion: '2025-01-01',
      useCdn: false,
      perspective: 'published',
    });
    const types = Object.keys(SITEMAP_ROUTES);
    const docs = await client.fetch(
      `*[_type in $types && defined(slug.current)]{ _type, lang, "slug": slug.current, _updatedAt }`,
      { types },
    );
    const map = new Map();
    for (const doc of docs) {
      const routes = SITEMAP_ROUTES[doc._type];
      if (!routes) continue;
      // Sans champ `lang`, un même document sert les deux langues.
      for (const lang of /** @type {const} */ (['fr', 'en'])) {
        if (doc.lang && doc.lang !== lang) continue;
        map.set(`${routes[lang]}${doc._type === 'journal' ? journalSlug(doc.slug, lang) : doc.slug}/`, doc._updatedAt);
        const latest = map.get(routes[lang]);
        if (SITEMAP_INDEXES.has(doc._type) && (!latest || latest < doc._updatedAt)) map.set(routes[lang], doc._updatedAt);
      }
    }
    return map;
  } catch {
    // La génération du sitemap ne doit jamais faire échouer le build pour
    // une recherche de lastmod — au pire, ces entrées n'en ont pas.
    return new Map();
  }
}

const contentLastmodByPath = await loadContentLastmodByPath();

/** Une page construite avec `noindex` (replay non daté, par exemple) ne figure pas au sitemap : la page fait foi. */
/** @param {string} page */
function isNoindexPage(page) {
  const file = path.join(fileURLToPath(new URL('./dist/', import.meta.url)), decodeURIComponent(new URL(page).pathname), 'index.html');
  return fs.existsSync(file) && /<meta name="robots" content="[^"]*noindex/.test(fs.readFileSync(file, 'utf8'));
}

export default defineConfig({
  site: 'https://weblack.fr',
  // Le CSS global (Tailwind compilé, ~70Ko) était lié en <link
  // rel="stylesheet"> externe, injecté par Astro à un point fixe de <head>
  // (juste après le JSON-LD du Seo) que réordonner les composants du layout
  // ne déplace pas — vérifié en essayant. Sur une connexion mobile lente,
  // le navigateur peint une première fois avec les seuls styles UA par
  // défaut (aucune media query mobile appliquée) avant que cette feuille
  // externe n'arrive et ne corrige la mise en page : c'est le flash
  // desktop→mobile signalé en production.
  //
  // 'always' inline ce CSS directement dans le HTML de chaque page : plus
  // aucune requête réseau séparée à attendre avant qu'il s'applique, donc
  // plus de fenêtre possible pour ce flash — mesuré : FCP passe de ~4.0s à
  // ~1.4s sous Slow 4G + CPU×4. Coût mesuré en contrepartie sous ces mêmes
  // conditions extrêmes : LCP +1.3s (le HTML transporte ~70Ko de plus avant
  // d'atteindre l'image du Hero) et le CSS n'est plus mis en cache une
  // seule fois entre pages (il l'était via /_astro/*, immutable un an).
  // Accepté : le bug signalé porte sur la mise en page au premier rendu,
  // pas sur la vitesse d'apparition de l'image ; et ce coût est mesuré sans
  // la compression Brotli que Cloudflare applique réellement en
  // production, donc surestimé ici.
  build: {
    inlineStylesheets: 'always',
  },
  // Variantes d'images générées UNIQUEMENT à la compilation (sharp, outil
  // d'images officiel d'Astro) — aucune transformation à l'exécution.
  // Réglages choisis par mesure contre le banding sur fond #0A0A0A
  // (comparatifs PR 0) : chroma 4:4:4 partout, qualité fixée à l'appel
  // (AVIF 90, WebP 95 — voir src/components/media/RemoteImage.astro).
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
      config: {
        avif: { chromaSubsampling: '4:4:4' },
        webp: { smartSubsample: true },
        jpeg: { mozjpeg: true, chromaSubsampling: '4:4:4' },
      },
    },
  },
  integrations: [
    sitemap({
      // Un sitemap liste des PAGES. Le flux RSS, la carte /llms.txt et les
      // fichiers .ics d'un live sont des ressources machine : les y faire
      // figurer ferait signaler par la Search Console des « URL non
      // indexables » sur un site qui n'en a par ailleurs aucune.
      filter: (page) =>
        !NOINDEX_PATHS.some((path) => page.endsWith(path)) &&
        !isNoindexPage(page) &&
        !/\.(xml|txt|ics|json)$/.test(new URL(page).pathname),
      serialize(item) {
        const pathname = new URL(item.url).pathname;
        const lastmod = contentLastmodByPath.get(pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
    designPreview(),
    // Après toutes les autres : retire de chaque page le CSS qui ne peut pas s'y appliquer.
    pruneInlineCss(),
    typographieFinale(),
  ],
  i18n: {
    locales: ['fr', 'en'],
    defaultLocale: 'fr',
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      /*
       * Scripts de l'accueil servis en fichiers (mis en cache, non répétés
       * dans chaque HTML) plutôt qu'inlinés : le HTML de l'accueil doit tenir
       * en deux allers-retours TCP (≈ 43 Ko compressés). Au-delà, un
       * troisième aller-retour retardait le premier rendu sur réseau lent
       * (Lighthouse Slow 4G simulé, mesuré le 2026-11-05). Tout le reste :
       * comportement par défaut (undefined → seuil de 4 Ko).
       */
      assetsInlineLimit: (file) => (/(Header|HomePage)\.astro_astro_type_script/.test(file) ? false : undefined),
    },
  },
});
