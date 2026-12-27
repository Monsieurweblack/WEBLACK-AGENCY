/**
 * Choix de la palette par le visiteur (bouton de l'en-tête). La palette est
 * posée avant l'affichage par le script de BaseLayout ; ici, le bouton et la
 * mémoire du choix (localStorage, « weblack-palette »).
 */
declare global {
  interface Window {
    weblackPalette?: (value: string | null) => boolean;
  }
}
const KEY = "weblack-palette";

function stored() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return document.documentElement.dataset.palette ?? null;
  }
}

export function initPalette() {
  const button = document.querySelector<HTMLButtonElement>("[data-palette-toggle]");
  if (!button) return;
  const apply = (value: string | null) => button.setAttribute("aria-pressed", String(window.weblackPalette?.(value) ?? false));

  apply(stored());
  button.addEventListener("click", () => {
    const next = button.getAttribute("aria-pressed") === "true" ? "sombre" : "claire";
    apply(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Stockage refusé par le navigateur : le choix vaut pour cette page.
    }
  });
  // Autre onglet, ou page restaurée par le bouton Retour.
  window.addEventListener("storage", (event) => event.key === KEY && apply(event.newValue));
  window.addEventListener("pageshow", (event) => event.persisted && apply(stored()));
}
