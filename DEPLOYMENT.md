# Déploiement — WEBLACK

Le site est un site **statique** généré par Astro (`npm run build` → dossier `dist/`). Aucun serveur Node n'est nécessaire en production : n'importe quel hébergement de fichiers statiques convient.

## Avant de publier — à compléter

Trois éléments sont encore des gabarits à finaliser dans le code source avant une mise en ligne publique :

1. **Mentions légales** (`src/pages/mentions-legales.astro` + `src/pages/en/mentions-legales.astro`) : raison sociale, SIRET, hébergeur — actuellement `[À compléter]`.
2. **Nom de domaine réel** : `astro.config.mjs` (`site: 'https://www.weblack.fr'`) et `public/robots.txt` — à ajuster si le domaine final diffère.
3. **Formulaire de contact** : fonctionne déjà via un lien `mailto:` vers `weblackconsulting@gmail.com` (aucune infrastructure requise) — à remplacer par un vrai backend si vous préférez un envoi silencieux depuis le site.

Une fois ces points ajustés, relancer `npm run build` avant de publier.

---

## Option A — Hostinger (hébergement mutualisé)

1. Dans `weblack-dist-hostinger.zip`, tout le contenu est déjà prêt à l'emploi (fichiers HTML/CSS/JS statiques).
2. Se connecter à **hPanel** → **Gestionnaire de fichiers**, ouvrir le dossier `public_html` (ou le sous-dossier du domaine concerné).
3. Supprimer les fichiers par défaut présents (ex. `default.php`), puis importer/déposer le **contenu** du zip (pas le zip lui-même : décompressez-le d'abord, ou utilisez l'option "Extraire" du gestionnaire de fichiers après upload).
4. Vérifier que `index.html` se trouve directement à la racine de `public_html`.
5. Activer le certificat SSL gratuit (Hostinger → SSL) si ce n'est pas automatique.

Alternative : upload via FTP (FileZilla) avec les identifiants fournis par Hostinger, en déposant le contenu du zip dans `public_html`.

## Option B — Cloudflare Pages (production officielle, déjà en place)

C'est la plateforme réellement utilisée pour `weblack.fr` / `www.weblack.fr`. Le projet Cloudflare Pages `weblack` est connecté nativement au dépôt GitHub `Monsieurweblack/WEBLACK-AGENCY` (intégration Git de Cloudflare, pas de GitHub Actions) :

```text
git push origin main
        ↓
Cloudflare Pages — intégration Git native (déclenchement automatique)
        ↓
npm run build → dist/
        ↓
weblack.pages.dev / weblack.fr / www.weblack.fr
```

- **Déclencheur** : tout push sur `main` (`production_branch: main`) — confirmé, aucune action manuelle requise.
- **Build command** : `npm run build`
- **Build output directory** : `dist`
- **Variables d'environnement configurées côté Cloudflare** : `SANITY_PROJECT_ID`, `SANITY_DATASET`
- **Preview deployments** : activés pour toutes les branches (utile pour prévisualiser une branche avant de merger sur `main`, sans affecter la production)

**Il n'existe volontairement aucun workflow GitHub Actions pour ce déploiement** — l'intégration Git native de Cloudflare joue déjà ce rôle. Ne pas en recréer un : cela produirait un second pipeline de production concurrent pour la même cible.

**Déploiement manuel (`wrangler`) — dépannage exceptionnel uniquement :**

```bash
npx wrangler pages deploy dist --project-name=weblack --branch=main
```

Cette commande n'est **pas nécessaire** pour un déploiement normal (le push suffit) — à réserver à un cas de récupération (ex. redéployer un ancien commit sans repasser par `git push`, ou déployer depuis une machine où le dépôt n'a pas accès à GitHub).

### Republier automatiquement après une modification dans Sanity Studio (actif)

Mis à jour le 2026-11-10 : la chaîne est **en service**. Les deploy hooks Cloudflare Pages existent bien, et sont lisibles par l'API (`GET …/pages/projects/weblack/deploy_hooks`) ; la note précédente qui les disait « absents de l'API » était inexacte.

```text
Sanity Studio → Publier → webhook Sanity « WEBLACK WEB » → deploy hook Cloudflare « sanity-publish » (main) → build + production
```

