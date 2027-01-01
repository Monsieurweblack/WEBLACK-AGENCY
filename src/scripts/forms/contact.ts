/**
 * Formulaire de contact (/contact/).
 *
 * - La catégorie choisie montre ses champs et cache les autres : un champ caché
 *   n'est ni contrôlé ni envoyé. L'organisation est requise pour les demandes
 *   institutionnelles, facultative sinon.
 * - Présélection depuis l'URL (?category=, ?offer=, ?ref=, ?talent=, ?from=) ; une
 *   valeur inconnue est ignorée ici et relue par le serveur.
 * - Canal d'origine : utm_source, sinon domaine référent, sinon « direct ».
 * - Confirmation et business_inquiry_success UNIQUEMENT sur réponse serveur ok
 *   avec référence ; le même submissionId rend un nouvel essai sans doublon.
 */
import { captureOrigin, trackEvent } from "../analytics";

interface Config {
  lang: "fr" | "en";
  submit: string;
  submitting: string;
  retry: string;
  errors: Record<string, string>;
  descriptionMin: number;
  /** Champs propres à chaque catégorie. */
  fields: Record<string, string[]>;
  organisationRequired: string[];
}
interface FieldError {
  name: string;
  message: string;
}

/** Champs enregistrés dans leur propre colonne ; tous les autres vont dans `details`. */
const COLUMNS = new Set(["description", "timeline", "fullName", "email", "organisation", "country"]);

