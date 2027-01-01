/**
 * Sas d'entrée (Gate.astro, qui l'ouvre avant le premier affichage) : le son au
 * choix, puis la sortie. « Entrer » passe par une transition partagée (logo,
 * phrase, photographie) ; « Passer », Échap, mouvement réduit : sortie immédiate.
 */
import { createAmbiance } from "./ambiance";
import { reducedMotion } from "./motion/preferences";

const KEY = "weblack-sas";

export function initGate(): void {
  const gate = document.querySelector<HTMLDialogElement>("[data-gate]");
  const home = document.querySelector<HTMLElement>("[data-film-cadre]");
  if (!gate?.open || !home) return gate?.remove();

  const part = (name: string) => gate.querySelector<HTMLElement>(`[data-gate-${name}]`);
  const film = gate.querySelector<HTMLElement>("[data-film]");
  const sound = part("sound");
  let ambiance: ReturnType<typeof createAmbiance> | undefined;
  if (!("AudioContext" in window)) sound?.remove();
  sound?.addEventListener("click", () => {
    const on = sound.getAttribute("aria-checked") !== "true";
    try {
      // Créée au premier clic : jamais de son sans ce geste.
      ambiance ??= createAmbiance();
      ambiance.set(on);
      sound.setAttribute("aria-checked", String(on));
    } catch {
      sound.remove();
    }
  });
  // Onglet masqué : le son se tait, et revient avec la page.
  const hush = () => ambiance?.set(!document.hidden && sound?.getAttribute("aria-checked") === "true");
  document.addEventListener("visibilitychange", hush);

  /** Rend le film à l'accueil et referme. Aussi appelée si le navigateur ferme lui-même le dialogue. */
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    try {
      localStorage.setItem(KEY, String(Date.now()));
    } catch {
      /* stockage devenu indisponible : le sas se montrera à la prochaine visite */
    }
    if (film) {
      home.append(film);
      // Déplacer une vidéo la met en pause : elle reprend là où elle en était.
      const video = film.querySelector("video");
      if (film.querySelector("[data-lecture]")) void video?.play().catch(() => undefined);
    }
    document.removeEventListener("visibilitychange", hush);
    ambiance?.stop();
    gate.close();
    gate.remove();
  };
  gate.addEventListener("close", close);

  let leaving = false;
  const enter = () => {
    if (leaving) return;
    leaving = true;
    if (reducedMotion()) return close();
    if (!document.startViewTransition) {
      gate.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: "ease", fill: "forwards" }).finished.then(close, close);
      return;
    }
    const header = document.getElementById("site-header");
    const shared: [HTMLElement | null, HTMLElement | null, string][] = [
      [part("logo"), document.querySelector("#site-header .marque"), "page-logo"],
      [part("phrase"), document.querySelector("main h1"), "page-title"],
      [part("cadre"), home, "page-image"],
    ];
    for (const [from, , name] of shared) from?.style.setProperty("view-transition-name", name);
    // L'en-tête a son propre calque : sans cela, il passerait devant le sas dès la première image.
    header?.style.setProperty("view-transition-name", "none");
    const transition = document.startViewTransition(() => {
      close();
      header?.style.removeProperty("view-transition-name");
      for (const [, to, name] of shared) to?.style.setProperty("view-transition-name", name);
    });
    transition.finished.finally(() => {
      for (const [, to] of shared) to?.style.removeProperty("view-transition-name");
    });
  };

  part("enter")?.addEventListener("click", enter);
  part("skip")?.addEventListener("click", (event) => {
    event.preventDefault();
    close();
  });
  // À l'ouverture, le focus est sur le dialogue lui-même : Entrée suffit pour entrer.
  gate.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target === gate) enter();
  });
}
