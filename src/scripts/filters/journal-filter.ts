import { reducedMotion } from "../motion/preferences";
import { SIGNATURE_EASING, revealKeyframes } from "../motion/tokens";

let initialized = false;

export function initJournalFilter() {
  if (initialized) return;
  initialized = true;

  const filterBar = document.getElementById("journal-filter");
  const grid = document.getElementById("journal-grid");
  if (!filterBar || !grid) return;

  const buttons = filterBar.querySelectorAll<HTMLButtonElement>("[data-filter]");
  const cards = grid.querySelectorAll<HTMLElement>("[data-category]");

  /** Le trait glisse de l'ancien filtre au nouveau ; la bordure du bouton reste l'état réel. */
  function slide(before: DOMRect | undefined) {
    const active = filterBar!.querySelector<HTMLElement>('[aria-current="true"]');
    const after = active?.getBoundingClientRect();
    if (!active || !before || !after || reducedMotion() || (before.left === after.left && before.top === after.top)) return;
    const line = document.createElement("span");
    line.className = "trait-filtre";
    line.setAttribute("aria-hidden", "true");
    active.append(line);
    const from = `translate(${before.left - after.left}px, ${before.top - after.top}px) scaleX(${before.width / after.width})`;
    line.animate([{ transform: from }, { transform: "none" }], { duration: 450, easing: SIGNATURE_EASING }).finished.finally(() => line.remove());
  }

  function applyFilter(category: string) {
    const revealed: HTMLElement[] = [];
    cards.forEach((card) => {
      const match = category === "all" || card.dataset.category === category;
      const wasHidden = card.classList.contains("hidden");
      card.classList.toggle("hidden", !match);
      if (match && wasHidden) revealed.push(card);
    });

    if (!reducedMotion()) {
      revealed.forEach((card, index) => card.animate(revealKeyframes, { duration: 500, delay: Math.min(index, 6) * 40, easing: SIGNATURE_EASING, fill: "backwards" }));
    }

    const before = filterBar!.querySelector('[aria-current="true"]')?.getBoundingClientRect();
    buttons.forEach((button) => {
      const isActive = button.dataset.filter === category;
      button.classList.toggle("border-(--color-accent)", isActive);
      button.classList.toggle("text-(--color-accent)", isActive);
      button.classList.toggle("border-transparent", !isActive);
      button.classList.toggle("text-(--color-paper)/70", !isActive);
      button.setAttribute("aria-current", isActive ? "true" : "false");
    });
    slide(before);
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => applyFilter(button.dataset.filter || "all"));
  });
}
