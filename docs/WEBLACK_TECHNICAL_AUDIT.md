# Audit technique

Constat fait sur `17defa2` (version en ligne avant la refonte), 31 décembre 2026.

| Sujet | Constat | Décision |
|---|---|---|
| Socle | Astro 7 statique, npm, Tailwind v4, Node 24. Aucun framework d'interface | Conservé |
| Contenu | Sanity `pzpm4xjp` / `production`, lu à la compilation par `src/lib/content.ts` seulement | Conservé, aucun document ni type modifié |
| Formulaires | Pages Functions, base D1 `business_inquiries`, envoi Resend | Conservés ; cinq catégories ajoutées, sans migration |
| Déploiement | Cloudflare Pages, intégration Git : un envoi sur `main` publie | Conservé |
| Langues | Français à la racine, anglais sous `/en/`, adresses traduites (`src/i18n/routes.ts`) | Conservé |
| Tests | 379 tests, contrôles après compilation, audit des liens | Étendus à 387 |
| Style | Couleurs centralisées, rôle nommé `gold` | Renommé `accent`, valeurs remplacées |
| Sas d'entrée | Partageait les couleurs générales | Couleurs isolées dans `src/styles/sas.css` pour qu'il reste identique |
| Dette | `/commencer/` : quatre parcours et formulaire à étapes, liés à l'ancien positionnement | Supprimés, remplacés par un formulaire unique |
| Performance | Accueil mobile à 89 (médiane) ; l'en-tête forçait un recalcul de toute la page | Corrigé (`src/scripts/nav.ts`), rendu différé des sections éloignées |

Vigilance : les liaisons de production (D1, KV, secrets) et la configuration Cloudflare n'ont pas été touchées.
