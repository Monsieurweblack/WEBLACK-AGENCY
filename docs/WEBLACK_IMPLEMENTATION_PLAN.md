# Plan de mise en œuvre

| Étape | Contenu | État |
|---|---|---|
| 1 | Audits, version de référence compilée et testée | Fait |
| 2 | Couleurs, typographie, isolement du sas | Fait |
| 3 | Navigation, pied de page, blocs réutilisables | Fait |
| 4 | Accueil, À propos, Expertises (4 pages), Programmes, Impact, Contact, en deux langues | Fait |
| 5 | Journal en sept thèmes, pages secondaires, recherche, confidentialité, redirections, SEO | Fait |
| 6 | Tests, rendu à neuf largeurs, formulaire, accessibilité, performance | Fait, voir `WEBLACK_QA_REPORT.md` |
| 7 | Publication et contrôle en ligne | Voir `WEBLACK_REDESIGN_FINAL_REPORT.md` |

## Décisions

- **Thèmes du Journal dans le code** (`src/lib/journal-themes.ts`) : aucun document Sanity à migrer, aucun article retiré.
- **Pas de nouveau type Sanity.** Services et programme tiennent dans `src/lib/services.ts` et `programme.ts`, relus et testés avec le code. Créer des types aura un sens quand plusieurs programmes existeront.
- **Anciennes demandes lisibles** : l'administration affiche encore les intentions de l'ancien formulaire.
- **Talents, Opportunités, Showroom** gardés en pages secondaires, liés depuis le pied de page.
- **Aucune vidéo ajoutée** ; mouvement limité.
