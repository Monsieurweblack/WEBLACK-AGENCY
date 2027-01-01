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
      const { mobile, mobileAv1, bureau, bureauAv1 } = video.dataset;
      const av1 = video.canPlayType('video/mp4; codecs="av01.0.08M.10"') === "probably";
      const [h264, leger] = matchMedia("(max-width: 900px) and (orientation: portrait)").matches ? [mobile, mobileAv1] : [bureau, bureauAv1];
      video.src = (av1 ? leger : h264) ?? "";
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
