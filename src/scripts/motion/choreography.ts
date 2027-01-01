/**
 * Arrivées au défilement, une fois chacune : titres de section levés de sous
 * leur ligne, cartes et blocs en fondu montant, nombres comptés. Les masques
 * de photographies et la profondeur sont en CSS (motion.css).
 *
 * Rien n'est masqué d'avance : un bloc reste rendu tel quel jusqu'à son
 * premier pixel visible, puis s'anime. Script absent ou en échec : la page est
 * immobile et complète. Un bloc déjà visible au chargement ne bouge pas.
 */
import { REVEAL_DURATION_MS, SIGNATURE_EASING, revealKeyframes, titleKeyframes } from "./tokens";
import { reducedMotion } from "./preferences";

const TITLES = "main h2.t-titre-2, main h2.t-titre-3";
const BLOCKS = "[data-reveal], .cartes > li, :not([data-parcours] *) > .fil > li, .enjeux > li, .reperes > div";
const NUMBERS = ".reperes dd";
let initialized = false;

/** « 15 entreprises » : compte de 0 à 15. Une année part de dix ans plus tôt. Le texte final est celui de la page. */
export function countFrames(text: string): { from: number; to: number; rest: string } | undefined {
  const match = text.match(/^(\d{1,4})(\D.*)?$/s);
  if (!match) return undefined;
  const to = Number(match[1]);
  return { from: to > 1900 ? to - 10 : 0, to, rest: match[2] ?? "" };
}

function count(element: HTMLElement): void {
  const final = element.textContent ?? "";
  const frames = countFrames(final);
  if (!frames || element.childElementCount) return;
  const start = performance.now();
  const step = (now: number) => {
    const progress = Math.min(1, (now - start) / 900);
    if (progress === 1) {
      element.textContent = final;
      return;
    }
    element.textContent = `${Math.round(frames.from + (frames.to - frames.from) * (1 - (1 - progress) ** 3))}${frames.rest}`;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function initChoreography(): void {
  if (initialized) return;
  initialized = true;
  if (reducedMotion() || !("IntersectionObserver" in window) || !("animate" in Element.prototype)) return;

  const titles = new Set(document.querySelectorAll<HTMLElement>(TITLES));
  const numbers = new Set(document.querySelectorAll<HTMLElement>(NUMBERS));
  const blocks = document.querySelectorAll<HTMLElement>(BLOCKS);
  // Premier rapport de l'observateur = état au chargement, sans lecture forcée de la mise en page.
  const seen = new WeakSet<Element>();
  const observer = new IntersectionObserver(
    (entries) => {
      let rank = 0;
      for (const { target, isIntersecting } of entries) {
        const element = target as HTMLElement;
        const first = !seen.has(element);
        seen.add(element);
        if (!isIntersecting) continue;
        observer.unobserve(element);
        if (first) continue;
        if (numbers.has(element)) {
          count(element);
          continue;
        }
        const title = titles.has(element);
        element.animate(title ? titleKeyframes : revealKeyframes, {
          duration: title ? REVEAL_DURATION_MS * 1.15 : REVEAL_DURATION_MS,
          // Les blocs arrivés ensemble se suivent de près.
          delay: title ? 0 : Math.min(rank++, 5) * 70,
          easing: SIGNATURE_EASING,
          fill: "backwards",
        });
      }
    },
    // 40 px sous le bord : l'animation démarre avant le premier pixel visible, jamais un bloc qui disparaît pour réapparaître.
    { rootMargin: "0px 0px 40px 0px" },
  );
  for (const element of [...titles, ...blocks, ...numbers]) observer.observe(element);
  addEventListener("pagehide", () => observer.disconnect(), { once: true });
}
