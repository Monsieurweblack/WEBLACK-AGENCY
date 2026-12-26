/**
 * Onglets accessibles (motif ARIA « tabs », activation automatique) à partir
 * de liens d'ancre et de sections : sans script, la page reste une suite de
 * listes titrées. Flèches, Origine et Fin déplacent la sélection.
 */
export function initTabs(): void {
  for (const root of document.querySelectorAll<HTMLElement>("[data-tabs]")) {
    const list = root.querySelector<HTMLElement>("[data-tablist]");
    const tabs = [...root.querySelectorAll<HTMLAnchorElement>("[data-tab]")];
    const panels = tabs.map((tab) => document.getElementById(tab.hash.slice(1)));
    if (!list || tabs.length < 2 || panels.some((panel) => !panel)) continue;

    list.setAttribute("role", "tablist");
    tabs.forEach((tab, index) => {
      const panel = panels[index]!;
      tab.parentElement?.setAttribute("role", "presentation");
      tab.id = `onglet-${panel.id}`;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", panel.id);
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      panel.tabIndex = 0;
    });

    const select = (index: number, focus = false) => {
      tabs.forEach((tab, i) => {
        tab.setAttribute("aria-selected", String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
        panels[i]!.hidden = i !== index;
      });
      if (focus) tabs[index]!.focus();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", (event) => {
        event.preventDefault();
        select(index);
        history.replaceState(null, "", tab.hash);
      });
      tab.addEventListener("keydown", (event) => {
        const target = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
        if (event.key === " ") {
          event.preventDefault();
          select(index);
        } else if (target !== undefined) {
          event.preventDefault();
          select((target + tabs.length) % tabs.length, true);
        }
      });
    });

    select(Math.max(0, tabs.findIndex((tab) => tab.hash === location.hash)));
    root.dataset.ready = "";
  }
}
