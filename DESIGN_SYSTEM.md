# DESIGN_SYSTEM — WEBLACK

Direction validée par Deo-Gratias Kpodo le 1er janvier 2027 : typographie Apple, fond clair chaud, pilule noire, or mat réservé aux détails. Elle remplace la direction du 26 décembre 2026 (noir, or, Fraunces, tissages, Core 3D). Les valeurs font foi dans `src/styles/tokens.css`.

## Couleurs

Seul `tokens.css` écrit une couleur en clair. Le clair est l'affichage par défaut ; le sombre est choisi par le visiteur et mémorisé (`localStorage`, `weblack-palette`, posé sur `html[data-palette="sombre"]` avant le premier affichage).

| Jeton | Rôle | Clair | Sombre |
|---|---|---|---|
| `--fond` | Page | `#faf8f5` | `#161614` |
| `--voisin` | Section alternée | `#f3f0ea` | `#1d1c1a` |
| `--bandeau` | Appel de fin de page, barre légale | `#ebe7e0` | `#262522` |
| `--lecture` | Lecture longue | `#fefdfb` | `#1a1917` |
| `--carte` | Carte, champ, menu | `#ffffff` | `#252421` |
| `--encre` · `--gris` | Texte, texte secondaire | `#1d1c1a` · `#5c5953` | `#f6f4f0` · `#b8b4ab` |
| `--or` | Surtitre, focus, lien actif | `#6f5936` | `#c9ad82` |
| `--bouton-fond` · `--bouton-texte` | Action principale | `#1d1c1a` · `#faf8f5` | `#f6f4f0` · `#1d1c1a` |
| `--filet` · `--contour` | Filet, contour de champ | `#dcd7ce` · `#86817a` | `#3a3834` · `#807b71` |
| `--erreur` · `--succes` · `--direct` | États ; pastille « en direct » | `#a3271f` · `#2c6142` · `#d3202f` | `#fca5a5` · `#93cfa9` · `#f0525e` |

- L'or n'est jamais un aplat, un dégradé ni un effet métallique.
- Retirés comme orphelins : brun-olive, Dark Earth, vert-de-gris, filet d'or, armures de tissage.
- `.nuit` garde une zone sombre dans l'affichage clair (images plein écran, administration).
- `malya.css` garde sa palette : l'assistant est absent du site public.

**Contrastes.** `scripts/lib/design-tokens.test.mjs` les calcule depuis le fichier : texte, gris, or, erreur et succès à 4,5:1 au moins sur les cinq surfaces, contour de champ à 3:1, dans les deux affichages. Relevés dans le navigateur, FR et EN, 1440 et 390 px : 96 mesures d'états (repos, survol, actif, focus, désactivé, erreur, succès), minimum 4,87:1.

## Typographie

Une famille, celle du système : `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Arial, sans-serif`. Aucun fichier de police n'est téléchargé. San Francisco s'affiche sur les appareils Apple ; ailleurs, la police du système prend le relais.

| Classe | Usage | Bureau |
|---|---|---|
| `t-monument` | Promesse de l'accueil | jusqu'à 116 px |
| `t-titre-1` | Ouverture de page | 56 à 84 px |
| `t-titre-2` | Section | 36 à 56 px |
| `t-titre-3`, `-4`, `-5` | Sous-titre, carte, repère | 32, 22, 18 px |
| `t-appel` | Introduction | 20 à 23 px |
| `t-texte` | Lecture | 17 px |
| `t-surtitre`, `t-cartel` | Surtitre, secondaire | 16 px |
| `t-legende` | Métadonnée | 13 px |

Sous 352 px de large (ou à 400 % de zoom), les trois plus grands titres se réduisent pour rester dans la marge.

Titres en demi-gras, interlettrage serré. Pas de sérif, d'italique doré, de titre en contour ni de capitales espacées. Un chiffre n'apparaît que dans une suite d'étapes ordonnées.

## Formes et espaces

- Rayons : image 18 à 30 px, carte 22 px, champ 12 px, bouton en pilule. Ombres légères en clair, aucune en sombre.
- Section : `surface` (`fond`, `voisin`, `bandeau`, `lecture`) et `densite`. Un message principal par écran, une seule action principale.

## Composants

| Composant | Règle |
|---|---|
| `Button` | `plein` : pilule ; `contour` : lien simple avec chevron |
| `TextLink` | Souligné en permanence |
| `PageHead` | Fil d'Ariane, un seul H1, action, puis image ou contenu |
| `.cartes`, `.carte`, `.lien-carte` | Toute la carte est cliquable, un seul lien pour les lecteurs d'écran, retour au survol et au focus |
| `StepLine` | Suite d'étapes |
| `OfferCards`, `ServiceCards`, `ProgrammeCard`, `References`, `ProofMatrix` | Textes dans `src/lib`, jamais dans le composant |
| `DocumentPhoto` | Photographie dominée par une affiche : vignette cadrée sur la personne |

## Images et mouvement

- Photographies réelles des missions. Priorité aux visages, aux gestes, aux ateliers et aux œuvres. Étalonnage `--etalonnage` à l'affichage, originaux intacts.
- Légendes dans `src/lib/photo-captions.ts` : sujet, lieu, et année seulement si elle est établie.
- Mouvement bref, en CSS, supprimé avec `prefers-reduced-motion`. Ni vidéo automatique, ni son, ni écran d'entrée.

## Documents PDF

`npm run documents` produit les six fichiers de `public/downloads/` à partir de `src/lib`. Un test échoue si un texte change sans que les PDF soient refaits.

## Retiré le 1er janvier 2027

Les pages internes `/apercu/` et le prototype 3D « Core » n'étaient pas publics et reposaient sur l'ancienne charte. Ils restent dans l'historique Git (commit `5ea6ef9`).

## En attente

Contrôle sur un iPhone et un Mac réels : San Francisco n'a pas pu être affichée sur le poste de développement (Windows).
