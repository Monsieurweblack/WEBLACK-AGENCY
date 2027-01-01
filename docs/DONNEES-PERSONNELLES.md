# Cartographie des données personnelles

Relevée dans le code le 1er janvier 2027. La politique publique la reprend. Bases légales et durées : **[VALIDATION JURIDIQUE À CONFIRMER]**.

| Traitement | Données | Finalité | Base légale annoncée | Où | Durée |
|---|---|---|---|---|---|
| Contact, institutions, experts, presse | Nom, e-mail, pays, message, organisation, offre, secteurs, zone, échéance, expertise, liens | Étudier et répondre | Mesures précontractuelles, intérêt légitime | D1 ; e-mails Resend | 3 ans après le dernier échange, suppression automatique |
| Candidature de talent | Identité, naissance, coordonnées, parcours, mensurations facultatives, accords | Examiner, orienter | Mesures précontractuelles, intérêt légitime, consentements distincts | D1 ; copie Google Drive | 3 mois après clôture, ou 2 ans en vivier ; suppression par l'équipe |
| Photographies | Images, localisation retirée | Examiner | Mêmes bases | KV ; copie Drive | Avec le dossier ; 2 heures si le formulaire est abandonné |
| Espace candidat | Empreinte du lien, session | Suivre sa candidature | Mesures précontractuelles | D1 | Lien 15 minutes, session 7 jours |
| Lettre | E-mail, langue | Envoyer la lettre | Consentement confirmé par e-mail | KV, puis Resend | 48 heures avant confirmation, puis jusqu'à la désinscription |
| Mesure d'audience | Pages et événements, sans identité | Améliorer le site | Consentement | Google Analytics 4 | À régler dans GA4 |
| Anti-abus | Empreinte tronquée de l'adresse IP | Protéger les formulaires | Intérêt légitime | KV | 1 heure |

## Points d'attention

- **Mensurations et photographies.** Elles décrivent le corps d'une personne identifiée. Elles sont facultatives, sauf trois photographies pour les modèles, et ne sont lues que dans l'administration.
- **Pièces jointes.** Images JPEG, PNG ou WebP seulement ; type vérifié dans les octets ; taille et nombre limités ; adresse jamais publique. Aucun autre fichier n'est accepté.
- **Majorité.** Candidature à partir de 18 ans, vérifiée par le serveur.

## Prestataires et transferts

| Prestataire | Rôle | Hors Union européenne |
|---|---|---|
| Cloudflare | Hébergement, D1, KV | Possible. Contrat et localisation à vérifier |
| Resend | E-mails, liste de la lettre | Possible. Contrat à vérifier |
| Google | Drive, Analytics, YouTube | Possible. Contrat à vérifier |
| Sanity | Contenus et images éditoriales | Possible. Aucune candidature |

Contrats de sous-traitance et registre des traitements : à réunir hors du dépôt.

## Cookies et stockage local

| Nom | Type | Quand | Durée |
|---|---|---|---|
| `weblack-consent` | Stockage local | Choix du visiteur | Jusqu'à effacement |
| `weblack-palette` | Stockage local | Changement d'affichage | Jusqu'à effacement |
| `weblack-sas` | Stockage local (date, rien d'autre) | Sortie de l'écran d'ouverture | Relue 90 jours, puis remplacée |
| `weblack-collection-view` | Stockage local | Changement de présentation du Journal | Jusqu'à effacement |
| `weblack-origin`, `weblack-ev:*` | Stockage de session | Après accord, pour ne compter un événement qu'une fois | Fermeture de l'onglet |
| `_ga`, `_ga_*` | Cookies Google Analytics | Après accord seulement | Fixée par Google |
| Session d'administration | Cookie strictement nécessaire | Connexion de l'équipe | 12 heures |
| Session candidat | Cookie strictement nécessaire | Connexion par lien | 7 jours |

## Événements mesurés, après accord

| Événement | Ce qu'il compte | Paramètres |
|---|---|---|
| `business_inquiry_start`, `business_inquiry_success` | Demandes commencées, reçues | Catégorie, offre, page d'origine |
| `service_cta_click` | Appels à l'action utilisés | Catégorie, offre, emplacement |
| `talent_application_start`, `talent_application_success` | Candidatures commencées et terminées | Langue |
| `dossier_download` | Documents téléchargés | Document |
| `search_no_result` | Recherches sans résultat, sans les mots | Langue |
| `page_not_found` | Pages introuvables | Langue |

Une demande qualifiée s'apprécie dans l'administration, pas dans Google Analytics. Seuls les paramètres d'une liste fermée partent (`src/scripts/analytics.ts`).

## Exercer un droit

Accès et portabilité : Administration, Contacts, Exporter. Effacement : même écran ; il couvre candidatures, demandes, photographies et archive Drive. L'inscription à la lettre se retire à part, dans Resend ou par le lien reçu.
