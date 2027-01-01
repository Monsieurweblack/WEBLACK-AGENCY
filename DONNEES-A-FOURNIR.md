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

### Offres et dossier de capacité

| Élément | Emplacement prévu | Décision attendue |
|---|---|---|
| [Durée, zone, effectif, calendrier et fourchette de budget de chaque offre] | `PENDING.offers` (`src/lib/contact.ts`) ; affichage à ajouter dans `OfferPage.astro` | Valider pour les cinq offres, ou confirmer qu'ils restent dans la proposition |
| [Contenu des cinq offres : périmètre, étapes, livrables, indicateurs] | `src/lib/formats.ts` | Relire : ce sont des propositions rédigées d'après la méthode du site |
| [Risques et réponses du pilote] | `src/lib/dossier.ts` | Relire |
| [Politiques : protection des participants, anti-corruption, conflits d'intérêts, achats, contrôle financier, gestion des risques, suivi et évaluation] | Page Dossier de capacité, et PDF | Aucune n'existe dans le dépôt. Le site dit que ces points se conviennent avec l'institution. À rédiger, signer, puis publier |
| [Gouvernance et gestion financière détaillées] | Même endroit | Qui décide, qui signe, qui contrôle |

### Matrice de preuve

Lignes publiées pour les deux missions : nature, commanditaire, rôle, livrables. Lignes masquées (`null` dans `proofMatrix`, `src/lib/projects.ts`) :

| Élément | ZÉ DÉFILÉ by WAXFASHION, 2023 | Nuit du Textile Africain, 2024 |
|---|---|---|
| [Participants] | À fournir, avec source | À fournir, avec source |
| [Résultats mesurés] | À fournir, avec source | À fournir, avec source |
| [Couverture] | Revue de presse | Revue de presse |
| [Citation] | Texte, auteur, accord écrit | Texte, auteur, accord écrit |
| [Autorisations : nom, logo, images] | Accord écrit | Accord écrit |
| [Référence joignable sur demande] | Accord de la personne ; le site ne promet rien avant | Accord de la personne |

### Références

| Élément | État public | Décision attendue |
|---|---|---|
| [ZÉ DÉFILÉ : livrables exacts] | Liste française, reprise en anglais | Les deux fiches du Studio se contredisent (casting et production technique en anglais) : confirmer |
| [ZÉ DÉFILÉ : « Retombées presse et réseaux sociaux renforcées »] | Retiré | Revue de presse ou chiffres |
| [Nuit du Textile Africain : « Consolidation des partenariats »] | Retiré | Preuve |
| [Nuit du Textile Africain : année] | 2024 | Des photographies datent de septembre 2025 : confirmer |
| [`nta-remise-distinction.jpg`] | Montre une plaque datée 2025, alors que la référence publiée est 2024 | Dire si WEBLACK est aussi intervenue en 2025 |
| [Année des photographies] | Affichée pour deux images seulement (`nta-defile-satin`, 2024, lisible sur le décor ; `ze-defile-by-waxfashion-gallery-1`, 2023). Les autres légendes donnent sujet et lieu (`src/lib/photo-captions.ts`) | Année de chaque prise de vue |
| [Photographie de ZÉ DÉFILÉ 2023 sans affiche] | Vignette recadrée sur la personne au micro | Une photographie du podium ou des coulisses de 2023, en haute définition |
| [`evenement-nuit-textile.jpg` : fileuse de coton] | Non affichée | Lieu, année, auteur et accord : l’image conviendrait au programme pilote |
| [Droits des photographies et accord des deux organisations] | Affichées | Accord écrit |
| [Carrousel International de la Mode, Congo] | Non affiché | Rôle, date, livrables |

### [VALIDATION JURIDIQUE À CONFIRMER]

| Texte | Changement du 1er janvier 2027 |
|---|---|
| Mentions légales, FR et EN | Une seule date ; second paragraphe de propriété intellectuelle retiré (phrase sur la contrefaçon gardée) ; rubrique Showroom remplacée par « Registre et rendez-vous relayés » ; cookies décrits précisément |
| Politique de confidentialité, FR et EN, second passage | Lettre confirmée par e-mail et durée de 48 heures ; offre envisagée ; événements mesurés ; polices du système |
| Politique de confidentialité, FR et EN | Date ; catégories du formulaire ; commentaires et fenêtre de la lettre retirés, ces fonctions n'existant plus |
| Notice du formulaire de candidature (Sanity, `talentApplicationSettings`) | Non modifiée : elle dit « L'AGENCE WEBLACK » et « WEBLACK AFRICA ». Elle doit être revue dans le Studio |
| Pages `/candidater/protection-des-donnees/` et `/en/apply/data-protection/` | Titre « WEBLACK TALENTS — plateforme de candidature » gardé : c'est le nom déclaré à Google pour l'accès Drive. À changer des deux côtés en même temps |

### Lettre, sécurité et continuité

| Élément | Décision attendue |
|---|---|
| [Liste de la lettre dans Resend] | Créer la liste et la variable `NEWSLETTER_AUDIENCE_ID`. Sans elle, le site dit que l'inscription n'est pas ouverte |
| [SPF et DMARC de weblack.fr, MX pour une adresse de domaine] | Absents du DNS public. Valeurs proposées dans `docs/EXPLOITATION.md` |
| [Double authentification de l'administration] | Activer Cloudflare Access sur `/admin` et `/api/admin` |
| [Double authentification, titulaires, adresses de secours et renouvellements] | À vérifier compte par compte |
| [Export et restauration de la base de production] | Autoriser un essai ; il porte sur des données personnelles |
| [Sonde de disponibilité et alertes] | Choisir un service et une adresse |
| [Contrats avec Cloudflare, Resend, Google, Sanity ; registre des traitements ; durée de conservation dans GA4] | À réunir |
| [Tests utilisateurs] | Recruter neuf personnes (`docs/PROTOCOLE-TESTS-UTILISATEURS.md`) |
| [Suppléant de publication et fréquence de révision] | `docs/GOUVERNANCE-EDITORIALE.md` |
| [Sous-titres et transcriptions] | À exiger pour toute vidéo avec parole ; le seul film publié est muet |

### Photographies et vidéos

| Élément | Emplacement prévu | Décision attendue |
|---|---|---|
| [Accord écrit de la Maison Marie Kaba : atelier filmé dans « Nouveau Locale MARIE KABA 04 »] | Accueil, sas, « Vous êtes », Expertises, Programmes : `film-atelier-podium-*.mp4`, `marie-kaba-atelier-*.jpg` | Accords confirmés par le fondateur le 1er janvier 2027 (maison, auteur du film, personnes visibles) ; documents écrits non versés au dépôt |
| [Rushes 4K de la Nuit du Textile Africain, 2024, dossier « ECRAN NOM » : IMG_8661, 8666, 8672, 8675, 8773, 8774, 8797] | Film d'ouverture, film de la fiche Nuit du Textile, page Références (`nta-defile-indigo.jpg`) | Même événement que les images déjà publiées ; auteur des prises de vue à nommer et accords confirmés par le fondateur le 2027-01-01, pièces écrites à verser au dossier |
| [Casting de ZÉ DÉFILÉ, Paris, 17 décembre 2023] | Programmes, étape « Sélectionner » | Non publié : âge et accord des candidats inconnus |
| [Vidéos de processus, 15 à 45 s, sous-titrées FR et EN] | Programmes, une par étape | Aucune image d'étape de programme n'existe ; les étapes sont illustrées par des photographies des deux missions |
| [Film de la Nuit du Textile Africain, 2024 : auteur, droits, consentement des mannequins et du public] | Accueil, sas, fiche de référence | Confirmer par écrit, ou demander le retrait |
| [Photographies `nta-*`, `ze-defile-*`, `founder-*` : auteur, droits, consentements] | Toutes les pages | Confirmer par écrit ; créditer le photographe si l'accord l'exige |
| [Couvertures de « Crise du luxe » et « Accompagner une nouvelle génération de marques de mode »] | Sanity, type `journal`, champ de couverture | Images de banque (Unsplash) saisies dans le Studio : les remplacer par des photographies liées au sujet |
| [Expert en séance, institution en réunion de travail] | Accueil, « Vous êtes » | L'atelier est fourni ; ces deux situations restent illustrées par une visite et une prise de parole |
| [Film « 7e Défilé », WaxFashion] | Références | Non publié : filigrane « WEBLACK AFRICA » et personnes identifiables. Fournir une version sans filigrane et les accords |
| [VALIDATION JURIDIQUE À CONFIRMER] Date de passage par l'écran d'ouverture, gardée dans le navigateur | Politique de confidentialité 2.7, mentions légales | Relire la mention ajoutée en français et en anglais |

### Comptes et contenus hors du dépôt

| Élément | Décision attendue |
|---|---|
| [Page Facebook `weblackafricagency`] | Renommer la page chez Facebook, puis l'adresse dans `src/lib/social.ts` |
| [Compte Instagram `weblack.africa`] | Garder ou renommer |
| [Expéditeur des e-mails « WEBLACK TALENTS » (`RESEND_FROM`), signature d'e-mail, présentations et anciens PDF diffusés] | Harmoniser avec « WEBLACK » ; les PDF de candidature du site gardent le nom déclaré à Google |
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
