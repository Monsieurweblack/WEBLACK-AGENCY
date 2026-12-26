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

export function readSignals(): Signals {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  let webgl2 = false;
  let renderer = "";
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (gl) {
      webgl2 = true;
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch {
    webgl2 = false;
  }
  return {
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: nav.connection?.saveData === true,
    webgl2,
    renderer,
    coarsePointer: matchMedia("(pointer: coarse)").matches,
    width: innerWidth,
    memory: nav.deviceMemory,
    cores: nav.hardwareConcurrency,
  };
}
