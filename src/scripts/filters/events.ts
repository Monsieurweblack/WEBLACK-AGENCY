/** Rendez-vous à venir : filtres par type et par mois, chargement progressif, retrait de ce qui vient de finir. */
const PAGE = 8;

export function initEvents() {
  const root = document.querySelector<HTMLElement>("[data-events]");
  if (!root) return;
  const form = root.querySelector("form")!;
  const more = root.querySelector<HTMLButtonElement>("[data-more]")!;
  const status = root.querySelector<HTMLElement>("[data-status]")!;
  const empty = root.querySelector<HTMLElement>("[data-empty]")!;
  const today = new Date().toISOString().slice(0, 10);
  const rows = [...root.querySelectorAll<HTMLElement>("li[data-end]")].filter((row) => {
    if (row.dataset.end! >= today) return true;
    row.remove();
    return false;
  });
  let limit = PAGE;

  function render() {
    const wanted = new FormData(form);
    const matches = rows.filter((row) => ["kind", "month"].every((name) => !wanted.get(name) || row.dataset[name] === wanted.get(name)));
    for (const row of rows) row.hidden = !matches.slice(0, limit).includes(row);
    more.hidden = matches.length <= limit;
    empty.hidden = matches.length > 0;
    status.textContent = root!.dataset.shown!.replace("{n}", String(matches.length));
  }

  form.hidden = false;
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("change", () => {
    limit = PAGE;
    render();
  });
  more.addEventListener("click", () => {
    const first = limit;
    limit += PAGE;
    render();
    // Le bouton peut disparaître : le focus passe à la première ligne ajoutée.
    rows.filter((row) => !row.hidden)[first]?.querySelector("a")?.focus();
  });
  render();
}
