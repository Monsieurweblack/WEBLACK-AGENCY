/**
 * Le W du logo, en volume. Les quatre contours sont relevés au pixel sur
 * weblack-icon-gold-1024.png et seulement mis à l'échelle : vu de face,
 * pièces fermées, c'est le logo. Ne pas retoucher ces points.
 */
export type Point = [number, number];

export const TRACE = {
  barre: [[94, 371], [266, 371], [410.4, 700.9], [307.8, 847.4]],
  grande: [[192.4, 107], [377.5, 107], [623.9, 672.6], [517.2, 834.2]],
  triangle: [[544.8, 358], [657.3, 358], [592.6, 463.5]],
  oblique: [[972.6, 209], [992, 209], [529, 912], [504, 912]],
} satisfies Record<string, Point[]>;
