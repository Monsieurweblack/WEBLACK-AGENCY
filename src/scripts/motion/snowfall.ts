/**
 * Neige saisonnière — Canvas 2D, sans dépendance. Chargé uniquement pendant
 * la saison (voir Snowfall.astro et src/lib/seasonal.ts).
 *
 * La position de chaque flocon est une pure fonction de l'heure : rien n'est
 * accumulé d'une image à l'autre. Deux conséquences voulues — la chute
 * continue là où elle en était quand on change de page, et une reprise après
 * une mise en veille ne provoque aucun saut visible.
 */
import { isSnowSeason } from "../../lib/seasonal";

const STORAGE_KEY = "weblack-snow";
/** Mouvement réduit ou contraste renforcé : aucune neige, donc aucun bouton. */
const CALM_QUERY = "(prefers-reduced-motion: reduce), (prefers-contrast: more), (forced-colors: active)";
const EPOCH = Date.UTC(2026, 11, 1);
const TAU = Math.PI * 2;
/** Plafonne à ~60 images/s sur les écrans 120 Hz. */
const MIN_FRAME_MS = 14;

interface Layer {
  radius: [number, number];
  alpha: [number, number];
  /** Durée d'une chute complète, en secondes. */
  fall: [number, number];
  /** 0 = lointain, 1 = premier plan : amplitude du vent et de la dérive. */
  depth: number;
  sprite: "far" | "near" | "blur";
}

const FAR: Layer = { radius: [1.1, 1.9], alpha: [0.26, 0.5], fall: [44, 64], depth: 0.3, sprite: "far" };
const MID: Layer = { radius: [2, 3.3], alpha: [0.38, 0.68], fall: [27, 38], depth: 0.6, sprite: "near" };
const FRONT: Layer = { radius: [6, 13], alpha: [0.12, 0.24], fall: [16, 23], depth: 1, sprite: "blur" };

const layerOf = (i: number): Layer => (i % 12 === 5 ? FRONT : i % 3 === 1 ? MID : FAR);