Preuve observée : publications du 2026-11-09 à 18:32 → deux déploiements de production de type `deploy_hook`, réussis. Détail, sources de vérité et retour arrière : `docs/sanity-content-architecture.md`.

Points ouverts :

- deux webhooks Sanity (« WEBLACK WEB » et « Cloudflare Production Deploy ») et deux deploy hooks `sanity-publish` coexistent ; un seul couple suffit. Supprimer le webhook inutilisé et son deploy hook depuis les tableaux de bord (action manuelle, droits administrateur) ;
- le filtre GROQ du webhook n'est pas lisible par les jetons disponibles : vérifier dans Sanity → API → Webhooks qu'il inclut `opportunity` (ou ne filtre pas par type), et qu'il exclut les brouillons : `!(_id in path("drafts.**"))`.

---

### Reconstruction quotidienne automatique (worker `weblack-daily-rebuild`)

Le site étant statique, tout ce qui dépend de la date (Agenda : à venir / en cours / archive ; éléments datés de l'accueil) n'est recalculé qu'à la construction. Sans publication ni commit, rien ne reconstruit le site : le 2026-11-23, après 13 jours sans construction, 3 événements terminés étaient encore affichés « en cours » ou « à venir ».

Depuis le 2026-11-23, un worker Cloudflare planifié reconstruit le site **chaque jour à 04:00 UTC** (05:00 à Paris en hiver, 06:00 en été) :

- code : `ops/daily-rebuild/` (`src/index.js`, `wrangler.toml`) — aucun gestionnaire de requêtes, aucune adresse publique (`workers_dev = false`) ;
- il appelle le deploy hook Cloudflare Pages dédié **`daily-rebuild`** (branche `main`), dont l'URL est le secret `DEPLOY_HOOK_URL` du worker — jamais dans Git ni dans un journal ;
- Cloudflare reconstruit le dernier commit de production avec le contenu Sanity publié du moment ; ce n'est **pas** un second pipeline de déploiement (aucun code n'est déployé par ce biais) ;
- redéployer le worker : `cd ops/daily-rebuild && npx wrangler deploy` ; journaux : Cloudflare → Workers → `weblack-daily-rebuild` → Logs ;
- coût : nul (plan gratuit Workers, 1 construction Pages par jour sur un quota de 500/mois).

Preuve de fonctionnement : déployé d'abord avec une planification de test toutes les 2 minutes, le worker a déclenché 63 constructions de production réussies (2026-11-23, 16:18 → 19:22 UTC), avant le retour à la planification quotidienne. Ces constructions ont reconstruit le même commit ; elles ont seulement consommé du quota de construction (129 constructions en novembre sur 500).

Pour arrêter la reconstruction quotidienne : `npx wrangler delete --name weblack-daily-rebuild`, puis supprimer le deploy hook `daily-rebuild` (Pages → `weblack` → Settings → Builds → Deploy hooks).

---

## Candidatures WEBLACK TALENTS — e-mails et dossiers PDF

**Ouverture de la campagne** : uniquement `applicationsOpen` du document Sanity `talentApplicationSettings`. `minorsAllowed` doit rester `false`. Si Sanity ne répond pas, le formulaire refuse l'envoi (« service momentanément indisponible ») — jamais ouvert par défaut.

**Migrations D1** (`migrations/`) : toujours additives, appliquées en production AVANT de pousser le code qui en dépend, avec un point de restauration relevé au préalable (`npx wrangler d1 time-travel info weblack-talent-applications`).

