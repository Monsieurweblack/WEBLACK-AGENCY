# Inventaire de la navigation

État au 1er janvier 2027, relevé sur le site construit. Captures : `docs/captures/` ; `mouvement-avant-apres-*` compare le site en ligne le 1er janvier 2027 et cette branche ; `mouvement-sas` et `mouvement-gestes` montrent le sas, sa sortie et les animations. `apple-avant-apres-*` date du lot précédent. Les autres vues datent du lot précédent.

## Menu principal (bureau et mobile, même ordre)

| FR | Adresse | EN | Adresse |
|---|---|---|---|
| Expertises (ouvre les quatre pages) | `/expertises/` | Expertise | `/en/what-we-do/` |
| Programmes | `/programmes/` | Programmes | `/en/programmes/` |
| Références | `/projets/` | References | `/en/projects/` |
| Impact & analyses | `/impact/` | Impact & Insights | `/en/impact-insights/` |
| Journal | `/journal/` | Journal | `/en/journal/` |
| À propos | `/a-propos/` | About | `/en/about/` |
| Contact | `/contact/` | Contact | `/en/contact/` |

Règle des libellés anglais : la traduction directe du libellé français, au même nombre, sauf « expertise », indénombrable en anglais.

Le logo mène à l'accueil. Outils : recherche, téléphone, langue, affichage clair ou sombre, puis « Discuter d’un programme » / « Discuss a programme ».

| Largeur | Ce qui change |
|---|---|
| 1280 px et plus | Rubriques dans la barre |
| 768 à 1279 px | Rubriques dans le menu ; outils et action dans la barre |
| 680 à 767 px | Le téléphone passe dans le menu |
| 360 à 679 px | Téléphone et action dans le menu |
| Moins de 360 px | La recherche passe aussi dans le menu |

Le menu mobile contient les sept rubriques, les quatre expertises (à déplier), l'action, le téléphone, la recherche et l'autre langue.

## Sas d'ouverture

Sur l'accueil seulement, à la première visite puis après 90 jours d'absence. « Entrer », « Passer », la touche Entrée et Échap mènent à l'accueil. Les liens profonds, ancres, liens de campagne et retours depuis une autre page ne le montrent pas.

## Pied de page

| Colonne | Liens |
|---|---|
| WEBLACK | Les sept rubriques, et Offres |
| Expertises | Les quatre expertises |
| Autres accès | Dossier de capacité, Proposer son expertise, Appels et rendez-vous, Entreprises et talents, Déposer une candidature |
| La lettre WEBLACK | Inscription |
| Suivre WEBLACK | Facebook, Instagram, WhatsApp, Rechercher |
| Barre légale | Mentions légales, Politique de confidentialité, Préférences de confidentialité |

Pas de bouton « retour en haut » : l'en-tête est fixe.

## Offres et dossier

| Page | Français | Anglais |
|---|---|---|
| Les cinq offres | `/offres/` | `/en/offers/` |
| Diagnostic | `/offres/diagnostic-creatif/` | `/en/offers/creative-diagnosis/` |
| Conception | `/offres/conception-de-programme/` | `/en/offers/programme-design-sprint/` |
| Pilote | `/offres/programme-pilote/` | `/en/offers/pilot-programme/` |
| Accès aux marchés | `/offres/mission-acces-aux-marches/` | `/en/offers/market-access-assignment/` |
| Suivi et évaluation | `/offres/suivi-evaluation-capitalisation/` | `/en/offers/monitoring-evaluation-learning/` |
| Dossier de capacité | `/dossier-de-capacite/` | `/en/capability-statement/` |

L'accueil présente les offres, Programmes et chaque expertise y mènent, Contact reçoit l'offre choisie (`?offer=`).

## Langue

Le sélecteur mène à la page équivalente. Un article publié dans une seule langue mène au Journal de l'autre langue ; l'infobulle et la page le disent.

## Appels à l'action vers Contact

Une intention, une catégorie : institution qui cherche un cadre, `partnership` ; programme déjà identifié, `commission` ; expert, `expert` ; le reste, `general`. Colonne de gauche : nombre d'emplacements.

