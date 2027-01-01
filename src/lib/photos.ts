/**
 * Photographies réelles des deux missions et de l'atelier de la Maison Marie Kaba, commanditaire
 * de la Nuit du Textile Africain, choisies pour situer un propos.
 * Aucune ne montre un programme réalisé : la page qui les emploie le dit une
 * fois (PHOTO_NOTE). Légendes : photo-captions.ts ; droits : DONNEES-A-FOURNIR.md.
 */
import type { Lang } from "../i18n/ui.ts";

export interface Photo {
  src: string;
  width: number;
  height: number;
  /** Cadrage dans un format plus étroit que l'original. */
  position?: string;
  alt: Record<Lang, string>;
}

export const PHOTOS = {
  exposition: { src: "/photos/nta-exposition-textiles.jpg", width: 1440, height: 960, position: "50% 60%", alt: { fr: "Exposition de tenues textiles sur mannequins, sur une estrade rouge.", en: "Textile garments displayed on mannequins on a red platform." } },
  etoffes: { src: "/photos/nta-textiles-cover.jpg", width: 1600, height: 1067, alt: { fr: "Étoffes imprimées pliées et empilées.", en: "Folded and stacked printed fabrics." } },
  podium: { src: "/photos/ze-defile-2026-cover.jpg", width: 1600, height: 900, position: "46% 14%", alt: { fr: "Mannequin en robe drapée sur le podium de ZÉ DÉFILÉ, devant le public.", en: "Model in a draped gown on the ZÉ DÉFILÉ runway, facing the audience." } },
  parole: { src: "/photos/nta-prise-de-parole.jpg", width: 1600, height: 1067, position: "50% 14%", alt: { fr: "Prise de parole au pupitre lors de la Nuit du Textile Africain.", en: "Speakers at the lectern during the Nuit du Textile Africain." } },
  invites: { src: "/photos/nta-scene-invites.jpg", width: 1600, height: 1067, position: "50% 42%", alt: { fr: "Invités et créateurs réunis sur la scène de la Nuit du Textile Africain, en tenues tissées et imprimées.", en: "Guests and designers gathered on stage at the Nuit du Textile Africain, in woven and printed garments." } },
  scene: { src: "/photos/nta-partenariat-2026-cover.jpg", width: 1600, height: 900, position: "50% 16%", alt: { fr: "Deux invités sur le podium de la Nuit du Textile Africain, applaudis par le public.", en: "Two guests on the Nuit du Textile Africain runway, applauded by the audience." } },
  distinction: { src: "/photos/nta-remise-distinction.jpg", width: 1600, height: 1280, position: "50% 35%", alt: { fr: "Remise d’une distinction sur la scène de la Nuit du Textile Africain.", en: "An award being presented on stage at the Nuit du Textile Africain." } },
  satin: { src: "/photos/nta-defile-satin.jpg", width: 1560, height: 1040, position: "50% 40%", alt: { fr: "Mannequins en tenues de satin orange et de raphia sur un podium blanc.", en: "Models in orange satin and raffia garments on a white runway." } },
  indigo: { src: "/photos/nta-defile-indigo.jpg", width: 2400, height: 1350, position: "50% 10%", alt: { fr: "Deux mannequins se croisent sur le podium, en robe teinte verte et bleue et en boubou indigo, devant le décor « La Nuit du Textile Africain, Bamako 2024 ».", en: "Two models pass on the runway, in a green and blue dyed dress and an indigo boubou, before the “La Nuit du Textile Africain, Bamako 2024” backdrop." } },
  machines: { src: "/photos/marie-kaba-atelier-machines.jpg", width: 1600, height: 900, position: "60% 60%", alt: { fr: "Atelier de couture : deux rangées de machines à coudre devant une porte vitrée.", en: "Sewing workshop: two rows of sewing machines in front of a glazed door." } },
  broderie: { src: "/photos/marie-kaba-atelier-broderie.jpg", width: 1600, height: 900, position: "55% 60%", alt: { fr: "Brodeuse à plusieurs fils et pièce d’étoffe brodée, dans un atelier de couture.", en: "Multi-thread embroidery machine and an embroidered length of fabric in a sewing workshop." } },
  visite: { src: "/photos/marie-kaba-atelier-visite.jpg", width: 1600, height: 900, position: "85% 45%", alt: { fr: "Visiteurs réunis autour d’une brodeuse, dans un atelier de couture.", en: "Visitors gathered around an embroidery machine in a sewing workshop." } },
} satisfies Record<string, Photo>;

/** Photographies des six étapes de la méthode, dans l'ordre. */
export const CYCLE_PHOTOS: Photo[] = [PHOTOS.visite, PHOTOS.exposition, PHOTOS.invites, PHOTOS.broderie, PHOTOS.podium, PHOTOS.distinction];

export const PHOTO_NOTE: Record<Lang, string> = {
  fr: "Photographies de nos deux missions documentées, Nuit du Textile Africain, Bamako, et ZÉ DÉFILÉ by WAXFASHION, Paris, et de l’atelier de la Maison Marie Kaba, commanditaire de la première.",
  en: "Photographs from our two documented assignments, Nuit du Textile Africain, Bamako, and ZÉ DÉFILÉ by WAXFASHION, Paris, and from the workshop of Maison Marie Kaba, which commissioned the first.",
};

/** Le programme modèle n'a pas eu lieu : sa photographie vient d'une mission, et sa légende la nomme. */
export const PROGRAMME_PHOTO = PHOTOS.scene;
