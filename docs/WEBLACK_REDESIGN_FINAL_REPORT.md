# Rapport final de la refonte

## A. Stratégie

WEBLACK se présente comme opérateur de programmes pour les industries créatives. Le premier écran dit pour qui, au bénéfice de qui et où. Détail : `WEBLACK_BRAND_AND_POSITIONING_AUDIT.md`.

## B. Technique

Même socle, mêmes services, aucune migration. Détail : `WEBLACK_TECHNICAL_AUDIT.md`.

## C. Contenu

**Créées (français et anglais)** : Expertises et ses quatre pages, Programmes, WEBLACK Creative Enterprise Programme, Impact et analyses.

**Réécrites** : Accueil, À propos, Contact, Références, Talents, Opportunités, candidature, fondateur, confidentialité, recherche, `llms.txt`, textes de MALYA, lettre d'information.

**Retirées, avec redirection** : Pour les organisations, Commencer et ses trois parcours.

**Conservés** : tous les articles du Journal, les deux références, les rendez-vous, le Showroom.

**À valider par le fondateur** : liste en tête de `DONNEES-A-FOURNIR.md`.

## D. Tests

`WEBLACK_QA_REPORT.md`.

## E. Version Git

Branche `weblack-programme-operator`, partie de `17defa2`. Dépôt : `Monsieurweblack/WEBLACK-AGENCY`.

Retour arrière : `git revert` de la validation de refonte, puis envoi sur `main`. Aucune base ni aucun contenu à restaurer.

## F. Déploiement

Un envoi sur `main` déclenche la publication par Cloudflare Pages. Validation `9e9783d`, en ligne le 31 décembre 2026 à 04 h 54.

Contrôlé sur https://weblack.fr :

- 122 adresses du plan du site : toutes répondent.
- 140 redirections fixes : conformes.
- Accueil, menu et sas en français et en anglais, ordinateur et mobile : aucune erreur.
- Formulaire : service actif, envoi incomplet refusé avec le détail des champs. Aucune vraie demande envoyée, pour ne pas créer de faux dossier.

Le contrôle GitHub « Workers Builds: weblack-site » échoue, comme sur les versions précédentes. Il est distinct de Cloudflare Pages, qui publie le site.

## G. Risques restants

- Les deux références n'ont pas d'autorisation écrite de publication dans le dépôt.
- Deux « retombées » issues de Sanity n'ont pas de preuve jointe.
- L'adresse de contact est une adresse Gmail.
- Le programme proposé n'a ni prix, ni pays, ni partenaire : une institution posera ces questions.
- Le référencement va évoluer pendant la réindexation.
- Les textes généraux de `siteSettings` dans Sanity datent de l'ancien positionnement ; le site ne les lit plus.
