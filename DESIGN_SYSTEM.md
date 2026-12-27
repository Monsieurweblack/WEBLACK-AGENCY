# DESIGN_SYSTEM — WEBLACK 2027

Direction validée le 26 décembre 2026 : **une forme, trois ouvertures** (depuis le même jour : le W du logo, à la demande du fondateur, à la place du bloc). Ce document dit comment l'appliquer. Les valeurs font foi dans le code : `src/styles/system.css`.

## Voir le système

Page interne `/apercu/systeme/`. Elle existe en développement (`npm run dev`), sur les préversions de branche, ou dans un build lancé avec `DESIGN_PREVIEW=true`. Elle est **absente de la production** (`scripts/lib/design-preview.mjs`, testé).

## Surfaces et rôles

Une section choisit une surface ; la surface fixe cinq rôles. Un composant emploie les rôles, jamais une couleur.

| Surface | Usage | Texte doux | Accent |
|---|---|---|---|
| `galerie` `#fafaf8` | Fond courant, ouverture de page | gris sombre | bleu |
| `brume` `#eceff2` | Section voisine d'une galerie | gris sombre | bleu |
| `nuit` `#0b111c` (Polar Night) | En-tête, menu, bandeaux, barre légale | gris clair | or |
| `blanc` `#ffffff` | Méthode, lecture, offres | gris sombre | bleu |

Rôles : `--surface`, `--text`, `--text-soft`, `--accent`, `--rule`. Un test calcule les contrastes depuis le fichier et échoue sous 4,5:1.

- Texte secondaire : couleur pleine, pas de transparence.
- Or du logo `#f0a800` : aplat des actions (texte bleu nuit), et accent sur `nuit`. Jamais en texte sur fond clair (illisible) : l'accent y est le bleu `#2b4c70`.
- Hors système (utilitaires), les `--color-*` de `base.css` sont des rôles : `ink` = fond, `paper` = texte, `gold` = accent, `action` = aplat or. La classe `.nuit` les bascule en version sombre (cartes photo, visionneuse, recherche, administration).
- Dark Earth `#2a211b` : réservé aux matières 3D, absent de l'interface.

## Typographie

Fraunces (graisse 300) pour ce qui se regarde, Manrope pour ce qui se lit.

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

Toujours `nuit`, quelle que soit la page : le monogramme doré y garde son contraste.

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
| `PageHead` | Ouverture d'une page | Fil d'Ariane, un seul H1 |
| `Breadcrumb` | Pages profondes | |
| `MomentRow` | Ligne d'« En ce moment » | Étiquette « Organisé » ou « Repéré par WEBLACK » |
| `PerspectiveLine` | Méthode en cinq étapes | Seule méthode affichée |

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

- `HomePage.astro` sert les deux langues. Un seul thème, clair : chaque section choisit sa surface (`data-surface`), la nuit est réservée à l'en-tête et aux temps forts.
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
