# Données à fournir

## Opérateur institutionnel (1er janvier 2027)

Aucun de ces éléments n'est affiché. « Emplacement » dit où il ira ; « décision » dit ce qui est attendu de Deo-Gratias Kpodo.

| Élément | Emplacement prévu | Décision attendue |
|---|---|---|
| [Parcours détaillé et preuves du fondateur] | `src/components/pages/AboutPage.astro` (fenêtre biographie) et page `/deo-gratias-kpodo/` | Fournir dates, fonctions, organisations et justificatifs. L'ancienne biographie et l'ancienne citation, non sourcées, ne sont plus publiées |
| [Experts ou catégories d'experts publiables, avec autorisations] | À propos, « Des experts par mission » | Accord écrit de chaque personne, ou liste de catégories |
| [Relais locaux et partenaires nommables] | À propos, « Des relais sur place » (section à ajouter) ; Sanity, type `partners` | Noms, rôles et accords écrits |
| [Gouvernance] | À propos, après « Des engagements vérifiables » | Qui décide, qui contrôle, qui signe |
| [Gestion financière] | Même endroit, et page du programme pilote | Compte dédié, pièces, audit éventuel |
| [Conformité et protection des participants] | Même endroit, et `src/lib/programme.ts` | Procédures réellement appliquées, personne à contacter |
| [Résultats chiffrés, citations, logos, lettres de référence] | `PENDING.projectFigures` et `PENDING.projectQuotes` (`src/lib/contact.ts`) ; logos : Sanity, `partners` | Source et autorisation pour chaque élément |
| [Scénarios budgétaires] | `src/lib/programme.ts`, programme pilote | Montants et postes, ou choix de ne les donner que sur demande |
| [Coûts pris en charge pour les participants] | `src/lib/programme.ts`, programme pilote | Déplacement, hébergement, matériel : ce qui est couvert |
| [Champ budget du formulaire] | `src/components/pages/ContactPage.astro` | Dire à quoi il servirait ; absent en attendant |
| [Délai de réponse institutionnel] | `PENDING.responseTime` (`src/lib/contact.ts`) | Un délai tenable, en français et en anglais |
| [Calendrier et pays du pilote] | `src/lib/programme.ts` | À arrêter avec l'institution partenaire |
| [Composition du comité de sélection] | `src/lib/programme.ts`, étape de sélection | Nombre, profils, règle de conflit d'intérêts |
| [SIRET] | `PENDING.siret` (`src/lib/contact.ts`) | Numéro exact |
| [E-mail de domaine] | `CONTACT_EMAIL` (`src/lib/contact.ts`) | Ouvrir l'adresse, puis remplacer weblackconsulting@gmail.com |
| [Avenir du Showroom et inventaire réel] | Pages retirées le 1er janvier 2027, adresses redirigées vers Références. Données Sanity `boutiqueProduct` intactes, pages conservées dans l'historique Git | Fournir pièces, images, collections et accords, ou confirmer l'abandon |
| [Contenu, cadence et archive de la lettre] | `newsletter.intro` (`src/i18n/ui.ts`) | Rythme tenable, premier numéro. Le site dit qu'aucune fréquence n'est annoncée |

### Références

| Élément | État public | Décision attendue |
|---|---|---|
| [ZÉ DÉFILÉ : livrables exacts] | Liste française, reprise en anglais | Les deux fiches du Studio se contredisent (casting et production technique en anglais) : confirmer |
| [ZÉ DÉFILÉ : « Retombées presse et réseaux sociaux renforcées »] | Retiré | Revue de presse ou chiffres |
| [Nuit du Textile Africain : « Consolidation des partenariats »] | Retiré | Preuve |
| [Nuit du Textile Africain : année] | 2024 | Des photographies datent de septembre 2025 : confirmer |
| [Année des photographies] | Affichée pour deux images seulement (`nta-defile-satin`, 2024, lisible sur le décor ; `ze-defile-by-waxfashion-gallery-1`, 2023). Les autres légendes donnent sujet et lieu (`src/lib/photo-captions.ts`) | Année de chaque prise de vue |
| [Photographie de ZÉ DÉFILÉ 2023 sans affiche] | Vignette recadrée sur la personne au micro | Une photographie du podium ou des coulisses de 2023, en haute définition |
| [`evenement-nuit-textile.jpg` : fileuse de coton] | Non affichée | Lieu, année, auteur et accord : l’image conviendrait au programme pilote |
| [Droits des photographies et accord des deux organisations] | Affichées | Accord écrit |
| [Carrousel International de la Mode, Congo] | Non affiché | Rôle, date, livrables |

### [VALIDATION JURIDIQUE À CONFIRMER]

| Texte | Changement du 1er janvier 2027 |
|---|---|
| Mentions légales, FR et EN | Une seule date ; second paragraphe de propriété intellectuelle retiré (phrase sur la contrefaçon gardée) ; rubrique Showroom remplacée par « Registre et rendez-vous relayés » ; cookies décrits précisément |
| Politique de confidentialité, FR et EN | Date ; catégories du formulaire ; commentaires et fenêtre de la lettre retirés, ces fonctions n'existant plus |
| Notice du formulaire de candidature (Sanity, `talentApplicationSettings`) | Non modifiée : elle dit « L'AGENCE WEBLACK » et « WEBLACK AFRICA ». Elle doit être revue dans le Studio |
| Pages `/candidater/protection-des-donnees/` et `/en/apply/data-protection/` | Titre « WEBLACK TALENTS — plateforme de candidature » gardé : c'est le nom déclaré à Google pour l'accès Drive. À changer des deux côtés en même temps |

### Comptes et contenus hors du dépôt

| Élément | Décision attendue |
|---|---|
| [Page Facebook `weblackafricagency`] | Renommer la page chez Facebook, puis l'adresse dans `src/lib/social.ts` |
| [Compte Instagram `weblack.africa`] | Garder ou renommer |
| [Articles du Journal en français seulement : « Crise du luxe » et Nuit du Textile Africain] | Traduire dans le Studio. En attendant, le site le dit et mène au Journal anglais |
| [Titres d'événements saisis en français dans les fiches anglaises] | Noms d'origine gardés ; traduire dans le Studio si souhaité |
| [Commentaires publics du Journal] | Retirés : aucun commentaire enregistré, aucune modération organisée. Dire si vous voulez les rétablir, et qui modère |
| [Replays] | La rubrique n'apparaît que si une vidéo existe dans le Studio |

Rien de ce qui suit n'est inventé ni affiché sur le site. Chaque emplacement est prêt et masqué, ou remplacé par un état vide honnête : il apparaît, en français et en anglais, à la reconstruction qui suit la saisie.

Sauf mention contraire, tout se remplit dans `src/lib/contact.ts`, objet `PENDING`.

## Registre et rendez-vous

| Donnée | Où l'insérer | Ce qu'elle débloque |
|---|---|---|
| [Premiers profils et accords écrits datés] | Sanity, type `talent` (champs à ajouter au Studio : voir `docs/hub-talents.md`) | Fiches de la page Entreprises et talents ; aujourd'hui la page dit que le registre est privé |
| [Accord écrit distinct pour publier une adresse e-mail] | Sanity, `contactEmail` et `contactConsentDate` | Contact direct sur une fiche ; sans lui, l'échange passe par WEBLACK |
| [Premières opportunités ouvertes : organisation, lieu, disciplines, échéance, conditions, source] | Sanity, type `opportunity` | Liste « Appels ouverts » ; aujourd'hui une phrase dit qu'aucun appel n'est ouvert. Expiration automatique à l'échéance |
| [Projets ouverts à collaborateurs] | Sanity, type `work` : `openCallText`, `openCallUntil` | Mention « Ce projet cherche… » sur la fiche, jusqu'à la date indiquée |
| [Chiffres et témoignages autorisés par projet] | `projectFigures`, `projectQuotes` (`"ze-defile"`, `"nuit-du-textile"`) | Chiffres et citation des études de cas |
| [Partenariats autorisés à afficher] | Sanity, type `partners` | Logos et noms sur À propos (section à rétablir à la livraison) |

## Coordonnées et informations légales

| Donnée | Où l'insérer | Ce qu'elle débloque |
|---|---|---|
| [Villes d'ancrage] | `officeCities` (Contact), `fieldCities` | Aucune ville affichée en dehors de Paris et Bamako, lieux des deux projets |

## À décider ou à valider

| Décision | Où l'appliquer | En attendant |
|---|---|---|
| [Liste définitive des disciplines] | `TALENT_CATEGORIES` (`functions/lib/talentOptions.ts`) et `DISCIPLINES` (`functions/lib/inquiryOptions.ts`) | Défilé, commercial, photo, éditorial, création de mode, art, photographie, stylisme, autre |
| [Tarifs « à partir de »] | `startingPrices`, clé `"besoin.service"`, ex. `"production.campaign"` | Aucun prix ; les fourchettes de budget sont présentées comme des repères |
| [Rythme du Journal] | Page Journal | Aucune promesse de fréquence |
| [Modèle économique : commissions, abonnements, partenariats payants] | Pages Talents et Expertises | Rien n'est publié |
| [Durées de conservation : à confirmer] | Politique de confidentialité, section 7 | Durées déjà publiées, étendues telles quelles aux projets et aux opportunités |
| [Réglages généraux du Studio] | Sanity, `siteSettings` | Les anciens textes de positionnement ne sont plus lus par le site |
