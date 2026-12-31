/**
 * En-tête : ton de la barre selon la surface qu'elle couvre, hauteur mesurée,
 * et menu mobile (focus retenu, Échap, retour du focus). L'apparition du
 * panneau est en CSS : rien n'attend une bibliothèque d'animation.
 */
const LIGHT = '[data-surface="lecture"], .panneau-clair';

let initialized = false;

export function initNav() {
  if (initialized) return;
  initialized = true;

  const header = document.querySelector<HTMLElement>("[data-header]");
  const trigger = document.getElementById("menu-trigger");
  const panel = document.getElementById("site-menu");
  if (!header || !trigger || !panel) return;

  let isOpen = false;
  let tone = header.dataset.tone;
  const paint = () => (header.dataset.tone = isOpen ? "sombre" : tone);

  // Mesurée après mise en page par l'observateur : jamais de recalcul forcé au chargement.
  let height = 0;
  let toneObserver: IntersectionObserver | undefined;
  const watchSurfaces = () => {
    toneObserver?.disconnect();
    const light = document.querySelectorAll<HTMLElement>(LIGHT);
    if (!light.length) return;
    const under = new Set<Element>();
    // Une ligne d'un pixel au milieu de la barre : la surface qui la coupe donne le ton.
    const line = Math.round(height / 2);
    toneObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) entry.isIntersecting ? under.add(entry.target) : under.delete(entry.target);
        tone = under.size ? "clair" : "sombre";
        paint();
      },
      { rootMargin: `-${line}px 0px -${Math.max(0, window.innerHeight - line - 1)}px 0px` },
    );
    light.forEach((element) => toneObserver!.observe(element));
  };
  new ResizeObserver(([entry]) => {
    height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
    // La feuille de style donne déjà la bonne valeur : ne la réécrire que si elle diffère, sinon tout le document est recalculé.
    const root = document.documentElement;
    if (parseFloat(getComputedStyle(root).getPropertyValue("--header-h")) !== height) root.style.setProperty("--header-h", `${height}px`);
    watchSurfaces();
  }).observe(header);
  let viewport = window.innerHeight;
  window.addEventListener("resize", () => {
    if (window.innerHeight === viewport) return;
    viewport = window.innerHeight;
    watchSurfaces();
  });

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
    paint();
    if (open) panel!.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    else if (returnFocus) trigger!.focus();
  }

  trigger.addEventListener("click", () => setOpen(!isOpen));
  panel.addEventListener("click", (event) => {
    if ((event.target as Element).closest("a")) setOpen(false);
  });
  // Écran élargi menu ouvert : la barre complète prend le relais, la page ne doit pas rester figée.
  window.matchMedia("(min-width: 1280px)").addEventListener("change", (event) => {
    if (event.matches && isOpen && !("reduit" in header.dataset)) setOpen(false);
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
