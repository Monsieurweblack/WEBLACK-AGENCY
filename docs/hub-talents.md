# Hub de talents — données et publication

> Positionnement remplacé le 31 décembre 2026 par « opérateur de programmes » (`docs/WEBLACK_REDESIGN_FINAL_REPORT.md`). `/commencer/` et `/organisations/` n'existent plus ; les champs du Studio et la candidature décrits ici restent valables.

Le site ne publie rien par défaut. Les champs ci-dessous sont déjà lus par `src/lib/content.ts` ; ils restent **à ajouter au Studio** (dépôt `WEBLACK-STUDIO`). Tant qu'ils n'existent pas, le site affiche les états vides.

## `talent` — profil du réseau

Paraît si, et seulement si, `status` vaut `active` **et** `consentDate` est renseignée et passée (`src/lib/talents.ts`).

| Champ | Type | Rôle |
|---|---|---|
| `consentDate` | date | Date de l'accord écrit de publication. Obligatoire pour paraître |
| `city` | texte | Ville |
| `languages` | liste de codes ISO 639 (`fr`, `en`…) | Langues |
| `availability` | `available`, `soon`, `unavailable` | Disponibilité, précisée par `availabilityNote` |
| `seeking` / `seekingNote` | codes `SEEKING` / texte | Ce que la personne cherche |
| `offering` / `offeringNote` | codes `OFFERING` / texte | Ce qu'elle peut offrir |
| `links` | liste `{ label, url }` | Liens professionnels |
| `contactEmail` / `contactConsentDate` | e-mail / date | Adresse publique, seulement avec cet accord distinct et daté |

Les codes sont définis dans `functions/lib/inquiryOptions.ts`. Un code inconnu est ignoré.

## `opportunity`

`kind` : `call`, `casting`, `residency`, `commission`, `collaboration`, `mentoring`, `venue` ou `other`. L'échéance ferme l'annonce sans nouvelle publication (`functions/lib/opportunities.ts`).

## `work`

`openCallText` et `openCallUntil` : ce que le projet cherche, et jusqu'à quand.

## Demandes reçues

`/commencer/` a quatre intentions. Le talent dépose une candidature (table `applications`) ; projet, opportunité et organisation arrivent dans `business_inquiries`, distinguées par `intent`, leurs réponses dans `details`. Chaque envoi produit une référence, une notification interne et un accusé de réception. L'administration filtre par intention. Une opportunité proposée n'est jamais publiée automatiquement : l'équipe l'examine, puis la saisit dans le Studio.

## Mise en ligne

Appliquer `migrations/0012_hub_intents.sql` **avant** le code (voir `DEPLOYMENT.md`).
