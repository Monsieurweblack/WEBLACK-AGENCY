# Données à fournir

Rien de ce qui suit n'est inventé ni affiché sur le site. Chaque emplacement est prêt et masqué : il apparaît, en français et en anglais, à la reconstruction qui suit la saisie.

Sauf mention contraire, tout se remplit dans `src/lib/contact.ts`, objet `PENDING`.

## À fournir

| Donnée | Où l'insérer | Ce qui reste masqué |
|---|---|---|
| [délai de réponse] (recommandé : 48 h ouvrées) | `responseTime`, ex. `{ fr: "48 heures ouvrées", en: "48 working hours" }` | Délai sur Contact, sur la confirmation du Brief (« Nous revenons vers vous sous… ») et sur celle de Candidater |
| [chiffres vérifiables : public, créateurs, presse] | `projectFigures`, par projet (`"ze-defile"`, `"nuit-du-textile"`) | Chiffres des retombées, fiches projet et accueil |
| [témoignage autorisé] | `projectQuotes`, par projet | Citation des études de cas |
| [ville d'atelier] | `workshopCities`, par référence, ex. `"WBL-DRESS-001"` | Ville sur la carte et la fiche du Showroom |
| [matière confirmée par le créateur] | `src/lib/showroom-copy.ts` | Rien : « Bogolan » est affiché, d'après la description du Studio |
| [crédit photo et année de chaque photographie] | `src/lib/hero-images.ts` et champ « crédit » des images dans Sanity | Crédit et année des légendes des divisions, d'À propos et du portrait |
| [logos de partenaires autorisés] | Sanity, type `partners` | Aucune section « Partenaires » ; À propos montre « Projets menés » |
| [talents ayant donné leur accord écrit, noms et photos] | Sanity, type `talent` | Le roster public de la page Talent |
| [SIRET] | `siret` | Ligne SIRET des mentions légales |

## À décider

| Décision | Où l'appliquer | En attendant |
|---|---|---|
| [À DÉCIDER : « à partir de » par offre] | `startingPrices`, clé `"division.service"`, ex. `"creative.campaign"` | Aucun prix par offre ; les fourchettes du formulaire Brief servent de repère |
| [À DÉCIDER : e-mail au nom de domaine, ex. contact@weblack.fr] | `CONTACT_EMAIL`, une seule ligne ; la destination serveur se règle à part avec `BUSINESS_INQUIRY_NOTIFY_EMAIL` | weblackconsulting@gmail.com |
| [À DÉCIDER : lien entre les deux maisons oui/non] | Page À propos | Aucune mention de l'autre maison sur le site |
| [à confirmer, défaut 6] : seuil des filtres du Showroom | `SHOWROOM_FILTERS_FROM` | Ni recherche, ni filtres, ni tri sous 6 références |
