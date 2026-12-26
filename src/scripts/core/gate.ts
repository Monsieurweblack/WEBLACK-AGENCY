/**
 * Décide ce que reçoit un appareil : scène complète, scène légère ou image
 * fixe. Seul module présent au chargement ; Three.js n'arrive que par
 * mount.ts, après l'événement load et au repos du navigateur.
 */
export type Mode = "complete" | "legere" | "affiche";

export interface Signals {
  reducedMotion: boolean;
  saveData: boolean;
  webgl2: boolean;
  /** Nom du moteur graphique, vide si le navigateur le masque. */
  renderer: string;
  coarsePointer: boolean;
  width: number;
  /** Go annoncés ; absent sur Safari et Firefox. */
  memory?: number;
  cores?: number;
}

const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

export function chooseMode(s: Signals): Mode {
  if (s.reducedMotion || s.saveData || !s.webgl2 || SOFTWARE.test(s.renderer)) return "affiche";
  if ((s.memory !== undefined && s.memory < 3) || (s.cores !== undefined && s.cores < 4)) return "affiche";
  if (s.coarsePointer || s.width <= 820) return "legere";
  return "complete";
}

/** Signaux gratuits : aucun contexte graphique n'est ouvert pour les lire. */
function lireAppareil(): Signals {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return {
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: nav.connection?.saveData === true,
    webgl2: "WebGL2RenderingContext" in window,
    renderer: "",
    coarsePointer: matchMedia("(pointer: coarse)").matches,
    width: innerWidth,
    memory: nav.deviceMemory,
    cores: nav.hardwareConcurrency,
  };
}

/**
 * Choisit le mode et, s'il y a une scène, rend le contexte qui a servi à lire
 * le nom du moteur graphique : la scène dessine dedans. En ouvrir un second
 * coûterait plusieurs centaines de millisecondes sur un téléphone lent.
 */
export function preparer(): { mode: Mode; gl?: WebGL2RenderingContext } {
  const signaux = lireAppareil();
  if (chooseMode(signaux) === "affiche") return { mode: "affiche" };
  try {
    const gl = document.createElement("canvas").getContext("webgl2", {
      alpha: true, depth: true, stencil: false, antialias: false, powerPreference: "default", failIfMajorPerformanceCaveat: true,
    });
    if (!gl) return { mode: "affiche" };
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
    const mode = chooseMode({ ...signaux, renderer });
    if (mode !== "affiche") return { mode, gl };
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    // Contexte refusé : l'image fixe reste.
  }
  return { mode: "affiche" };
}
