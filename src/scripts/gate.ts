/**
 * Sas d'entrée de l'accueil (Gate.astro, qui l'ouvre avant le premier
 * affichage) : le film après le chargement, puis la sortie. L'événement
 * natif `close` du dialogue est le signal de départ de l'accueil.
 */
export function initGate(): void {
  const gate = document.querySelector<HTMLDialogElement>("[data-gate]");
  if (!gate?.open) return gate?.remove();

  const video = gate.querySelector<HTMLVideoElement>("[data-gate-video]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const link = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const frugal = reduced || link?.saveData === true || /2g|3g/.test(link?.effectiveType ?? "");

  // L'affiche suffit : le film ne part qu'une fois la page chargée, et seulement si le sas est encore là.
  const play = () => {
    if (!video || !gate.open) return;
    const size = matchMedia("(max-width: 900px)").matches ? "720" : "1080";
    const format = video.canPlayType('video/webm; codecs="vp9"') ? "webm" : "mp4";
    video.muted = true;
    video.src = video.getAttribute(`data-${format}-${size}`) ?? "";
    video.play().catch(() => {}); // lecture refusée : l'affiche reste
  };
  if (!frugal) {
    if (document.readyState === "complete") play();
    else addEventListener("load", play, { once: true });
  }

  let leaving = false;
  const leave = () => {
    if (leaving) return;
    leaving = true;
    sessionStorage.setItem("weblack-sas", "1");
    const close = () => gate.close();
    if (reduced) return close();
    gate.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }).finished.then(close, close);
  };
  gate.querySelector("[data-gate-enter]")?.addEventListener("click", leave);
  gate.addEventListener("cancel", (event) => {
    event.preventDefault();
    leave();
  });
  gate.addEventListener("close", () => {
    sessionStorage.setItem("weblack-sas", "1"); // fermeture forcée par le navigateur (second Échap)
    video?.pause();
    gate.remove();
  }, { once: true });
}
