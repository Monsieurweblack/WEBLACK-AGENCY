let initialized = false;

export function initNav() {
  if (initialized) return;
  initialized = true;

  const header = document.querySelector<HTMLElement>("[data-header]");
  const trigger = document.getElementById("menu-trigger");
  const panel = document.getElementById("site-menu");
  const menuLabel = trigger?.querySelector("[data-menu-label]");
  const barTop = trigger?.querySelector<HTMLElement>("[data-menu-bar-top]");
  const barBottom = trigger?.querySelector<HTMLElement>("[data-menu-bar-bottom]");
  const links = panel?.querySelectorAll<HTMLAnchorElement>(".menu-link");
  /**
   * Ce qui apparaît à l'ouverture : les entrées ET les intitulés de groupe.
   * `links` reste strictement les liens — c'est lui qui reçoit le focus
   * initial et les écouteurs de clic, et un titre de groupe n'est ni
   * focalisable ni cliquable.
   */
  const revealed = panel?.querySelectorAll<HTMLElement>(".menu-link, .menu-group-title");
  if (!header || !trigger || !panel) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let isOpen = false;

  /**
   * The fullscreen menu's content must start exactly where the real header
   * ends, on every device — not at a guessed pixel value (see the comment
   * on `.menu-content` in Header.astro for what a guess broke). Measuring
   * the header's actual rendered height and re-measuring on resize covers
   * font-swap reflows, orientation changes, and breakpoint changes without
   * any hardcoded number.
   *
   * The initial value is already set before first paint by the inline
   * script in Header.astro. From then on the ResizeObserver reports the
   * header's border box after each layout — no getBoundingClientRect() on
   * load: read while the page's styles were still being invalidated, it
   * forced a synchronous recalculation of the whole document (measured on
   * the home page: up to 227 ms at CPU ×4). It also covers every breakpoint
   * and orientation change, so no window "resize" listener is needed.
   */
  const setHeaderSolid = (solid: boolean) => {
    header.classList.toggle("bg-(--color-ink)/90", solid);
    header.classList.toggle("backdrop-blur-md", solid);
    header.classList.toggle("border-b", solid);
    header.classList.toggle("border-(--color-line)", solid);
  };

  const onScroll = () => setHeaderSolid(window.scrollY > 24 || isOpen);
  let firstLayout = true;
  new ResizeObserver(([entry]) => {
    const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
    document.documentElement.style.setProperty("--header-h", `${height}px`);
    // window.scrollY forces a layout too: read it here, once layout is clean,
    // for a page restored mid-scroll (reload, back navigation).
    if (firstLayout) {
      firstLayout = false;
      onScroll();
    }
  }).observe(header);
  window.addEventListener("scroll", onScroll, { passive: true });

  // Menu ouvert, la page derrière n'est plus atteignable : ni au clavier, ni au lecteur d'écran.
  const background = document.querySelectorAll<HTMLElement>("#main-content, body > footer");
  const setBackgroundInert = (inert: boolean) => background.forEach((element) => element.toggleAttribute("inert", inert));

  /** Tab boucle dans l'en-tête (qui reste visible) et le menu — ou dans la recherche, quand elle est ouverte par-dessus. */
  function keepFocusInMenu(event: KeyboardEvent) {
    const search = document.getElementById("search-panel");
    const stops = (search && !search.inert ? [search] : [header!, panel!]).flatMap((root) =>
      [...root.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex="0"]')].filter(
        (element) => !element.closest("[inert]") && element.getClientRects().length > 0 && getComputedStyle(element).visibility !== "hidden",
      ),
    );
    const index = stops.indexOf(document.activeElement as HTMLElement);
    const edge = event.shiftKey ? 0 : stops.length - 1;
    if (index !== -1 && index !== edge) return;
    event.preventDefault();
    stops[event.shiftKey ? stops.length - 1 : 0]?.focus();
  }

  async function openMenu() {
    isOpen = true;
    trigger!.setAttribute("aria-expanded", "true");
    panel!.setAttribute("aria-hidden", "false");
    panel!.removeAttribute("inert");
    if (menuLabel) menuLabel.textContent = trigger!.dataset.closeLabel || "Fermer";
    barTop?.style.setProperty("transform", "translateY(6px) rotate(45deg)");
    barBottom?.style.setProperty("transform", "translateY(-6px) rotate(-45deg)");
    panel!.classList.remove("pointer-events-none");
    document.body.style.overflow = "hidden";
    setHeaderSolid(true);
    setBackgroundInert(true);
    // Avant toute animation : le focus ne dépend ni de GSAP ni du mouvement réduit.
    links?.[0]?.focus({ preventScroll: true });

    if (prefersReducedMotion) {
      panel!.style.opacity = "1";
      revealed?.forEach((element) => {
        element.style.opacity = "1";
        element.style.transform = "none";
      });
      return;
    }

    const { gsap } = await import("gsap");
    gsap.to(panel, { opacity: 1, duration: 0.4, ease: "power2.out" });
    if (revealed?.length) {
      gsap.to(revealed, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.05,
        ease: "power3.out",
        delay: 0.1,
      });
    }
  }

  async function closeMenu(returnFocus = false) {
    isOpen = false;
    trigger!.setAttribute("aria-expanded", "false");
    panel!.setAttribute("aria-hidden", "true");
    panel!.setAttribute("inert", "");
    if (menuLabel) menuLabel.textContent = trigger!.dataset.openLabel || "Menu";
    barTop?.style.setProperty("transform", "none");
    barBottom?.style.setProperty("transform", "none");
    document.body.style.overflow = "";
    setBackgroundInert(false);
    setHeaderSolid(window.scrollY > 24);
    if (returnFocus) trigger!.focus();

    if (prefersReducedMotion) {
      panel!.style.opacity = "0";
      panel!.classList.add("pointer-events-none");
      return;
    }

    const { gsap } = await import("gsap");
    gsap.to(panel, {
      opacity: 0,
      duration: 0.3,
      ease: "power2.in",
      onComplete: () => panel!.classList.add("pointer-events-none"),
    });
  }

  trigger.dataset.openLabel = menuLabel?.textContent ?? "Menu";
  trigger.dataset.closeLabel = trigger.dataset.closeLabel || "Fermer";

  trigger.addEventListener("click", () => (isOpen ? closeMenu() : openMenu()));

  links?.forEach((link) => link.addEventListener("click", () => closeMenu()));

  document.addEventListener("keydown", (event) => {
    if (!isOpen) return;
    if (event.key === "Escape") closeMenu(true);
    if (event.key === "Tab") keepFocusInMenu(event);
  });
}
