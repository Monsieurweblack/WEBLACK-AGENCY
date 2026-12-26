/**
 * Boucle muette de l'accueil. La photo reste l'image d'ouverture (et le
 * premier affichage mesuré) ; le film n'est demandé qu'une fois la page
 * chargée. Mouvement réduit, économie de données ou réseau lent : rien n'est
 * téléchargé, le bouton permet de le lancer.
 */
export function initHeroVideo(): void {
  const video = document.querySelector<HTMLVideoElement>("[data-hero-video]");
  const button = document.querySelector<HTMLButtonElement>("[data-hero-toggle]");
  if (!video || !button) return;

  const link = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const frugal = matchMedia("(prefers-reduced-motion: reduce)").matches || link?.saveData === true || /2g|3g/.test(link?.effectiveType ?? "");
  let wanted = !frugal;
  let visible = true;

  const paint = () => {
    button.toggleAttribute("data-lecture", wanted);
    button.setAttribute("aria-label", (wanted ? button.dataset.pause : button.dataset.play) ?? "");
  };
  const sync = () => {
    paint();
    if (!wanted || !visible) return video.pause();
    if (!video.src) {
      video.muted = true;
      video.src = (matchMedia("(max-width: 900px)").matches ? video.dataset.large : video.dataset.carre) ?? "";
    }
    // Lecture refusée (économie d'énergie sur iPhone, par exemple) : la photo reste, le bouton propose la lecture.
    video.play().catch((error: DOMException) => {
      if (error.name !== "NotAllowedError") return;
      wanted = false;
      paint();
    });
  };

  video.addEventListener("playing", () => video.setAttribute("data-prete", ""), { once: true });
  // Fichier introuvable ou illisible : la photo suffit, un bouton sans effet serait trompeur.
  video.addEventListener("error", () => { button.hidden = true; });
  button.addEventListener("click", () => {
    wanted = !wanted;
    sync();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    if (video.src) sync();
  }).observe(video);

  const start = () => {
    button.hidden = false;
    sync();
  };
  if (document.readyState === "complete") start();
  else addEventListener("load", start, { once: true });
}
