# Rapport de tests

31 décembre 2026, Windows 11, Node 24, Chromium (Playwright). Mesures locales, sur la version compilée.

| Contrôle | Commande ou méthode | Résultat |
|---|---|---|
| Tests automatiques | `npm test` | 387 / 387 |
| Types | `npx astro check` | 0 erreur, 5 remarques |
| Compilation | `npm run build` | 133 pages, contrôles après compilation réussis |
| Liens, sitemap, redirections | `npm run audit:site` | 129 pages, 6 552 liens, 184 redirections, aucun problème |
| Rendu | 468 rendus : 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 px ; affichage sombre et clair | Aucun débordement, aucune erreur JavaScript, un seul H1 par page |
| Accessibilité | axe, WCAG 2.2 AA, 88 analyses (22 pages, 2 largeurs, 2 affichages) | 0 défaut |
| Sas d'entrée | Comparaison avec la version précédente, 3 largeurs, 2 langues | 0 pixel différent |

## Lighthouse

| Page | Performance | Accessibilité | Bonnes pratiques | SEO |
|---|---|---|---|---|
| Accueil, mobile (médiane de 3) | 91 | 100 | 100 | 100 |
| Accueil anglais, mobile (médiane de 4) | 92 | 100 | 100 | 100 |
| Accueil, ordinateur | 100 | 100 | 100 | 100 |
| Programme, mobile | 98 | 100 | 100 | 100 |
| Contact, mobile | 99 | 100 | 100 | 100 |
| Expertise (anglais), mobile | 93 | 100 | 100 | 92, avant correction du lien « Learn more » |

L'accueil mobile varie d'un passage à l'autre selon la charge de la machine : des passages isolés sont descendus à 73 pendant qu'un second serveur tournait.

## Formulaire de contact

Testé dans un navigateur, avec les fonctions Cloudflare et une base D1 locales, envoi d'e-mails désactivé.

- Les cinq catégories s'enregistrent et rendent une référence.
- Champs vides ou incorrects : messages précis, résumé qui reçoit le focus.
- Réseau coupé : message d'erreur, jamais de faux succès.
- Sans JavaScript : l'adresse e-mail est proposée.

## Erreurs trouvées et corrigées

| Erreur | Correction |
|---|---|
| MALYA répondait sur WEBLACK à une question portant sur une école | Règles de recherche ajustées |
| L'en-tête faisait recalculer toute la page au chargement | Valeur réécrite seulement si elle change |
| Rendu différé perdu sur le nouvel accueil | Rétabli |
| Lien « Learn more » imprécis | « Privacy policy » |
| Liens du pied de page trop serrés | Espacement ajouté |
| Texte promotionnel de la fenêtre de la lettre | Réécrit |

## Limites

- Aucun envoi réel d'e-mail n'a été déclenché : l'adresse de réception et l'accusé de réception sont à vérifier avec un vrai message.
- Pas d'essai sur Safari, Firefox ni sur un téléphone physique.
- Sur mobile, les filtres du Journal défilent horizontalement, comme avant.
