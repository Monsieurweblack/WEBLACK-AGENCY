# Données à fournir

Rien de ce qui suit n'est inventé ni affiché sur le site. Chaque emplacement est prêt et masqué, ou remplacé par un état vide honnête : il apparaît, en français et en anglais, à la reconstruction qui suit la saisie.

Sauf mention contraire, tout se remplit dans `src/lib/contact.ts`, objet `PENDING`.

## Contenus du réseau

| Donnée | Où l'insérer | Ce qu'elle débloque |
|---|---|---|
| [Premiers profils et accords écrits datés] | Sanity, type `talent` (champs à ajouter au Studio : voir `docs/hub-talents.md`) | Annuaire et fiches de la page Talents ; aujourd'hui « Le réseau se constitue. » |
| [Accord écrit distinct pour publier une adresse e-mail] | Sanity, `contactEmail` et `contactConsentDate` | Contact direct sur une fiche ; sans lui, l'échange passe par WEBLACK |
| [Premières opportunités ouvertes : organisation, lieu, disciplines, échéance, conditions, source] | Sanity, type `opportunity` | Liste « Opportunités ouvertes » et accueil ; aujourd'hui un état vide. Expiration automatique à l'échéance |
| [Projets ouverts à collaborateurs] | Sanity, type `work` : `openCallText`, `openCallUntil` | Mention « Ce projet cherche… » sur la fiche, jusqu'à la date indiquée |
| [Contenu réel du Showroom : pièces, créateurs, accords] | Sanity, type `boutiqueProduct` | Pièces présentées « sur demande » ; recherche et filtres à partir de 6 références (`SHOWROOM_FILTERS_FROM`) |
| [Chiffres et témoignages autorisés par projet] | `projectFigures`, `projectQuotes` (`"ze-defile"`, `"nuit-du-textile"`) | Chiffres et citation des études de cas |
| [Partenariats autorisés à afficher] | Sanity, type `partners` | Logos et noms supplémentaires sur À propos |

## Coordonnées et informations légales

| Donnée | Où l'insérer | Ce qu'elle débloque |
|---|---|---|
| [Adresse e-mail de domaine, ex. contact@weblack.fr] | `CONTACT_EMAIL`, une ligne ; la destination interne se règle à part avec `BUSINESS_INQUIRY_NOTIFY_EMAIL` | Remplace weblackconsulting@gmail.com partout |
| [Délai de réponse] | `responseTime`, ex. `{ fr: "…", en: "…" }` | Contact et confirmations de `/commencer/` ; aujourd'hui rien n'est annoncé |
| [Villes d'ancrage] | `officeCities` (Contact), `fieldCities` | Aucune ville affichée en dehors de Paris et Bamako, lieux des deux projets |
| [SIRET] | `siret` | Ligne SIRET des mentions légales |

## À décider ou à valider

| Décision | Où l'appliquer | En attendant |
|---|---|---|
| [Liste définitive des disciplines] | `TALENT_CATEGORIES` (`functions/lib/talentOptions.ts`) et `DISCIPLINES` (`functions/lib/inquiryOptions.ts`) | Défilé, commercial, photo, éditorial, création de mode, art, photographie, stylisme, autre |
| [Tarifs « à partir de »] | `startingPrices`, clé `"besoin.service"`, ex. `"production.campaign"` | Aucun prix ; les fourchettes de budget sont présentées comme des repères |
| [Rythme du Journal] | Page Journal | Aucune promesse de fréquence |
| [Modèle économique : commissions, abonnements, partenariats payants] | Pages Talents et Pour les organisations | Rien n'est publié |
| [Durées de conservation : à confirmer] | Politique de confidentialité, section 7 | Durées déjà publiées, étendues telles quelles aux projets et aux opportunités |
| [Notice de confidentialité du formulaire de candidature : à réviser] | Sanity, `talentApplicationSettings`, `privacyNoticeFr` et `privacyNoticeEn` | Le texte actuel dit « L'AGENCE WEBLACK » et « WEBLACK AFRICA », et ne cite pas les nouvelles réponses (projet, recherche, apport, accords séparés). La page Politique de confidentialité, elle, est à jour |
| [Réglages généraux du Studio] | Sanity, `siteSettings` | Les anciens textes de positionnement ne sont plus lus par le site |
