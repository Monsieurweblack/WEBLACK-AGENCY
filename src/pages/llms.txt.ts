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
import { CYCLE, PERSPECTIVE, PROGRAMME } from "../lib/programme";
import { OFFERS, OFFER_ROUTES } from "../lib/formats";
import { SERVICES } from "../lib/services";
import { localizedPath } from "../i18n/utils";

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

> Opérateur de programmes pour les industries créatives, structure indépendante
> fondée en 2010 par Deo-Gratias Kpodo. WEBLACK conçoit, coordonne et met en
> œuvre des programmes de développement pour la mode, le design et l’artisanat.

Site bilingue : français à la racine (${SITE}/), anglais sous ${SITE}/en/.
Les adresses sont en français sur le site français, en anglais sur le site anglais.

## Ce que fait WEBLACK

${SERVICES.fr.map((service) => `- [${service.name}](${SITE}${localizedPath("fr", service.route)}) — ${service.summary}`).join("\n")}

## Offres

Cinq formats de mission proposés aux institutions :

${OFFERS.fr.map((offer) => `- [${offer.name}](${SITE}${localizedPath("fr", OFFER_ROUTES[offer.key])}) — ${offer.summary}`).join("\n")}

Clients : fondations privées, institutions culturelles, agences de coopération et
de développement, organisations internationales, institutions publiques.
Bénéficiaires : créateurs de mode, designers, marques émergentes, artisans,
ateliers et PME créatives. Clients et bénéficiaires sont distincts.
Zone : base en France ; Afrique de l’Ouest francophone, première région
d’intervention. WEBLACK est une entreprise de services, ni une ONG, ni un
distributeur de subventions.

## Programme pilote proposé

- [${PROGRAMME.fr.name}](${SITE}/programmes/creative-enterprise-programme/) — ${PROGRAMME.fr.status}. ${PROGRAMME.fr.statusText}

## La méthode

${CYCLE.fr.map((step, index) => `${index + 1}. ${step.title}. ${step.body}`).join("\n")}

La Perspective WEBLACK oriente les décisions à chaque moment :

${PERSPECTIVE.fr.map((item) => `- ${item.title} (${item.stage.toLowerCase()}) : ${item.body}`).join("\n")}

## Pages principales

- [À propos](${SITE}/a-propos/) — mission, vision, fonctionnement, experts, direction.
- [Deo-Gratias Kpodo](${SITE}/deo-gratias-kpodo/) — fondateur.
- [Expertises](${SITE}/expertises/) — les quatre expertises.
- [Programmes](${SITE}/programmes/) — la méthode et le programme pilote.
- [Dossier de capacité](${SITE}/dossier-de-capacite/) — dossier, note conceptuelle et présentation, en PDF.
- [Impact et analyses](${SITE}/impact/) — suivi et évaluation ; aucun résultat de programme publié à ce jour.
- [Références](${SITE}/projets/) — missions de conseil et de communication documentées.
- [Appels et rendez-vous](${SITE}/opportunites/) — appels à candidatures ouverts, s’il y en a, et rendez-vous professionnels repérés.
- [Journal](${SITE}/journal/) — analyses et reportages. Flux RSS : ${SITE}/journal/rss.xml
- [Entreprises et talents](${SITE}/talents/) — registre privé, secondaire, distinct des programmes.
- [Candidater](${SITE}/candidater/) — candidature des talents, dès 18 ans.
- [Contact](${SITE}/contact/) — partenariat institutionnel, commande de programme, candidature d’expert, presse, question générale.
- [Mentions légales](${SITE}/mentions-legales/)

## Références vérifiées

Missions de conseil et de communication, antérieures au modèle d’opérateur :

- ZÉ DÉFILÉ by WAXFASHION — Paris, 2023
- Nuit du Textile Africain — Bamako, 2024

${section("Appels à candidatures en cours", opportunityLines)}
${section("Références documentées", workLines)}
${section("Articles du Journal", journalLines)}
${section("Rendez-vous", agendaLines)}
${section("Registre de talents", talentLines)}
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
