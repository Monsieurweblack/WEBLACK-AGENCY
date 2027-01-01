/**
 * Réponses au geste. Souris : la carte s'incline vers le curseur et reçoit sa
 * lumière ; l'image d'ouverture ([data-scene]) prend de la profondeur. Tactile :
 * une brève vibration sur une action principale, là où l'appareil le permet.
 * Seules des variables CSS sont écrites ; motion.css et system.css en font le rendu.
 */
import { reducedMotion } from "./preferences";

const TILTED = ".carte:has(.lien-carte)";
const VARIABLES = ["--ix", "--iy", "--lx", "--ly"];
let initialized = false;

export function initInteractions(): void {
  if (initialized) return;
  initialized = true;

  addEventListener("click", (event) => {
    const touch = (event as PointerEvent).pointerType === "touch";
    if (touch && !reducedMotion() && (event.target as Element).closest?.(".bouton.plein, #menu-trigger, [data-gate-enter]")) navigator.vibrate?.(8);
  });

  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let current: HTMLElement | null = null;
  let frame = 0;
  let last: PointerEvent;
  const clear = () => {
    for (const name of VARIABLES) current?.style.removeProperty(name);
    current = null;
  };
  const paint = () => {
    frame = 0;
    const next = (last.target as Element).closest?.<HTMLElement>(`${TILTED}, [data-scene]`) ?? null;
    if (next !== current) clear();
    current = next;
    if (!current) return;
    const box = current.getBoundingClientRect();
    const x = (last.clientX - box.left) / box.width;
    const y = (last.clientY - box.top) / box.height;
    // −1 à 1 pour l'inclinaison, pourcentages pour la lumière.
    current.style.setProperty("--ix", (x * 2 - 1).toFixed(3));
    current.style.setProperty("--iy", (y * 2 - 1).toFixed(3));
    current.style.setProperty("--lx", `${(x * 100).toFixed(1)}%`);
    current.style.setProperty("--ly", `${(y * 100).toFixed(1)}%`);
  };
  addEventListener(
    "pointermove",
    (event) => {
      if (reducedMotion()) return;
      last = event;
      frame ||= requestAnimationFrame(paint);
    },
    { passive: true },
  );
  document.documentElement.addEventListener("pointerleave", clear);
}
