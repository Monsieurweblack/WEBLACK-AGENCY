/** Jetons de mouvement côté script : mêmes courbes que motion.css et --ease-signature (base.css). */
export const SIGNATURE_EASING = "cubic-bezier(0.16, 1, 0.3, 1)";
export const REVEAL_DURATION_MS = 800;

/** Fondu montant des blocs. */
export const revealKeyframes: Keyframe[] = [
  { opacity: 0, transform: "translateY(28px)" },
  { opacity: 1, transform: "none" },
];

/** Titre levé de sous sa ligne. Bornes négatives : accents et jambages ne sont jamais rognés. */
export const titleKeyframes: Keyframe[] = [
  { clipPath: "inset(-20% -5% 100% -5%)", transform: "translateY(45%)" },
  { clipPath: "inset(-20% -5% -25% -5%)", transform: "none" },
];
