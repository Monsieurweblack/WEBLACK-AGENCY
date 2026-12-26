import type { APIRoute, GetStaticPaths } from "astro";
import { getHomeVideo } from "../../lib/content";

/** Copie sur weblack.fr, à la compilation, des vidéos téléversées dans Sanity (rubrique « Vidéo d'accueil »). */
export const getStaticPaths: GetStaticPaths = async () => {
  const video = await getHomeVideo();
  if (!video) return [];
  const files = new Map([video.desktop, video.mobile].map((file) => [file.name, file.source]));
  return [...files].map(([file, source]) => ({ params: { file }, props: { source } }));
};

export const GET: APIRoute = async ({ props }) => {
  const response = await fetch(props.source as string);
  // Compilation interrompue : la version déjà en ligne reste en place, plutôt qu'un accueil sans film.
  if (!response.ok) throw new Error(`Vidéo d'accueil illisible dans Sanity (${response.status})`);
  return new Response(await response.arrayBuffer(), { headers: { "Content-Type": "video/mp4" } });
};