/** Pseudo-hasard stable : même flocon, même chute, même canal → même valeur dans [0, 1). */
function hash(i: number, cycle: number, channel: number): number {
  let h = Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(cycle + 1, 0x85ebca77) ^ Math.imul(channel + 1, 0xc2b2ae3d);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const range = ([a, b]: [number, number], t: number) => mix(a, b, t);
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function makeSprite(rgb: string, stops: [number, number][]): HTMLCanvasElement {
  const size = 64;
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = size;
  const ctx = sprite.getContext("2d")!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [at, alpha] of stops) gradient.addColorStop(at, `rgb(${rgb} / ${alpha})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return sprite;
}

/** Blanc froid et argent sur fond noir ; argent plus soutenu sur le thème clair, où le blanc disparaîtrait. */
function makeSprites() {
  const light = document.documentElement.getAttribute("data-theme") === "light";
  const cold = light ? "138 150 164" : "240 245 250";
  const silver = light ? "158 168 180" : "202 210 219";
  const crisp: [number, number][] = [[0, 1], [0.45, 0.85], [1, 0]];
  return {
    far: makeSprite(silver, crisp),
    near: makeSprite(cold, crisp),
    blur: makeSprite(cold, [[0, 0.9], [0.35, 0.6], [0.7, 0.18], [1, 0]]),
  };
}

export function startSnowfall(canvas: HTMLCanvasElement, button: HTMLButtonElement): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const teardown = new AbortController();
  const { signal } = teardown;
  const calm = matchMedia(CALM_QUERY);
  const immersive = canvas.dataset.density === "immersive";

  let sprites = makeSprites();
  let width = 0;
  let height = 0;
  let count = 0;
  let frame = 0;
  let last = 0;
  /** Présence globale de la neige, 0 → 1 : entrées et sorties sont toujours un fondu. */
  let level = 0;
  let typing = false;
  let enabled = true;
  try {
    enabled = localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    /* stockage indisponible : la neige reste active, le bouton agit sur cette page */
  }
  // Première arrivée : la neige s'installe lentement. Page suivante : elle est déjà là.
  let fadeSeconds = 5;
  try {
    if (new URL(document.referrer).origin === location.origin) fadeSeconds = 0.7;
  } catch {
    /* pas de page précédente */
  }

  const wanted = () => enabled && !typing && !calm.matches;

  function resize() {
    // Dimensions CSS de l'élément (100lvh) : la barre d'adresse mobile qui se replie ne le redimensionne pas.
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    // Volontairement 1 pixel de toile par pixel CSS, même sur écran Retina : un flocon est flou par
    // nature, et la surface à repeindre à chaque image est divisée jusqu'à 9 sur un téléphone.
    canvas.width = width;
    canvas.height = height;
    const area = width * height;
    count = immersive
      ? Math.round(Math.min(150, Math.max(34, area / 11000)))
      : Math.round(Math.min(72, Math.max(18, area / 23000)));
  }

  function draw(seconds: number) {
    ctx!.clearRect(0, 0, width, height);
    // Vent commun, lent et borné : deux périodes sans rapport simple, donc sans motif reconnaissable.
    const wind = Math.sin(seconds * 0.11) * 26 + Math.sin(seconds * 0.047 + 1.3) * 34;
    const drift = Math.min(150, width * 0.16);
    // Le centre porte la lecture : la neige s'y fait plus rare à l'œil que sur les marges.
    const centre = immersive ? 0.7 : 0.4;

    for (let i = 0; i < count; i++) {
      const layer = layerOf(i);
      const rate = 1 / range(layer.fall, hash(i, 0, 0));
      const pulse = 0.25 + hash(i, 0, 1) * 0.3;
      // La vitesse respire de ±35 % sans jamais s'inverser.
      const phase =
        hash(i, 0, 2) + seconds * rate + ((0.35 * rate) / pulse) * Math.sin(seconds * pulse + hash(i, 0, 3) * TAU);
      const cycle = Math.floor(phase);
      const p = phase - cycle;

      // À chaque nouvelle chute, le flocon change de place, de taille et d'opacité.
      const radius = range(layer.radius, hash(i, cycle, 4));
      const sway = Math.sin(seconds * (0.2 + hash(i, cycle, 5) * 0.35) + hash(i, cycle, 6) * TAU);
      const x =
        mix(-0.12, 1.06, hash(i, cycle, 7)) * width +
        layer.depth * (p * drift + wind) +
        sway * mix(5, 18, layer.depth);
      if (x < -radius || x > width + radius) continue;
      const y = mix(-0.04, 1.04, p) * height;

      const edge = smooth(0.14, 0.46, Math.abs(x / width - 0.5));
      const vanish = mix(0.72, 1, hash(i, cycle, 8));
      const alpha =
        range(layer.alpha, hash(i, cycle, 9)) *
        smooth(0, 0.14, p) *
        (1 - smooth(vanish - 0.2, vanish, p)) *
        mix(centre, 1, edge) *
        level;
      if (alpha < 0.004) continue;
      ctx!.globalAlpha = alpha;
      ctx!.drawImage(sprites[layer.sprite], x - radius, y - radius, radius * 2, radius * 2);
    }
    ctx!.globalAlpha = 1;
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const elapsed = now - last;
    if (elapsed < MIN_FRAME_MS) return;
    last = now;
    const target = wanted() ? 1 : 0;
    const step = Math.min(elapsed, 100) / 1000 / (target ? fadeSeconds : 0.9);
    level = target ? Math.min(1, level + step) : Math.max(0, level - step);
    draw((performance.timeOrigin + now - EPOCH) / 1000);
    // Neige éteinte : plus aucune image demandée, coût nul.
    if (!target && level === 0) pause();
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function sync() {
    if (!isSnowSeason()) return destroy();
    button.hidden = calm.matches;
    const label = enabled ? button.dataset.labelOff : button.dataset.labelOn;
    button.setAttribute("aria-label", label!);
    button.title = label!;
    button.toggleAttribute("data-off", !enabled);
    if (document.hidden) return pause();
    if (!frame && (wanted() || level > 0)) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function destroy() {
    pause();
    teardown.abort();
    themeObserver.disconnect();
    bannerObserver.disconnect();
    canvas.remove();
    button.remove();
  }

  const isField = (target: EventTarget | null) =>
    target instanceof HTMLElement && target.matches("input, textarea, select, [contenteditable]");

  const themeObserver = new MutationObserver(() => {
    sprites = makeSprites();
  });
  themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });

  // Le bandeau de consentement occupe le bas de l'écran : le bouton se pose au-dessus, jamais dessous.
  const banner = document.getElementById("consent-banner");
  const lift = () => button.style.setProperty("--snowfall-lift", `${banner?.offsetHeight ?? 0}px`);
  const bannerObserver = new ResizeObserver(lift);
  lift(); // avant d'afficher le bouton : il apparaît à sa place, sans décalage
  if (banner) bannerObserver.observe(banner);

  button.addEventListener(
    "click",
    () => {
      enabled = !enabled;
      fadeSeconds = 1.6;
      try {
        if (enabled) localStorage.removeItem(STORAGE_KEY);
        else localStorage.setItem(STORAGE_KEY, "off");
      } catch {
        /* préférence non conservée, l'état de la page reste correct */
      }
      sync();
    },
    { signal },
  );
  // Pendant une saisie, la neige s'efface.
  document.addEventListener("focusin", (event) => { typing = isField(event.target); sync(); }, { signal });
  document.addEventListener("focusout", () => { typing = false; fadeSeconds = 1.6; sync(); }, { signal });
  document.addEventListener("visibilitychange", sync, { signal });
  window.addEventListener("resize", resize, { signal, passive: true });
  calm.addEventListener("change", sync, { signal });

  typing = isField(document.activeElement);
  canvas.hidden = false;
  resize();
  sync();
}
