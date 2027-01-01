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
  let light = false;
  // Le nom du bouton dit ce qu'il fera : il change avec l'affichage.
  const apply = (value: string | null) => {
    light = window.weblackPalette?.(value) ?? false;
    const label = (light ? button.dataset.toDark : button.dataset.toLight) ?? "";
    button.setAttribute("aria-label", label);
    button.title = label;
  };

  apply(stored());
  button.addEventListener("click", () => {
    const next = light ? "sombre" : "claire";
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
