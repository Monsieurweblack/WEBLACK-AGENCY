/** Annuaire des talents : filtre les profils déjà présents dans la page. Un profil peut porter plusieurs valeurs, séparées par « | ». */
export function initDirectory(): void {
  const root = document.querySelector<HTMLElement>("[data-directory]");
  const form = root?.querySelector("form");
  if (!root || !form) return;
  const profiles = [...root.querySelectorAll<HTMLElement>("li[data-discipline]")];
  const update = () => {
    const wanted = [...new FormData(form)].filter(([, value]) => value) as [string, string][];
    let shown = 0;
    for (const profile of profiles) {
      profile.hidden = !wanted.every(([name, value]) => (profile.dataset[name] ?? "").split("|").includes(value));
      if (!profile.hidden) shown += 1;
    }
    root.querySelector<HTMLElement>("[data-directory-none]")!.hidden = shown > 0;
    root.querySelector("[data-directory-status]")!.textContent = ((shown > 1 ? root.dataset.counts : root.dataset.count) ?? "").replace("{n}", String(shown));
  };
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("change", update);
  form.addEventListener("reset", () => setTimeout(update));
  update();
}
