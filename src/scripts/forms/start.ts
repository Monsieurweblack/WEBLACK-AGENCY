/**
 * Parcours de /commencer/ (projet, opportunité, organisation).
 *
 * - Une étape par écran, contrôlée avant d'avancer ; le focus suit le titre.
 * - Présélection depuis l'URL (?need=, ?service=, ?profile=, ?ref=, ?talent=,
 *   ?from=, et l'ancien ?division=) ; une valeur inconnue est ignorée ici et
 *   relue par le serveur.
 * - Canal d'origine : utm_source, sinon domaine référent, sinon « direct ».
 * - Confirmation et business_inquiry_success UNIQUEMENT sur réponse serveur ok
 *   avec référence ; le même submissionId rend un nouvel essai sans doublon.
 */
import { captureOrigin, trackEvent } from "../analytics";

interface Config {
  lang: "fr" | "en";
  intent: "project" | "opportunity" | "organisation";
  submit: string;
  submitting: string;
  retry: string;
  errors: Record<string, string>;
  descriptionMin: number;
  /** « besoin.offre » → nom affiché. */
  services: Record<string, string>;
}
interface FieldError {
  name: string;
  message: string;
}

/** Les anciens liens du brief portaient une division. */
const NEED_OF: Record<string, string> = { talent: "casting", creative: "production", consulting: "consulting" };
/** Champs enregistrés dans leur propre colonne ; tous les autres vont dans `details`. */
const COLUMNS = new Set(["description", "timeline", "budget", "fullName", "email", "organisation", "country"]);

