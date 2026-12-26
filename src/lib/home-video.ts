/**
 * Vidéo d'accueil saisie dans Sanity (singleton « homeVideo »). Le fichier
 * est recopié sur weblack.fr à la compilation (pages/videos/[file].mp4.ts) :
 * même domaine que le reste du site, aucun appel à Sanity par visite.
 * Incomplète, désactivée ou invalide : undefined, et l'accueil garde la
 * vidéo intégrée au code.
 */
export const HOME_VIDEO_PROJECTION = `{
  active, altFr, altEn, captionFr, captionEn,
  "video": video.asset->{url, sha1hash, mimeType, size},
  "videoMobile": videoMobile.asset->{url, sha1hash, mimeType, size},
  "poster": poster{hotspot, "asset": asset->{url, "width": metadata.dimensions.width, "height": metadata.dimensions.height}}
}`;

/** L'hébergeur refuse tout fichier de plus de 25 Mo ; le Studio plafonne à 12. */
const MAX_SIZE = 12 * 1024 * 1024;

export interface HomeVideoFile {
  /** Nom publié, tiré du contenu : il change avec le fichier, le cache peut donc être définitif. */
  name: string;
  source: string;
}

export interface HomeVideo {
  desktop: HomeVideoFile;
  mobile: HomeVideoFile;
  poster: { src: string; width: number; height: number; position: string };
  alt: { fr: string; en: string };
  caption: { fr?: string; en?: string };
}

const text = (value: unknown): string | undefined => (typeof value === "string" && value.trim() ? value.trim() : undefined);

function file(raw: any): HomeVideoFile | undefined {
  if (raw?.mimeType !== "video/mp4" || !(raw.size > 0 && raw.size <= MAX_SIZE)) return undefined;
  if (!/^https:\/\/cdn\.sanity\.io\/files\//.test(raw.url ?? "") || !/^[0-9a-f]{16,}$/.test(raw.sha1hash ?? "")) return undefined;
  return { name: raw.sha1hash.slice(0, 16), source: raw.url };
}

export function normalizeHomeVideo(raw: any): HomeVideo | undefined {
  if (!raw || raw.active === false) return undefined;
  const desktop = file(raw.video);
  const image = raw.poster?.asset;
  const altFr = text(raw.altFr);
  const altEn = text(raw.altEn);
  if (!desktop || !image?.url || !image.width || !image.height || !altFr || !altEn) return undefined;
  const { x = 0.5, y = 0.5 } = raw.poster.hotspot ?? {};
  return {
    desktop,
    mobile: file(raw.videoMobile) ?? desktop,
    poster: { src: image.url, width: image.width, height: image.height, position: `${Math.round(x * 100)}% ${Math.round(y * 100)}%` },
    alt: { fr: altFr, en: altEn },
    caption: { fr: text(raw.captionFr), en: text(raw.captionEn) ?? text(raw.captionFr) },
  };
}

export const homeVideoUrl = (video: HomeVideoFile): string => `/videos/${video.name}.mp4`;
