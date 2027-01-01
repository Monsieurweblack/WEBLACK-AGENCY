import type { Lang } from "../i18n/utils";

/**
 * Biographie courte du fondateur : faits établis seulement. Le parcours
 * détaillé (dates, maisons, événements) et la citation retirés de l'ancienne
 * version attendent des preuves ou une validation (DONNEES-A-FOURNIR.md).
 */
export interface FounderBioPhoto {
  src: string;
  /** Dimensions du fichier : la boîte est réservée avant l'arrivée de l'image. */
  width: number;
  height: number;
  alt: string;
  caption: string;
  wide?: boolean;
}

export interface FounderBio {
  paragraphs: string[];
  photos: FounderBioPhoto[];
}

export const founderBio: Record<Lang, FounderBio> = {
  fr: {
    paragraphs: [
      "Deo-Gratias Kpodo fonde WEBLACK en 2010 et en assure la direction. Entrepreneur et stratège en communication, il a construit son parcours entre maisons de mode, événements et acteurs culturels, en Europe et en Afrique.",
      "Deux missions documentées en témoignent : le conseil en stratégie de communication et la direction éditoriale de ZÉ DÉFILÉ by WAXFASHION, à Paris, et le conseil stratégique de la Nuit du Textile Africain, à Bamako.",
      "Il oriente aujourd’hui la structure vers la conception et la conduite de programmes pour la mode, le design et l’artisanat.",
    ],
    photos: [
      { src: "/photos/founder-portrait-bw.jpg", width: 1100, height: 1100, alt: "Portrait de Deo-Gratias Kpodo.", caption: "Deo-Gratias Kpodo, fondateur de WEBLACK" },
      { src: "/photos/founder-ze-defile-stage.jpg", width: 1400, height: 933, alt: "Deo-Gratias Kpodo sur scène lors de ZÉ DÉFILÉ by WAXFASHION, à Paris.", caption: "ZÉ DÉFILÉ by WAXFASHION, Paris", wide: true },
    ],
  },
  en: {
    paragraphs: [
      "Deo-Gratias Kpodo founded WEBLACK in 2010 and leads the company. An entrepreneur and communications strategist, the founder has worked across fashion houses, events and cultural organisations in Europe and Africa.",
      "Two documented assignments show this: communications strategy advisory and editorial direction for ZÉ DÉFILÉ by WAXFASHION in Paris, and strategic advisory for the Nuit du Textile Africain in Bamako.",
      "The company is now directed towards designing and managing programmes for fashion, design and craft.",
    ],
    photos: [
      { src: "/photos/founder-portrait-bw.jpg", width: 1100, height: 1100, alt: "Portrait of Deo-Gratias Kpodo.", caption: "Deo-Gratias Kpodo, founder of WEBLACK" },
      { src: "/photos/founder-ze-defile-stage.jpg", width: 1400, height: 933, alt: "Deo-Gratias Kpodo on stage at ZÉ DÉFILÉ by WAXFASHION in Paris.", caption: "ZÉ DÉFILÉ by WAXFASHION, Paris", wide: true },
    ],
  },
};
