/** Biographie du fondateur : <dialog> natif (focus retenu, Échap, retour du focus au bouton). */
export function initFounderBio() {
  const panel = document.querySelector<HTMLDialogElement>("[data-founder-bio-panel]");
  if (!panel || panel.dataset.ready !== undefined) return;
  panel.dataset.ready = "";
  for (const trigger of document.querySelectorAll<HTMLElement>("[data-founder-bio-trigger]")) {
    trigger.addEventListener("click", () => {
      panel.showModal();
      panel.scrollTop = 0;
      document.body.style.overflow = "hidden";
    });
  }
  panel.querySelector("[data-founder-bio-close]")?.addEventListener("click", () => panel.close());
  panel.addEventListener("close", () => (document.body.style.overflow = ""));
}
