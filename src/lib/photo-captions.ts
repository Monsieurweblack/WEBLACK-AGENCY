/**
 * Légendes des photographies : sujet, lieu, année. L'année n'apparaît que si elle est établie
 * (décor « 2024 » visible sur le défilé de Bamako, affiche du 8 avril 2023 à Paris) ; les autres
 * attendent une confirmation (DONNEES-A-FOURNIR.md).
 */
import type { Lang } from "../i18n/utils";

type Caption = Record<Lang, string>;
const NTA = "Nuit du Textile Africain, Bamako";
const ZE = "ZÉ DÉFILÉ by WAXFASHION, Paris";

const MK = "Maison Marie Kaba, Bamako";

const CAPTIONS: Record<string, Caption> = {
  "nta-defile-satin": { fr: `Défilé, ${NTA}, 2024`, en: `Runway show, ${NTA}, 2024` },
  "nta-defile-indigo": { fr: `Défilé, ${NTA}, 2024`, en: `Runway show, ${NTA}, 2024` },
  "nta-exposition-textiles": { fr: `Exposition de tenues, ${NTA}`, en: `Garment display, ${NTA}` },
  "nta-textiles-cover": { fr: `Étoffes imprimées, ${NTA}`, en: `Printed fabrics, ${NTA}` },
  "nta-prise-de-parole": { fr: `Prise de parole, ${NTA}`, en: `Address, ${NTA}` },
  "nta-remise-distinction": { fr: `Remise d’une distinction, ${NTA}`, en: `Award presentation, ${NTA}` },
  "nta-scene-invites": { fr: `Invités sur scène, ${NTA}`, en: `Guests on stage, ${NTA}` },
  "nta-partenariat-2026-cover": { fr: `Sur scène, ${NTA}`, en: `On stage, ${NTA}` },
  "marie-kaba-atelier-machines": { fr: `Atelier de couture, ${MK}`, en: `Sewing workshop, ${MK}` },
  "marie-kaba-atelier-broderie": { fr: `Brodeuse de l’atelier, ${MK}`, en: `Embroidery machine in the workshop, ${MK}` },
  "marie-kaba-atelier-visite": { fr: `Visite de l’atelier, ${MK}`, en: `Workshop visit, ${MK}` },
  "ze-defile-2026-cover": { fr: `Sur le podium, ${ZE}`, en: `On the runway, ${ZE}` },
  "ze-defile-by-waxfashion-gallery-1": { fr: `Prise de parole, ${ZE}, 2023`, en: `On-stage address, ${ZE}, 2023` },
  "founder-ze-defile-stage": { fr: `Deo-Gratias Kpodo sur scène, ${ZE}`, en: `Deo-Gratias Kpodo on stage, ${ZE}` },
  "founder-portrait-bw": { fr: "Deo-Gratias Kpodo, fondateur de WEBLACK", en: "Deo-Gratias Kpodo, founder of WEBLACK" },
  "founder-deo-gratias-kpodo": { fr: "Deo-Gratias Kpodo, fondateur de WEBLACK", en: "Deo-Gratias Kpodo, founder of WEBLACK" },
};

export function photoCaption(url: string, lang: Lang): string | undefined {
  const name = url.split("/").pop()?.replace(/\.\w+$/, "");
  return name ? CAPTIONS[name]?.[lang] : undefined;
}

/** Photographie dominée par l'affiche de l'événement : montrée en vignette documentaire, cadrée sur la personne. */
export const isPosterPhoto = (url: string) => url.includes("ze-defile-by-waxfashion-gallery-1");
