import { creerScene } from "./scene";
import { fitAspect, PAYSAGE, PORTRAIT, poseAt } from "./director";
import { DENSITE, ECHELLES, median, nextQuality, type Quality } from "./quality";
import type { Rendu } from "./materials";

/** Relie la scène à la page : défilement, curseur, cycle de vie, repli. */
export interface Mesures {
  densite: number;
  echelle: number;
  trame: number;
  appels: number;
  triangles: number;
  geometries: number;
  textures: number;
  images: number;
  repos: boolean;
}

export async function monter(racine: HTMLElement, mode: "complete" | "legere", gl: WebGL2RenderingContext, rendu: Rendu = "matiere") {
  const scenePlace = racine.querySelector<HTMLElement>("[data-core-stage]")!;
  const chapitres = [...racine.querySelectorAll<HTMLElement>("[data-core-chapter]")];
  const partition = mode === "legere" ? PORTRAIT.slice(0, 2) : PAYSAGE;
  const canvas = gl.canvas as HTMLCanvasElement;
  canvas.setAttribute("aria-hidden", "true");
  scenePlace.append(canvas);

  const stop = new AbortController();
  const { signal } = stop;
  let scene: Awaited<ReturnType<typeof creerScene>>;
  try {
    scene = await creerScene(gl, { mode, rendu });
  } catch {
    canvas.remove();
    return null;
  }

  let raf = 0;
  let visible = true;
  let vivant = true;
  // Départ prudent sur les très grandes surfaces : au-delà de 1,6 million de pixels, un palier plus bas.
  const pixels = innerWidth * innerHeight * Math.min(devicePixelRatio, DENSITE[mode]) ** 2;
  let qualite: Quality = { level: pixels > 3e6 ? 2 : pixels > 1.6e6 ? 1 : 0, bad: 0 };
  let trames: number[] = [];
  let derniere = 0;
  let derniereMediane = 0;
  let bougeait = false;
  let images = 0;
  let progres = 0;
  let affiche = -1;
  let boite = { haut: 0, pas: 1, w: 1, h: 1 };
  const curseur = { x: 0, y: 0, vx: 0, vy: 0 };

  const mesurer = () => {
    const r = racine.getBoundingClientRect();
    boite = { haut: r.top + scrollY, pas: chapitres[0]!.offsetHeight, w: scenePlace.clientWidth, h: scenePlace.clientHeight };
    scene.taille(boite.w, boite.h, Math.min(devicePixelRatio, DENSITE[mode]));
    affiche = -1;
  };
  const cible = () => Math.max(0, Math.min(partition.length - 1, (scrollY - boite.haut) / boite.pas));

  const demander = () => {
    if (!raf && vivant && visible && !document.hidden) raf = requestAnimationFrame(trame);
  };

  function trame(t: number) {
    raf = 0;
    const dt = derniere ? t - derniere : 16;
    derniere = t;
    // Le mouvement rattrape le défilement, à la même allure quel que soit l'écran.
    const suivi = 1 - Math.exp(-Math.min(dt, 64) / 90);
    const but = cible();
    progres += (but - progres) * suivi;
    if (Math.abs(but - progres) < 0.0004) progres = but;
    curseur.vx += (curseur.x - curseur.vx) * suivi * 0.6;
    curseur.vy += (curseur.y - curseur.vy) * suivi * 0.6;
    if (Math.hypot(curseur.x - curseur.vx, curseur.y - curseur.vy) < 0.002) {
      curseur.vx = curseur.x;
      curseur.vy = curseur.y;
    }
    const etat = progres + curseur.vx * 31 + curseur.vy * 977;
    const bouge = etat !== affiche;
    if (bouge) {
      affiche = etat;
      scene.poser(fitAspect(poseAt(partition, progres), mode === "legere" ? 2 : boite.w / boite.h), curseur.vx, curseur.vy);
    }
    const encore = scene.render(ECHELLES[Math.max(0, qualite.level)]);
    images++;
    if (images === 3) racine.dataset.live = mode;

    // Seul le mouvement compte : affiner une image immobile peut prendre son temps.
    if (bouge && bougeait && dt < 250) trames.push(dt);
    bougeait = bouge;
    if (trames.length >= 16) {
      qualite = nextQuality(qualite, median(trames), mode);
      derniereMediane = median(trames);
      trames = [];
      if (qualite.level < 0) return arreter();
    }
    if (bouge || encore || progres !== but) demander();
    else derniere = 0;
  }

  const ro = new ResizeObserver(() => {
    mesurer();
    demander();
  });
  const io = new IntersectionObserver(([e]) => {
    visible = e!.isIntersecting;
    derniere = 0;
    if (visible) demander();
  });

  function arreter() {
    if (!vivant) return;
    vivant = false;
    cancelAnimationFrame(raf);
    stop.abort();
    ro.disconnect();
    io.disconnect();
    delete racine.dataset.live;
    scene.dispose();
    canvas.remove();
  }

  ro.observe(scenePlace);
  io.observe(racine);
  addEventListener("scroll", demander, { passive: true, signal });
  document.addEventListener("visibilitychange", () => { derniere = 0; demander(); }, { signal });
  if (mode === "complete") {
    addEventListener("pointermove", (e) => {
      curseur.x = (e.clientX / innerWidth) * 2 - 1;
      curseur.y = (e.clientY / innerHeight) * 2 - 1;
      demander();
    }, { passive: true, signal });
  }
  // Page gardée en mémoire par le navigateur : la scène reste, la boucle dort. Sinon on libère tout.
  addEventListener("pagehide", (e) => { if (!e.persisted) arreter(); }, { signal });
  addEventListener("pageshow", () => { derniere = 0; demander(); }, { signal });
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", (e) => e.matches && arreter(), { signal });
  // Contexte perdu : l'image fixe revient aussitôt ; une seule reprise si le navigateur rend le contexte.
  let reprises = 0;
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    visible = false;
    delete racine.dataset.live;
    if (reprises++ > 0) arreter();
  }, { signal });
  canvas.addEventListener("webglcontextrestored", () => {
    visible = true;
    images = 0;
    affiche = -1;
    demander();
  }, { signal });

  progres = 0;
  mesurer();
  progres = cible();
  demander();

  return {
    arreter,
    mesures: (): Mesures => ({
      densite: Math.min(devicePixelRatio, DENSITE[mode]),
      echelle: ECHELLES[Math.max(0, qualite.level)]!,
      trame: derniereMediane || median(trames),
      appels: scene.renderer.info.render.calls,
      triangles: scene.renderer.info.render.triangles,
      geometries: scene.renderer.info.memory.geometries,
      textures: scene.renderer.info.memory.textures,
      images,
      repos: raf === 0,
    }),
  };
}
