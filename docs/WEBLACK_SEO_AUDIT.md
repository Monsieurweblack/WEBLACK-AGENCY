# Audit SEO

| Point | État après refonte |
|---|---|
| Titres et descriptions | Uniques, rédigés pour chaque page et chaque langue |
| Adresses canoniques et `hreflang` | Présentes ; français, anglais et `x-default` |
| Plan du site | 122 adresses, 84 datées ; pages internes et `noindex` exclues |
| Robots | Inchangé. Le blocage des robots d'entraînement IA reste votre choix précédent |
| Données structurées | Organization, WebSite, BreadcrumbList partout ; Service sur les expertises ; Article, Person, CreativeWork, Event selon le contenu |
| Partage | Nouvelles images Open Graph, une par langue |
| `llms.txt`, flux RSS | Réécrits selon le nouveau positionnement |
| Liens | 129 pages, 6 552 liens internes, aucun lien mort |

## Redirections

184 règles, sans chaîne, boucle ni doublon (testé). Toutes permanentes (301).

| Ancienne adresse | Nouvelle |
|---|---|
| `/organisations/`, `/creatif/`, `/consulting/` | `/expertises/` |
| `/commencer/` | `/contact/` |
| `/commencer/projet/`, `/brief/` | `/contact/?category=commission` |
| `/commencer/organisation/` | `/contact/?category=partnership` |
| `/commencer/opportunite/` | `/contact/?category=general` |
| Équivalents anglais | `/en/what-we-do/`, `/en/contact/` |

Conservées sans changement d'adresse : Journal, références, talents, opportunités, candidature, Showroom, fondateur.

À prévoir : un temps de réindexation, et une variation possible sur les requêtes liées aux talents, qui ne sont plus le sujet principal du site.
