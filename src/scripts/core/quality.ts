/**
 * Adapte la définition au temps de trame réel, mesuré pendant le mouvement
 * seulement. La mesure prime sur toute détection d'appareil. En mouvement,
 * l'image perd en définition ; à l'arrêt, elle la retrouve.
 */
export interface Quality {
  /** Indice dans ECHELLES ; -1 = renoncer, retour à l'image fixe. */
  level: number;
  bad: number;
}

/** Densité de pixels à l'arrêt, plafonnée. */
export const DENSITE = { complete: 1.75, legere: 1.25 } as const;
/** Part de cette densité conservée pendant le mouvement. */
export const ECHELLES = [1, 0.8, 0.62, 0.5, 0.4] as const;
/** Médiane de trame acceptable, en ms : ~50 i/s sur ordinateur, ~30 sur mobile. */
export const SEUIL = { complete: 20, legere: 30 } as const;

export function median(values: readonly number[]): number {
  const s = [...values].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)]! : 0;
}

export function nextQuality(q: Quality, frameMs: number, mode: "complete" | "legere"): Quality {
  if (frameMs <= SEUIL[mode]) return { level: q.level, bad: 0 };
  // Une mauvaise fenêtre peut venir d'ailleurs (autre onglet, chargement) : deux de suite décident.
  if (q.bad === 0 && frameMs < SEUIL[mode] * 2) return { level: q.level, bad: 1 };
  // Très en retard : deux paliers d'un coup, plutôt que plusieurs secondes de saccades.
  const pas = frameMs > SEUIL[mode] * 2 ? 2 : 1;
  if (q.level < ECHELLES.length - 1) return { level: Math.min(ECHELLES.length - 1, q.level + pas), bad: 0 };
  // Dernier palier : on ne renonce que si le mouvement est réellement saccadé.
  return frameMs > 45 ? { level: -1, bad: 0 } : { level: q.level, bad: 0 };
}
