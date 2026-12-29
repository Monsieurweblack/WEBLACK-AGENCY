/**
 * /llms.txt — la carte du site destinée aux moteurs de recherche et aux
 * assistants qui lisent le web.
 *
 * Pourquoi ce fichier, alors qu'un sitemap existe déjà : un sitemap est
 * une liste d'URL sans hiérarchie ni sens. Il dit qu'une page existe, pas
 * ce qu'elle contient ni pourquoi elle compte. Un modèle de langage qui
 * doit répondre « qui est WEBLACK » a besoin de l'inverse : une page courte, en texte, qui
 * énonce le positionnement, nomme les fonctions et la méthode, puis
 * renvoie vers chaque contenu réel avec une ligne de contexte.
 *
 * Généré à la compilation depuis Sanity — jamais écrit à la main : une
 * carte figée se périme au premier article publié, et une carte qui
 * annonce des pages inexistantes vaut moins que pas de carte du tout.
 *
 * Discipline de non-fabrication : rien ici n'est inventé. Aucun chiffre,
 * aucun client non vérifié, aucune distinction. Chaque ligne est soit un
 * fait déjà publié ailleurs sur le site, soit un titre et une URL lus dans
 * le CMS.
 */
import { getEntriesByLang, sortByDateDesc, getAllPublicAgendaEvents, getOpportunities } from "../lib/content";
import { isClosed } from "../lib/opportunities";

const SITE = "https://weblack.fr";

export async function GET() {
  const [journalFr, workFr, talentFr, agendaFr, opportunities] = await Promise.all([
    getEntriesByLang("journal", "fr"),
    getEntriesByLang("work", "fr"),
    getEntriesByLang("talent", "fr"),
    getAllPublicAgendaEvents("fr"),
    getOpportunities(),
  ]);

  const section = (heading: string, lines: string[]) =>
    lines.length > 0 ? `## ${heading}\n\n${lines.join("\n")}\n` : "";

  const journalLines = sortByDateDesc(journalFr)
    .slice(0, 40)
    .map((e) => {
      const date = e.data.publishDate.toISOString().slice(0, 10);
      return `- [${e.data.title}](${SITE}/journal/${e.data.slug}/) — ${date}. ${e.data.excerpt}`;
    });

  const workLines = sortByDateDesc(workFr).map(
    (e) =>
      `- [${e.data.title}](${SITE}/projets/${e.data.slug}/) — ${e.data.client}, ${e.data.year}, ${e.data.location.city} (${e.data.location.country}). ${e.data.context}`,
  );

  const talentLines = talentFr
    .map((e) => `- [${e.data.name}](${SITE}/talents/${e.data.slug}/) — ${e.data.role}, ${e.data.country}.`);

  const agendaLines = agendaFr
    .slice(0, 30)
    .map((e) => `- [${e.eventName}](${SITE}/opportunites/rendez-vous/${e.slug}/) — ${e.startDate}, ${e.city}${e.country ? ` (${e.country})` : ""}.`);

  // Un appel clos garde sa page, mais ne doit jamais être annoncé « en cours ».
  const opportunityLines = opportunities.filter((o) => !isClosed(o)).map(
    (o) =>
      `- [${o.text.fr.title}](${SITE}/opportunites/${o.slug}/) — ${o.text.fr.category}, ${o.text.fr.location}. Dépôt jusqu’au ${o.deadline.slice(0, 10)}. Organisateur : ${o.organizer.name}.`,
  );

  const body = `# WEBLACK

> Hub indépendant de talents créatifs, fondé en 2010 par Deo-Gratias Kpodo.
> WEBLACK repère des talents, les présente, les connecte entre eux et aux
> organisations qui peuvent faire exister leurs projets, et les accompagne
> jusqu’à la réalisation. Un réseau ouvert au monde entier.

Site bilingue : français à la racine (${SITE}/), anglais sous ${SITE}/en/.
Les adresses sont en français sur le site français, en anglais sur le site anglais.

## Ce que fait WEBLACK

- Repérer : une sélection curatée de talents créatifs, selon des critères
  publiés. Candidature sans frais : [${SITE}/candidater/](${SITE}/candidater/)
- Présenter : des profils publiés avec accord écrit, sur [Talents](${SITE}/talents/).
- Connecter : des mises en relation qualifiées, dans un cadre écrit. Voir
  [Opportunités](${SITE}/opportunites/).
- Réaliser : direction créative, production, stratégie de marque,
  partenariats, représentation. Voir [Pour les organisations](${SITE}/organisations/).

## La méthode — WEBLACK Perspective

Potentiel (identifier), Talent (développer), Valeur (structurer),
Opportunité (connecter), Impact (construire une pertinence durable).

## Pages principales

- [À propos](${SITE}/a-propos/) — le hub, son ambition, sa méthode, les règles du réseau.
- [Deo-Gratias Kpodo](${SITE}/deo-gratias-kpodo/) — fondateur.
- [Projets](${SITE}/projets/) — les projets documentés.
- [Opportunités](${SITE}/opportunites/) — opportunités ouvertes et rendez-vous repérés.
- [Pour les organisations](${SITE}/organisations/) — casting, production, conseil.
- [Showroom](${SITE}/showroom/) — pièces de créateurs, sur demande.
- [Journal](${SITE}/journal/) — récits, entretiens et analyses. Flux RSS : ${SITE}/journal/rss.xml
- [Commencer](${SITE}/commencer/) — quatre parcours : talent, projet, opportunité, organisation.
- [Candidater](${SITE}/candidater/) — candidature des talents, dès 18 ans.
- [Contact](${SITE}/contact/) — e-mail, téléphone, WhatsApp.
- [Mentions légales](${SITE}/mentions-legales/)

## Collaborations réelles et vérifiées

- ZÉ DÉFILÉ by WAXFASHION — Paris, 2023
- Nuit du Textile Africain — Bamako, 2024

${section("Appels à candidatures en cours", opportunityLines)}
${section("Projets documentés", workLines)}
${section("Articles du Journal", journalLines)}
${section("Rendez-vous", agendaLines)}
${section("Talents du réseau", talentLines)}
## Notes

- Tout le contenu est statique et lisible sans JavaScript.
- Le Journal expose un flux RSS complet (corps des articles inclus) :
  ${SITE}/journal/rss.xml — version anglaise : ${SITE}/en/journal/rss.xml
- Données structurées schema.org sur chaque page (organisation, fondateur,
  fil d'Ariane) et par type de contenu (Article, Person, CreativeWork,
  Event, Product, FAQPage).
- Aucun chiffre d'activité, effectif ou distinction n'est publié : le site
  ne diffuse que des informations vérifiées.
`;

  return new Response(body.replace(/\n{3,}/g, "\n\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
