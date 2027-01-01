# DESIGN_SYSTEM — WEBLACK

**Mise à jour du 1er janvier 2027 : noir chaud, crème et or mat.** L'accent or mat désaturé, arrêté par Deo-Gratias Kpodo le 1er janvier 2027, remplace le vert-de-gris. Le sas d'entrée a été retiré le même jour.

Direction validée le 26 décembre 2026 : **une forme, trois ouvertures** (depuis le même jour : le W du logo, à la demande du fondateur, à la place du bloc). Ce document dit comment l'appliquer. Les valeurs font foi dans le code : `src/styles/system.css`.

## Voir le système

Page interne `/apercu/systeme/`. Elle existe en développement (`npm run dev`), sur les préversions de branche, ou dans un build lancé avec `DESIGN_PREVIEW=true`. Elle est **absente de la production** (`scripts/lib/design-preview.mjs`, testé).

## Surfaces et rôles

Une section choisit une surface ; la surface fixe cinq rôles. Un composant emploie les rôles, jamais une couleur.

Deux palettes : **sombre** (par défaut) et **claire** (les deux fonds courants s'inversent), choisie par le visiteur avec le bouton de l'en-tête et mémorisée (`localStorage`, `weblack-palette`). La palette active est posée sur `html[data-palette="claire"]` avant le premier affichage (`BaseLayout.astro`), le bouton est géré par `src/scripts/palette.ts`.

| Surface | Usage | Palette sombre | Palette claire |
|---|---|---|---|
| `fond` | Fond courant, ouverture de page | `#1c1c1a` | `#f6f4f0` |
| `voisin` | Section voisine d'un fond | `#242220` | `#e9e6df` |
| `bandeau` | Bandeaux, barre légale | `#2d2823` | `#2d2823` |
| `lecture` | Méthode, lecture, offres (toujours claire) | `#f6f4f0` | `#ffffff` |
| `nuit` | Menu, images plein écran (toujours sombre) | `#1c1c1a` | `#1c1c1a` |

Rôles : `--surface`, `--text`, `--text-soft`, `--accent`, `--rule`. Un test calcule les contrastes depuis le fichier et échoue sous 4,5:1.

- Texte secondaire : couleur pleine, pas de transparence.
- Accent : or mat `#c2a477` sur fond sombre, bronze `#6d5633` sur fond clair (survols `#d6c09b` et `#4f3e24`). Pour l'action principale, les surtitres, filets, flèches, soulignements, l'état actif et le focus ; jamais une grande surface, jamais de dégradé ni d'effet métallique.
- Origine : teinte de 36 à 37°, relevée sur le logo doré (`weblack-lockup-gold-900.png`, médiane `#a47c3c`) et sur l'or des tenues de Bamako (`nta-defile-satin.jpg`, `#b7995d`), saturation ramenée à 38 %. Le bronze garde cette teinte, plus sombre.
- `bandeau` : l'ancien brun-olive `#3a322a` est retiré. `#2d2823` est le noir chaud réchauffé d'environ un dixième d'or, avec un filet en tête.
- Gris secondaire sur fond sombre éclairci : `#d6d2ca` (avant : `#c8c5be`).
- Aucune couleur de succès : l'accusé de réception emploie l'encre et un cadre d'accent. Seules couleurs sémantiques : erreur (`--color-erreur`) et pastille « en direct » (`--direct`).
- Hors système : `malya.css` garde sa palette (assistant absent du site public), `/apercu/` aussi.

| Contraste mesuré | Rapport |
|---|---|
| Or sur fond, voisin, bandeau | 7,21 · 6,70 · 6,16 |
| Noir sur bouton or, repos et survol | 7,21 · 9,65 |
| Bronze sur blanc, crème, voisin clair | 6,93 · 6,31 · 5,56 |
| Crème sur bouton bronze, repos et survol | 6,31 · 9,34 |
| Gris secondaire sur fond, bandeau | 11,32 · 9,68 |
| Message d'erreur, affichage sombre et clair | 6,67 · 7,32 |

Relevés dans le navigateur le 1er janvier 2027, FR et EN, 1440 et 390 px : 112 mesures d'états (repos, survol, actif, focus, désactivé, erreur, succès), aucune sous le seuil.
- Hors système (utilitaires), les `--color-*` de `base.css` sont des rôles : `ink` = fond, `paper` = texte, `accent` = accent, `action` = aplat des boutons. `.nuit` garde une zone sombre dans la palette claire, `.panneau-clair` une zone claire dans la palette sombre. Ne jamais écrire une couleur en dur dans un composant.
- Dark Earth `#2a211b` : réservé aux matières 3D, absent de l'interface.

## Typographie

Fraunces (graisse 400) pour ce qui se regarde, Manrope pour ce qui se lit.

| Classe | Usage |
|---|---|
| `t-monument` | Une phrase par écran |
| `t-division` | Nom d'une division |
| `t-titre-1`, `-2`, `-3` | Sections et projets ; sections secondaires ; offres et articles |
| `t-appel` | Phrase d'introduction, 19 px |
| `t-texte` | Lecture, 17 px, 38 rem au plus |

Pas de capitales espacées au-dessus des titres, pas de mot isolé en or ou en italique, pas de flèche ajoutée aux liens.

Corps secondaire : 16 px au moins (`--text-sm`). Légendes : 13 px au moins (`--text-xs`).

## En-tête

Charbon, ou blanc chaud quand la barre passe sur une surface claire. Sept rubriques, dont Expertises qui ouvre ses quatre pages (survol, clic, toucher, clavier), puis recherche, téléphone, langue, affichage et une seule action, « Discuter d’un programme ». Menu replié sous 1280 px. Inventaire complet : `docs/NAVIGATION.md`.

## Espaces

`densite="vide"` pour une phrase, `"lecture"` pour un contenu, `"plein"` pour une image bord à bord. Deux sections voisines n'ont jamais la même composition.

## Composants (`src/components/system/`)

| Composant | Rôle | Règle |
|---|---|---|
| `Button` | Action principale | Une par écran ; le libellé dit ce qui se passe |
| `TextLink` | Lien d'accompagnement | Souligné en permanence |
| `Cartel` | Références d'un projet | Une valeur absente ne s'affiche pas |
| `Section` | Surface et densité | |
| `MediaFrame` | Photo, légende, crédit | Texte alternatif obligatoire |
| `ProjectRoom` | Un projet, un écran | |
| `DivisionHero` | Ouverture d'une division | Un cadrage par format, texte du côté libre |
| `PageHead` | Ouverture d'une page | Fil d'Ariane, un seul H1 ; à droite, une photographie, des repères ou un contenu propre (`slot="cote"`) |
| `Markers` | Repères d'ouverture sans image | Deux à quatre faits établis, composés en grand |
| `DocumentPhoto` (`media/`) | Photographie dominée par une affiche | Vignette recadrée sur la personne, année et lieu |
| `Breadcrumb` | Pages profondes | |
| `MomentRow` | Ligne d'« En ce moment » | Étiquette « Organisé » ou « Repéré par WEBLACK » |
| `PerspectiveLine` | Philosophie WEBLACK Perspective, en cinq idées | Page À propos |
| `StepLine` | Déroulé d'un programme ou d'une évaluation | Ligne horizontale, verticale sur mobile |
| `ServiceCards`, `ProgrammeCard`, `PartnershipModel`, `References` (`sections/`) | Blocs réutilisés entre pages | Textes dans `src/lib/services.ts` et `programme.ts` |

## Cartes Expertises

Numéro, filet d'or et armure de tissage : toile, sergé, satin, chevron, dans l'ordre des expertises. Ce sont des schémas de tissage, pas des motifs décoratifs : 112 × 32 px, 40 % d'opacité, jamais agrandis.

## Images et mouvement

- Étalonnage commun `--etalonnage` (moins saturé, un peu plus chaud), appliqué à l'affichage ; les originaux restent intacts et les logos en sont exclus.
- Légendes centralisées dans `src/lib/photo-captions.ts` : sujet, lieu, et année seulement si elle est établie.
- Aucune image dupliquée en fond flouté.
- Photographies réelles des missions, avec légende (événement, ville). Pas de banque d'images illustrant l'Afrique, pas de motif décoratif, pas de logo tiers mis en avant.
- Icônes : trait simple, seulement pour une commande (recherche, menu, réseaux). Jamais pour illustrer une idée.
- Mouvement en CSS, bref, désactivé avec `prefers-reduced-motion`. Aucune vidéo automatique.

Le composant `Eyebrow` prévu dans l'architecture n'est pas créé : la direction rend ces petits labels exceptionnels, un composant les aurait rendus automatiques.

## Le Core en 3D (prototype)

Page interne `/apercu/core/`, absente de la production. Paliers : `?rendu=gris`, `?rendu=lumiere`, puis les matières par défaut ; `?mesures` affiche la fluidité.

| Fichier | Rôle |
|---|---|
| `components/core/WeblackCore.astro` | Page complète sans la scène : titres, liens, image par chapitre |
| `scripts/core/gate.ts` | Scène complète, légère ou image fixe |
| `scripts/core/director.ts` | Partition des chapitres et cadrages |
| `scripts/core/quality.ts` | Définition adaptée au temps de trame |
| `scripts/core/trace.ts` | Contour du W, relevé au pixel sur le logo ; un test vérifie le recouvrement. Ne pas retoucher |
| `scripts/core/geometry.ts`, `materials.ts`, `scene.ts` | Volumes, matières (or satiné, laque noire), lumière et rendu |
| `scripts/core/mount.ts` | Défilement, curseur, pause, libération |

- En mouvement, l'image est rendue une fois, éventuellement réduite. À l'arrêt, elle s'affine en 28 passes (16 sur mobile), puis la carte graphique se repose.
- Les images fixes (`src/assets/core/core-*.jpg`) sortent de la vraie scène. Après tout changement de forme, matière, lumière ou cadrage : `node scripts/core-stills.mjs`.
- Le W reste reconnaissable dans toutes les poses : Talent s'approche, Créatif ouvre l'oblique en cinq lames, Consulting laisse voir des joints alignés.
- Les reflets sont précalculés dans `src/assets/core/env.webp`. Si le studio change : `node scripts/bake-core-env.mjs`. Leur format suit Three.js 0.188 : revérifier le rendu à chaque mise à jour de cette bibliothèque.
- L'installation est découpée en tranches (`souffle()`) et les programmes graphiques se compilent avant la première image.
- Aucune rotation automatique : rien ne bouge sans un geste, donc pas de bouton pause à prévoir.
- Mobile : la scène joue l'assemblage et la séparation ; les trois divisions sont des images.
- Une animation liée au défilement ne s'écrit jamais avec le raccourci `animation` et `animation-timeline` dans la même règle : le compresseur les fusionne et Chrome rejette le résultat.

Mesures du 26 décembre 2026, sur un ordinateur à puce Intel UHD 630 :

| Mesure | Relevé | Cible |
|---|---|---|
| Fluidité, 1440 et 1920 px, mobile émulé | 60 images/s en médiane | 60 / 30 |
| JavaScript de la scène, gzip | 144 Ko | 220 Ko |
| LCP mobile, page isolée | 2,2 s (5 passages) | 2,5 s |
| LCP mobile, accueil | 2,34 s (médiane de 5 ; ancien accueil : 4,2 s) | 2,5 s |
| TBT mobile, accueil | **352 ms** (médiane de 5, de 322 à 749), surtout l'ouverture du contexte WebGL | 200 ms |
| Images, ordinateur / mobile | 236 / 224 Ko | 400 / 200 Ko |
| Appels de dessin, au plus | 61 / 18 | 40 / 20 |

## Accueil, menu, pied de page (étape 6)

- `HomePage.astro` sert les deux langues. Chaque section choisit sa surface (`data-surface`) ; les deux palettes en découlent.
- La scène vit dans `.piste`, haute comme les chapitres : elle ne doit jamais recouvrir la suite de la page.
- L'encart WEBLACK TALENTS reste sur l'accueil : `scripts/lib/publicPages.mjs` l'exige (vérification Google).
- `ROOM_PHOTOS` associe une photo à une fiche projet ; si l'année de la photo diffère de celle de la fiche, la légende le dit.
- Menu : l'image d'une division n'est téléchargée qu'au survol ou au focus.
- Première visite : `consent-pending` sur `<html>` réserve la place du bandeau sous l'accroche.

## Site actuel

- `.on-light-panel` redéfinissait la palette à l'intérieur d'un panneau et a produit le bouton illisible. Il est remplacé par `.surface-inverse`, qui ne change que les rôles `--text` et `--accent`.
- `scripts/lib/prune-css.mjs` retire de chaque page le CSS qui ne peut pas s'y appliquer. Une classe présente dans la page **ou dans n'importe quel script** est conservée. Une classe ne doit donc jamais être construite par morceaux (`"text-" + x`), ce que Tailwind interdit déjà.

## En attente

- **Safari réel** : typographie à contrôler sur un iPhone et un Mac.