```text
2	/contact/?category=commission&from=expertises « Accompagner des entreprises »
2	/contact/?category=commission&from=expertises « Concevoir un programme »
2	/contact/?category=commission&from=expertises « Confier un pilotage »
2	/contact/?category=commission&from=expertises « Ouvrir un accès aux marchés »
1	/contact/?category=commission&from=offers « Discuter d’un programme »
1	/contact/?category=commission&from=programmes « Commander un programme »
2	/contact/?category=commission&offer=design&from=offers « Préparer un sprint »
2	/contact/?category=commission&offer=diagnosis&from=offers « Demander un diagnostic »
2	/contact/?category=commission&offer=evaluation&from=offers « Évaluer un programme »
2	/contact/?category=commission&offer=market&from=offers « Préparer l’accès aux marchés »
2	/contact/?category=commission&offer=pilot&from=offers « Construire un pilote »
1	/contact/?category=expert&from=about « Proposer son expertise »
70	/contact/?category=expert&from=footer « Proposer son expertise »
1	/contact/?category=expert&from=home « Un expert »
1	/contact/?category=expert&from=talents « Proposer son expertise »
2	/contact/?category=general&from=opportunities « Signaler un appel ou un rendez-vous »
1	/contact/?category=general&from=talent « Poser une question »
2	/contact/?category=general&from=talents « Contacter WEBLACK »
1	/contact/?category=partnership « Discuter d’un programme »
2	/contact/?category=partnership&from=about « Discuter d’un programme »
1	/contact/?category=partnership&from=dossier « Discuter d’un programme »
1	/contact/?category=partnership&from=expertises « Discuter d’un programme »
140	/contact/?category=partnership&from=header « Discuter d’un programme »
2	/contact/?category=partnership&from=home « Discuter d’un programme »
1	/contact/?category=partnership&from=home « Une institution »
1	/contact/?category=partnership&from=impact « Discuter d’un programme »
6	/contact/?category=partnership&from=journal « Discuter d’un programme »
2	/contact/?category=partnership&from=programmes « Discuter d’un programme »
3	/contact/?category=partnership&from=work « Discuter d’un programme »
70	/contact/?from=footer « Contact »
2	/en/contact/?category=commission&from=expertises « Commission programme management »
2	/en/contact/?category=commission&from=expertises « Design a programme »
2	/en/contact/?category=commission&from=expertises « Open access to markets »
2	/en/contact/?category=commission&from=expertises « Support creative businesses »
1	/en/contact/?category=commission&from=offers « Discuss a programme »
1	/en/contact/?category=commission&from=programmes « Commission a programme »
2	/en/contact/?category=commission&offer=design&from=offers « Plan a sprint »
2	/en/contact/?category=commission&offer=diagnosis&from=offers « Request a diagnosis »
2	/en/contact/?category=commission&offer=evaluation&from=offers « Evaluate a programme »
2	/en/contact/?category=commission&offer=market&from=offers « Prepare market access »
2	/en/contact/?category=commission&offer=pilot&from=offers « Build a pilot »
1	/en/contact/?category=expert&from=about « Offer your expertise »
68	/en/contact/?category=expert&from=footer « Offer your expertise »
1	/en/contact/?category=expert&from=home « An expert »
1	/en/contact/?category=expert&from=talents « Offer your expertise »
2	/en/contact/?category=general&from=opportunities « Report a call or an event »
1	/en/contact/?category=general&from=talent « Ask a question »
2	/en/contact/?category=general&from=talents « Contact WEBLACK »
1	/en/contact/?category=partnership « Discuss a programme »
2	/en/contact/?category=partnership&from=about « Discuss a programme »
1	/en/contact/?category=partnership&from=dossier « Discuss a programme »
1	/en/contact/?category=partnership&from=expertises « Discuss a programme »
136	/en/contact/?category=partnership&from=header « Discuss a programme »
1	/en/contact/?category=partnership&from=home « An institution »
2	/en/contact/?category=partnership&from=home « Discuss a programme »
1	/en/contact/?category=partnership&from=impact « Discuss a programme »
4	/en/contact/?category=partnership&from=journal « Discuss a programme »
2	/en/contact/?category=partnership&from=programmes « Discuss a programme »
3	/en/contact/?category=partnership&from=work « Discuss a programme »
68	/en/contact/?from=footer « Contact »
```
