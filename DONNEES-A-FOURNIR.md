# Données à fournir

Rien de ce qui suit n'est inventé ni affiché sur le site. Chaque emplacement est prêt et masqué : il apparaît, en français et en anglais, à la reconstruction qui suit la saisie.

Sauf mention contraire, tout se remplit dans `src/lib/contact.ts`, objet `PENDING`.

## À fournir

| Donnée | Où l'insérer | Ce qui reste masqué |
|---|---|---|
| [À FOURNIR : ville(s) d'implantation à afficher] | `officeCities`, ex. `["Paris"]` | Ligne « Ville » de la page Contact |
| [À FOURNIR : délai de réponse] | `responseTime`, ex. `{ fr: "…", en: "…" }` | Délai sur la page Contact et sur la confirmation du brief |
| [À FOURNIR : villes d'intervention à afficher] | `fieldCities` | Dernier élément de la bande de preuve de l'accueil |
| [À FOURNIR : chiffres et témoignages autorisés] | `projectFigures` et `projectQuotes`, par projet (`"ze-defile"`, `"nuit-du-textile"`) | Chiffres et citation des études de cas |
| [À FOURNIR : talents ayant donné leur accord écrit, noms/photos] | Sanity, type `talent` | Le roster public de la page Talent |
| [À FOURNIR : SIRET] | `siret` | Ligne SIRET des mentions légales |

## À décider

| Décision | Où l'appliquer | En attendant |
|---|---|---|
| [À DÉCIDER : « à partir de » par offre] | `startingPrices`, clé `"division.service"`, ex. `"creative.campaign"` | Aucun prix par offre ; les fourchettes du formulaire Brief servent de repère |
| [À DÉCIDER : e-mail au nom de domaine, ex. contact@weblack.fr] | `CONTACT_EMAIL`, une seule ligne ; la destination serveur se règle à part avec `BUSINESS_INQUIRY_NOTIFY_EMAIL` | weblackconsulting@gmail.com |
| [À DÉCIDER : lien entre les deux maisons oui/non] | Page À propos | Aucune mention de l'autre maison sur le site |
| [à confirmer, défaut 6] : seuil des filtres du Showroom | `SHOWROOM_FILTERS_FROM` | Ni recherche, ni filtres, ni tri sous 6 références |
