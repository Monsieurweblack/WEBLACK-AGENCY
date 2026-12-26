/**
 * La partition : une progression (0 = premier chapitre, 1 = deuxième, …)
 * devient une pose complète. Fonctions pures, sans Three.js ni DOM.
 */
type Vec3 = readonly [number, number, number];

export interface Pose {
  /** Ouvertures du bloc, de 0 à 1. */
  split: number;
  talent: number;
  crea: number;
  cons: number;
  rot: number;
  cam: Vec3;
  look: Vec3;
  fov: number;
  key: Vec3;
  keyPower: number;
  rim: Vec3;
  rimPower: number;
  top: Vec3;
  topPower: number;
}

const base: Pose = {
  split: 0, talent: 0, crea: 0, cons: 0,
  rot: 0.4, cam: [-0.6, 1.5, 24.5], look: [-3.2, 2.7, 0], fov: 20,
  key: [-10, 8, -3.5], keyPower: 150,
  rim: [9, 9, -6], rimPower: 260,
  top: [-5, 7, 9], topPower: 340,
};

/** Fermé, ouvert, Talent, Créatif, Consulting. */
export const PAYSAGE: readonly Pose[] = [
  base,
  { ...base, split: 1, rot: 0.5 },
  { ...base, split: 0.7, talent: 1, rot: 0.6, cam: [-1.6, 1.5, 15], look: [2.25, 3, 0], fov: 21 },
  { ...base, split: -0.6, crea: 1, rot: -0.42, cam: [1, 1.6, 24.5], look: [-3.2, 2.7, 0], fov: 20, rimPower: 130, topPower: 40 },
  { ...base, split: 0.25, cons: 1, rot: 0.4, cam: [-0.2, 1.5, 24.5], look: [-3.2, 2.7, 0], fov: 20 },
];

/** Cadrages en hauteur. La scène mobile joue les deux premiers ; les suivants servent aux images fixes. */
export const PORTRAIT: readonly Pose[] = [
  { ...base, cam: [0, 1.5, 44], look: [0, 1.2, 0] },
  { ...base, split: 0.8, rot: 0.42, cam: [0, 1.5, 45], look: [0.1, 1.1, 0] },
  { ...PAYSAGE[2]!, cam: [-1.2, 1.5, 24], look: [-0.3, 1.6, 0], fov: 22 },
  { ...PAYSAGE[3]!, cam: [1, 1.6, 44], look: [0, 1.2, 0] },
  { ...PAYSAGE[4]!, cam: [0, 1.5, 44], look: [0, 1.2, 0] },
];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Chaque chapitre tient la pose avant de partir : le mouvement occupe le milieu du trajet. */
export function hold(t: number, repos = 0.18): number {
  const x = clamp01((t - repos) / (1 - 2 * repos));
  return x * x * (3 - 2 * x);
}

const mix = (a: number, b: number, t: number) => a * (1 - t) + b * t;

export function poseAt(partition: readonly Pose[], progress: number): Pose {
  const last = partition.length - 1;
  const p = Math.min(last, Math.max(0, progress));
  const i = Math.min(last - 1, Math.floor(p));
  const from = partition[i]!;
  const to = partition[i + 1]!;
  const t = hold(p - i);
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(from) as (keyof Pose)[]) {
    const a = from[k];
    const b = to[k];
    out[k] = typeof a === "number" ? mix(a, b as number, t) : (a as Vec3).map((v, n) => mix(v, (b as Vec3)[n]!, t));
  }
  return out as unknown as Pose;
}

/**
 * Cadre nettement plus étroit que le 16:9 de référence : le bloc, à droite ou à gauche
 * du texte, sortirait de l’image. On recule et on recentre d’autant. Jusqu’à 3:2
 * rien ne bouge : la scène recouvre l’image fixe au pixel près.
 */
export function fitAspect(pose: Pose, aspect: number): Pose {
  if (aspect >= 1.5) return pose;
  const k = Math.max(0.55, aspect / 1.5);
  const recul = 1 + (1 - k) * 0.55;
  const cam = pose.look.map((l, i) => l + (pose.cam[i]! - l) * recul) as unknown as Vec3;
  return { ...pose, look: [pose.look[0] * k, pose.look[1], pose.look[2]], cam: [cam[0], pose.cam[1], cam[2]] };
}
