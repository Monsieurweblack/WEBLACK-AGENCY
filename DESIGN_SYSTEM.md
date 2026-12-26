# DESIGN_SYSTEM — WEBLACK 2027

Direction validée le 26 décembre 2026 : **un bloc, trois ouvertures**. Ce document dit comment l'appliquer. Les valeurs font foi dans le code : `src/styles/system.css`.

## Voir le système

Page interne `/apercu/systeme/`. Elle existe en développement (`npm run dev`), sur les préversions de branche, ou dans un build lancé avec `DESIGN_PREVIEW=true`. Elle est **absente de la production** (`scripts/lib/design-preview.mjs`, testé).

## Surfaces et rôles

Une section choisit une surface ; la surface fixe cinq rôles. Un composant emploie les rôles, jamais une couleur.

| Surface | Usage | Texte doux | Accent |
|---|---|---|---|
| `noir` | Core, projets, ouverture | gris clair | or |
| `obsidienne` | Section voisine d'un noir | gris clair | or |
| `graphite` | Bandeaux, pied de page | gris clair | or |
| `ivoire` | Méthode, lecture, offres | gris sombre | or sombre |

Rôles : `--surface`, `--text`, `--text-soft`, `--accent`, `--rule`. Un test calcule les contrastes depuis le fichier et échoue sous 4,5:1.

- Texte secondaire : couleur pleine, pas de transparence.
- Or : un usage majeur par écran. Il désigne ce qui est coupé, ouvert ou actif.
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
| `PerspectiveLine` | Méthode en cinq étapes | Seule méthode affichée |

Le composant `Eyebrow` prévu dans l'architecture n'est pas créé : la direction rend ces petits labels exceptionnels, un composant les aurait rendus automatiques.

## Site actuel

- `.on-light-panel` redéfinissait la palette à l'intérieur d'un panneau et a produit le bouton illisible. Il est remplacé par `.surface-inverse`, qui ne change que les rôles `--text` et `--accent`.
- `scripts/lib/prune-css.mjs` retire de chaque page le CSS qui ne peut pas s'y appliquer. Une classe présente dans la page **ou dans n'importe quel script** est conservée. Une classe ne doit donc jamais être construite par morceaux (`"text-" + x`), ce que Tailwind interdit déjà.

## En attente

- **Thème clair** (décision 7) : les surfaces 2027 ne suivent pas encore le bouton clair/sombre.
- **Safari réel** : typographie à contrôler sur un iPhone et un Mac.
