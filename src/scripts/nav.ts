/**
 * En-tête : hauteur mesurée, et menu mobile (focus retenu, Échap, retour du focus). L'apparition du
 * panneau est en CSS : rien n'attend une bibliothèque d'animation.
 */
let initialized = false;

export function initNav() {
  if (initialized) return;
  initialized = true;

  const header = document.querySelector<HTMLElement>("[data-header]");
  const trigger = document.getElementById("menu-trigger");
  const panel = document.getElementById("site-menu");
  if (!header || !trigger || !panel) return;

  let isOpen = false;

  // Mesurée après mise en page par l'observateur : jamais de recalcul forcé au chargement.
  new ResizeObserver(([entry]) => {
    const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
    document.documentElement.style.setProperty("--header-h", `${height}px`);
  }).observe(header);

  const label = trigger.querySelector<HTMLElement>("[data-menu-label]");
  const openLabel = label?.textContent ?? "Menu";
  const background = document.querySelectorAll<HTMLElement>("#main-content, body > footer");

  function setOpen(open: boolean, returnFocus = false) {
    isOpen = open;
    trigger!.setAttribute("aria-expanded", String(open));
    panel!.toggleAttribute("inert", !open);
    // Menu ouvert, la page derrière n'est plus atteignable, ni au clavier ni au lecteur d'écran.
    background.forEach((element) => element.toggleAttribute("inert", open));
    document.body.style.overflow = open ? "hidden" : "";
    if (label) label.textContent = open ? (trigger!.dataset.closeLabel ?? "Fermer") : openLabel;
    if (open) panel!.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    else if (returnFocus) trigger!.focus();
  }

  trigger.addEventListener("click", () => setOpen(!isOpen));
  panel.addEventListener("click", (event) => {
    if ((event.target as Element).closest("a")) setOpen(false);
  });
  // Écran élargi menu ouvert : la barre complète prend le relais, la page ne doit pas rester figée.
  window.matchMedia("(min-width: 1080px)").addEventListener("change", (event) => {
    if (event.matches && isOpen) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (!isOpen) return;
    if (event.key === "Escape") return setOpen(false, true);
    if (event.key !== "Tab") return;
    const stops = [header, panel].flatMap((root) =>
      [...root.querySelectorAll<HTMLElement>("a[href], button")].filter((element) => element.getClientRects().length > 0),
    );
    const index = stops.indexOf(document.activeElement as HTMLElement);
    const edge = event.shiftKey ? 0 : stops.length - 1;
    if (index !== -1 && index !== edge) return;
    event.preventDefault();
    stops[event.shiftKey ? stops.length - 1 : 0]?.focus();
  });
}