**Hub de talents (appliquée sur l'aperçu et en production le 29/12/2026)** : `migrations/0012_hub_intents.sql` (intentions de `/commencer/`, champs de mise en relation, consentements). Aperçu d'abord, puis production, par `npx wrangler d1 execute <base> --remote --file migrations/<fichier>.sql`. Ne pas utiliser `migrations apply` : le registre des migrations de ces bases est vide, la commande rejouerait tout depuis la première. Sans elle, les envois sont tout de même enregistrés, mais les nouvelles réponses arrivent dans le texte libre et l'administration ne distingue pas les intentions. Champs du Studio : `docs/hub-talents.md`.

**E-mails** (Resend, même compte que la newsletter) :
- Clé : secret Cloudflare `NEWSLETTER_API_KEY` (jamais dans le dépôt).
- Expéditeur : `RESEND_FROM` dans `wrangler.toml` — doit appartenir à un domaine **vérifié** dans Resend (weblack.fr).
- Notification équipe : champ `internalNotificationEmail` du document Sanity (ou secret `TALENT_APPLICATION_NOTIFY_EMAIL`, prioritaire s'il existe).
- Chaque dossier écrit, dans la même transaction, deux lignes `email_outbox` (confirmation candidat, notification équipe). Un échec du fournisseur ne fait jamais perdre la candidature : la ligne passe en « Échec » avec un code technique (ex. `http_403:validation_error`), visible dans `/admin/candidatures/`, avec un bouton « Relancer les e-mails en attente ». 5 tentatives maximum par e-mail ; clé d'idempotence Resend = identifiant de la ligne (pas de doublon chez le destinataire).
- « Accepté par le fournisseur » ne prouve pas la réception en boîte de réception : vérifier ponctuellement sur une adresse de test, et ajouter un enregistrement DMARC à weblack.fr (absent au 19/10/2026) pour la délivrabilité.

**Archivage Google Drive** : copie de chaque dossier dans le Drive de weblackconsulting@gmail.com, après l'enregistrement, avec suivi et relance dans l'administration. Mise en service et autorisations : [docs/google-drive.md](docs/google-drive.md).

**Dossiers PDF** (`public/downloads/`) : générés par `node --experimental-strip-types scripts/talent-pdf/generate.mjs` à partir des libellés de `src/i18n/ui.ts` — à relancer après toute modification de ces libellés (le test `scripts/lib/talentPdf.test.mjs` échoue tant que les PDF publiés ne correspondent pas). Les dossiers PDF arrivent par e-mail à l'adresse de contact, avec l'objet « Candidature PDF — … » / « PDF application — … » : aucun traitement automatique ni confirmation ; un filtre Gmail sur ces objets permet de les isoler (libellé « WEBLACK TALENTS / PDF »).

---

## Relancer le site en local

```bash
npm install
npm run dev      # développement, http://localhost:4321
npm run build    # build de production dans dist/
npm run preview  # prévisualiser le build de production
```

Node.js 22+ est requis (`engines.node` dans `package.json`).

Sauvegarde, retour en arrière, comptes, DNS et alertes : `docs/EXPLOITATION.md`.

## Contrôles avant mise en ligne

| Commande | Ce qu'elle vérifie |
|---|---|
| `npx astro check` | Types |
| `npm test` | Tests unitaires |
| `npm run build` | Construction et contrôle des pages publiques |
| `npm run check:budgets` | Poids des pages, lancé après chaque compilation |
| `npm run documents` | Refait les PDF à télécharger ; `npm test` signale un PDF en retard |
| `npm run audit:site` | Liens et ancres, titres, metas, canonicals, hreflang, sitemap, redirections, sur `dist/` |

**Domaine canonique** : `https://weblack.fr`. `www` est renvoyé en 301 par `functions/_middleware.ts`.

**Redirections** (`public/_redirects`) : règles fixes d'abord, règles à variable (`:slug`, `*`) ensuite. Cloudflare compte comme dynamique tout ce qui suit la première règle à variable et ignore le reste au-delà de 100 ; `audit:site` le contrôle.

**Données d'agence** : coordonnées et données en attente dans `src/lib/contact.ts` ; voir `DONNEES-A-FOURNIR.md`.

**Images** : variantes locales en AVIF 76 / WebP 82 (AVIF 62 jusqu'à 800 px), pour rester sous 300 Ko par image et sous 2,5 s d'affichage sur mobile.

## Contenu du projet

- `src/content/` — tous les textes éditoriaux (pôles, actualités, événements, talents, études de cas), au format Markdown avec front-matter.
- `src/pages/` — les routes du site (racine = français, `en/` = anglais).
- `src/i18n/ui.ts` — dictionnaire de traduction pour tous les libellés d'interface (nav, boutons, labels).
- `public/photos/` — photographies WEBLACK réelles utilisées sur le site.
- `src/assets/logo/` — déclinaisons du logo (favicon, header/footer).
