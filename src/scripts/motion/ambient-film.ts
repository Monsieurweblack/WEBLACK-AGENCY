/**
 * Films d'ambiance (AmbientFilm.astro) : boucle muette, demandée une fois la
 * page chargée, en pause hors écran. Mouvement réduit,
 * économie de données ou réseau lent : rien n'est téléchargé, la photographie
 * reste et le bouton permet de lancer le film.
 */
import { frugal } from "./preferences";

function init(root: HTMLElement): void {
  const video = root.querySelector("video");
  const button = root.querySelector("button");
  if (!video || !button) return;
  let wanted = !frugal();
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
      video.src = (matchMedia("(max-width: 900px) and (orientation: portrait)").matches ? video.dataset.mobile : video.dataset.bureau) ?? "";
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

  const start = () => {
    paint(); // le nom du bouton existe avant le bouton
    button.hidden = false;
    new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      sync();
    }).observe(video);
  };
  if (document.readyState === "complete") start();
  else addEventListener("load", start, { once: true });
}

export function initAmbientFilms(): void {
  document.querySelectorAll<HTMLElement>("[data-film]").forEach(init);
}