export function initStartForm() {
  const form = document.getElementById("start-form") as HTMLFormElement | null;
  if (!form || form.dataset.ready !== undefined) return;
  form.dataset.ready = "";
  const config = JSON.parse(form.dataset.config!) as Config;
  const steps = [...form.querySelectorAll<HTMLFieldSetElement>("[data-step]")];
  const summary = form.querySelector<HTMLElement>("[data-error-summary]")!;
  const statusEl = form.querySelector<HTMLElement>("[data-status]")!;
  const submitButton = form.querySelector<HTMLButtonElement>("[data-submit]")!;
  const success = document.querySelector<HTMLElement>("[data-success]")!;
  const behavior: ScrollBehavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const submissionId = crypto.randomUUID();
  const origin = captureOrigin();
  const params = new URLSearchParams(location.search);
  const entryPoint = (params.get("from") ?? "").toLowerCase().slice(0, 40) || undefined;
  let current = 0;

  const fieldOf = (name: string) => form.querySelector<HTMLElement>(`[data-field="${name}"]`);
  const inputs = (name: string) => [...form.querySelectorAll<HTMLInputElement>(`[name="${name}"]`)];
  const read = (name: string): string | string[] => {
    const kind = fieldOf(name)?.dataset.kind;
    if (kind === "checkbox") return inputs(name).filter((input) => input.checked).map((input) => input.value);
    if (kind === "radio") return inputs(name).find((input) => input.checked)?.value ?? "";
    const value = inputs(name)[0]?.value.trim() ?? "";
    return kind === "links" ? value.split(/\s+/).filter(Boolean) : value;
  };

  // Présélection et contexte
  const need = params.get("need") ?? NEED_OF[params.get("division") ?? ""] ?? "";
  const needInput = inputs("need").find((input) => input.value === need);
  if (needInput) needInput.checked = true;
  const service = params.get("service") ?? "";
  const ref = (params.get("ref") ?? "").toUpperCase();
  const talent = (params.get("talent") ?? "").toLowerCase();
  const context = {
    service: config.services[`${need}.${service}`],
    ref: /^[A-Z0-9][A-Z0-9-]{2,39}$/.test(ref) ? ref : undefined,
    talent: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(talent) ? talent : undefined,
  };
  for (const [key, value] of Object.entries(context)) {
    const note = form.querySelector<HTMLElement>(`[data-context="${key}"]`);
    if (!value || !note) continue;
    note.querySelector("strong")!.textContent = value;
    note.hidden = false;
  }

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
    const required = field.querySelector(".requis") !== null;
    const fail = (message: string | undefined) => ({ name, message: message ?? e.generic! });
    if (!value.length) return required ? fail(e.required) : null;
    if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value as string)) return fail(e.invalidEmail);
    if (name === "description" && value.length < config.descriptionMin) return fail(e.descriptionShort);
    if (field.dataset.kind === "date" && (value as string) < new Date().toISOString().slice(0, 10)) return fail(e.date);
    if (field.dataset.kind === "links" && (value.length > 5 || !(value as string[]).every((link) => /^(https?:\/\/)?[^\s/@:]+\.[^\s@]+$/i.test(link)))) return fail(e.links);
    return null;
  }
  const namesIn = (step: number) => [...steps[step]!.querySelectorAll<HTMLElement>("[data-field]")].map((field) => field.dataset.field!);

  function show(step: number, focus = true) {
    current = step;
    steps.forEach((fieldset, index) => (fieldset.hidden = index !== step));
    if (!focus) return;
    const legend = steps[step]!.querySelector<HTMLElement>("legend")!;
    legend.focus({ preventScroll: true });
    legend.scrollIntoView({ behavior, block: "start" });
  }

  function report(errors: FieldError[]) {
    const first = steps.findIndex((_, index) => namesIn(index).includes(errors[0]!.name));
    if (first >= 0 && first !== current) show(first, false);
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
          const step = steps.findIndex((_, index) => namesIn(index).includes(name));
          if (step >= 0 && step !== current) show(step, false);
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

  function validate(step: number): boolean {
    const names = namesIn(step);
    names.forEach(clearError);
    const errors = names.map(check).filter((error): error is FieldError => error !== null);
    summary.hidden = true;
    if (errors.length) report(errors);
    return errors.length === 0;
  }

  form.addEventListener("input", (event) => {
    const { name } = event.target as HTMLInputElement;
    if (name) clearError(name);
  });
  // Un champ rempli puis quitté est vérifié aussitôt ; un champ vide attend la fin de l'étape.
  form.addEventListener("focusout", (event) => {
    const { name } = event.target as HTMLInputElement;
    if (!name || !fieldOf(name) || !read(name).length) return;
    const error = check(name);
    if (error) setError(error);
  });
  const start = () => trackEvent("business_inquiry_start", { division: config.intent, entry_point: entryPoint }, "page");
  form.addEventListener("input", start, { once: true });
  form.addEventListener("click", (event) => {
    const target = (event.target as Element).closest("[data-next], [data-back]");
    if (!target) return;
    if (target.matches("[data-back]")) {
      summary.hidden = true;
      show(current - 1);
    } else if (validate(current)) show(current + 1);
  });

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
    return { email: e.invalidEmail, links: e.links, deadline: e.date }[name] ?? e.invalid!;
  };

  let sending = false;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;
    // Entrée dans un champ d'une étape intermédiaire : elle fait avancer, elle n'envoie pas.
    if (current < steps.length - 1) {
      if (validate(current)) show(current + 1);
      return;
    }
    statusEl.textContent = "";
    for (let step = 0; step < steps.length; step++) if (!validate(step)) return;

    sending = true;
    submitButton.disabled = true;
    submitButton.setAttribute("aria-busy", "true");
    submitButton.textContent = config.submitting;

    const columns: Record<string, unknown> = {};
    const details: Record<string, unknown> = {};
    for (const name of steps.flatMap((_, index) => namesIn(index))) (COLUMNS.has(name) ? columns : details)[name] = read(name);
    const payload = {
      ...columns,
      details,
      submissionId,
      lang: config.lang,
      intent: config.intent,
      service,
      profile: params.get("profile") ?? "",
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
      trackEvent("business_inquiry_success", { division: config.intent, service_type: service || (details.need as string) || undefined, entry_point: entryPoint }, data.reference);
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