export function initContactForm() {
  const form = document.getElementById("contact-form") as HTMLFormElement | null;
  if (!form || form.dataset.ready !== undefined) return;
  form.dataset.ready = "";
  const config = JSON.parse(form.dataset.config!) as Config;
  const summary = form.querySelector<HTMLElement>("[data-error-summary]")!;
  const statusEl = form.querySelector<HTMLElement>("[data-status]")!;
  const submitButton = form.querySelector<HTMLButtonElement>("[data-submit]")!;
  const success = document.querySelector<HTMLElement>("[data-success]")!;
  const behavior: ScrollBehavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const submissionId = crypto.randomUUID();
  const origin = captureOrigin();
  const params = new URLSearchParams(location.search);
  const entryPoint = (params.get("from") ?? "").toLowerCase().slice(0, 40) || undefined;

  const fieldOf = (name: string) => form.querySelector<HTMLElement>(`[data-field="${name}"]`);
  const inputs = (name: string) => [...form.querySelectorAll<HTMLInputElement>(`[name="${name}"]`)];
  const read = (name: string): string | string[] => {
    const kind = fieldOf(name)?.dataset.kind;
    if (kind === "checkbox") return inputs(name).filter((input) => input.checked).map((input) => input.value);
    if (kind === "radio") return inputs(name).find((input) => input.checked)?.value ?? "";
    const value = inputs(name)[0]?.value.trim() ?? "";
    return kind === "links" ? value.split(/\s+/).filter(Boolean) : value;
  };

  // Catégorie : présélection, champs affichés, organisation requise ou non
  const category = () => read("category") as string;
  const wanted = params.get("category");
  const preset = inputs("category").find((input) => input.value === wanted);
  if (preset) preset.checked = true;
  const offer = form.querySelector<HTMLSelectElement>('[name="offer"]');
  const offerWanted = params.get("offer");
  if (offer && offerWanted && [...offer.options].some((option) => option.value === offerWanted)) offer.value = offerWanted;
  const own = new Set(Object.values(config.fields).flat());
  const names = () => [...form.querySelectorAll<HTMLElement>("[data-field]")].filter((field) => !field.closest("[hidden]")).map((field) => field.dataset.field!);
  function applyCategory() {
    const shown = config.fields[category()] ?? [];
    for (const name of own) fieldOf(name)!.hidden = !shown.includes(name);
    const required = config.organisationRequired.includes(category());
    const field = fieldOf("organisation")!;
    field.querySelector<HTMLElement>(".requis")!.hidden = !required;
    field.querySelector<HTMLElement>("[data-optional]")!.hidden = required;
    inputs("organisation")[0]!.required = required;
    clearError("organisation");
  }
  const ref = (params.get("ref") ?? "").toUpperCase();
  const talent = (params.get("talent") ?? "").toLowerCase();
  const context = {
    ref: /^[A-Z0-9][A-Z0-9-]{2,39}$/.test(ref) ? ref : undefined,
    talent: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(talent) ? talent : undefined,
  };
  for (const [key, value] of Object.entries(context)) {
    const note = form.querySelector<HTMLElement>(`[data-context="${key}"]`);
    if (!value || !note) continue;
    note.querySelector("strong")!.textContent = value;
    note.hidden = false;
  }

  applyCategory();
  for (const input of inputs("category")) input.addEventListener("change", applyCategory);

  function setError({ name, message }: FieldError) {
    const el = form!.querySelector<HTMLElement>(`[data-error-for="${name}"]`);
    if (el) {
      el.textContent = message;
      el.hidden = false;
    }
    fieldOf(name)?.setAttribute("data-invalid", "");
    for (const input of inputs(name)) input.setAttribute("aria-invalid", "true");
  }
  function clearError(name: string) {
    const el = form!.querySelector<HTMLElement>(`[data-error-for="${name}"]`);
    if (el) {
      el.textContent = "";
      el.hidden = true;
    }
    fieldOf(name)?.removeAttribute("data-invalid");
    for (const input of inputs(name)) input.removeAttribute("aria-invalid");
  }

  function check(name: string): FieldError | null {
    const e = config.errors;
    const field = fieldOf(name)!;
    const value = read(name);
    const required = field.querySelector(".requis:not([hidden])") !== null;
    const fail = (message: string | undefined) => ({ name, message: message ?? e.generic! });
    if (!value.length) return required ? fail(e.required) : null;
    if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value as string)) return fail(e.invalidEmail);
    if (name === "description" && value.length < config.descriptionMin) return fail(e.descriptionShort);
    if (field.dataset.kind === "links" && (value.length > 5 || !(value as string[]).every((link) => /^(https?:\/\/)?[^\s/@:]+\.[^\s@]+$/i.test(link)))) return fail(e.links);
    return null;
  }
  function report(errors: FieldError[]) {
    errors.forEach(setError);
    summary.querySelector("[data-error-list]")!.replaceChildren(
      ...errors.map(({ name, message }) => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = `#${name}`;
        const label = fieldOf(name)?.querySelector("[data-label]")?.textContent;
        link.textContent = label ? `${label} — ${message}` : message;
        link.addEventListener("click", (event) => {
          event.preventDefault();
          inputs(name)[0]?.focus();
        });
        item.append(link);
        return item;
      }),
    );
    summary.hidden = false;
    summary.focus({ preventScroll: true });
    summary.scrollIntoView({ behavior, block: "start" });
  }

  function validate(): boolean {
    const visible = names();
    visible.forEach(clearError);
    const errors = visible.map(check).filter((error): error is FieldError => error !== null);
    summary.hidden = true;
    if (errors.length) report(errors);
    return errors.length === 0;
  }

  /** Avancement : champs obligatoires affichés et correctement remplis. Lu à l'écran, pas annoncé à chaque frappe. */
  const progress = form.querySelector<HTMLElement>("[data-progress]")!;
  function paintProgress() {
    const required = names().filter((name) => fieldOf(name)!.querySelector(".requis:not([hidden])"));
    const done = required.filter((name) => !check(name)).length;
    progress.querySelector("span")!.textContent = progress.dataset.text!.replace("{n}", String(done)).replace("{total}", String(required.length));
    progress.style.setProperty("--part", String(done / required.length));
    progress.hidden = false;
  }
  paintProgress();

  form.addEventListener("input", (event) => {
    const { name } = event.target as HTMLInputElement;
    if (name) clearError(name);
    paintProgress();
  });
  form.addEventListener("change", paintProgress);
  // Un champ rempli puis quitté est vérifié aussitôt ; un champ vide attend l'envoi.
  form.addEventListener("focusout", (event) => {
    const { name } = event.target as HTMLInputElement;
    if (!name || !fieldOf(name) || !read(name).length) return;
    const error = check(name);
    if (error) setError(error);
  });
  const start = () => trackEvent("business_inquiry_start", { division: category(), entry_point: entryPoint }, "page");
  form.addEventListener("input", start, { once: true });

  void fetch("/api/business-inquiry", { headers: { Accept: "application/json" } })
    .then((response) => (response.ok ? response.json() : { configured: false }))
    .then((data: { configured?: boolean }) => {
      if (data.configured === false) document.querySelector<HTMLElement>("[data-offline]")!.hidden = false;
    })
    .catch(() => undefined);

  const serverMessage = (name: string, reason: string) => {
    const e = config.errors;
    if (reason === "required") return e.required!;
    if (reason === "too_short") return e.descriptionShort!;
    if (reason === "too_long") return e.tooLong!;
    return { email: e.invalidEmail, links: e.links }[name] ?? e.invalid!;
  };

  let sending = false;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;
    statusEl.textContent = "";
    if (!validate()) return;

    sending = true;
    submitButton.disabled = true;
    submitButton.setAttribute("aria-busy", "true");
    submitButton.textContent = config.submitting;

    const columns: Record<string, unknown> = {};
    const details: Record<string, unknown> = {};
    for (const name of names()) if (name !== "category") (COLUMNS.has(name) ? columns : details)[name] = read(name);
    const payload = {
      ...columns,
      details,
      submissionId,
      lang: config.lang,
      intent: category(),
      productRef: context.ref,
      talent: context.talent,
      website: inputs("website")[0]?.value ?? "",
      channel: origin.channel,
      utmMedium: origin.utmMedium,
      utmCampaign: origin.utmCampaign,
      entryPoint,
    };

    let data: { ok?: boolean; reference?: string; reason?: string; errors?: { field: string; reason: string }[] } | undefined;
    let interrupted = false;
    try {
      const response = await fetch("/api/business-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(30_000),
      });
      data = await response.json();
    } catch {
      interrupted = true;
    } finally {
      sending = false;
      submitButton.removeAttribute("aria-busy");
    }

    if (data?.ok && data.reference) {
      form.hidden = true;
      success.querySelector("[data-reference]")!.textContent = data.reference;
      success.hidden = false;
      trackEvent("business_inquiry_success", { division: category(), entry_point: entryPoint, offer: offer?.closest("[hidden]") ? undefined : offer?.value }, data.reference);
      success.focus({ preventScroll: true });
      success.scrollIntoView({ behavior, block: "start" });
      return;
    }

    submitButton.disabled = false;
    submitButton.textContent = config.retry;
    const e = config.errors;
    if (data?.reason === "validation" && data.errors?.length) return report(data.errors.map(({ field, reason }) => ({ name: field, message: serverMessage(field, reason) })));
    statusEl.textContent = interrupted
      ? e.network!
      : data?.reason === "rate_limited"
        ? e.rateLimited!
        : data?.reason === "not_configured" || data?.reason === "unavailable"
          ? e.unavailable!
          : e.generic!;
  });
}
