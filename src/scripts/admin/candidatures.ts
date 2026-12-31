/**
 * Administration des candidatures Talent — outil interne, piloté
 * entièrement côté client. Chaque appel à /api/admin/* porte le cookie de
 * session (même origine, posé par login.ts) ; un 401 à tout moment renvoie
 * au formulaire de connexion, y compris au premier chargement (sert aussi
 * de vérification de session sans endpoint dédié).
 */
import { ui } from "../../i18n/ui";
import { formatApplicationField } from "../../lib/talent-application-display";
import { LEGACY_CATEGORIES, TALENT_CATEGORIES } from "../../../functions/lib/talentOptions.ts";

/**
 * Cycle de vie (Relationship Engine v1) — même liste et même ordre que
 * functions/lib/applicationTypes.ts. « Sélectionnée », « Vivier » et
 * « Représentée » sont trois états distincts : seule la représentation
 * correspond à un contrat signé.
 */
const STATUSES = [
  { value: "RECEIVED", label: "Nouvelle candidature" },
  { value: "REVIEWING", label: "En cours d'examen" },
  { value: "INFO_REQUESTED", label: "Informations demandées" },
  { value: "TO_CONTACT", label: "À contacter" },
  { value: "SHORTLISTED", label: "Présélectionnée" },
  { value: "INTERVIEW", label: "Entretien" },
  { value: "SELECTED", label: "Sélectionnée" },
  { value: "TALENT_POOL", label: "Vivier de talents" },
  { value: "REPRESENTED", label: "Représentée (contrat signé)" },
  { value: "REJECTED", label: "Non retenue" },
  { value: "ARCHIVED", label: "Archivée" },
];

interface HistoryEvent {
  created_at: string;
  kind: string;
  from_status: string | null;
  to_status: string | null;
  note: string | null;
}

interface ApplicationListItem {
  id: string;
  created_at: string;
  status: string;
  first_name: string;
  last_name: string;
  city: string;
  country: string;
  experience_level: string;
  talent_category: string | null;
  is_minor: number;
}

interface ApplicationDetail {
  [key: string]: unknown;
}

interface PhotoRef {
  role: string;
  url: string;
  contentType: string;
}

let initialized = false;

export function initAdminCandidatures() {
  if (initialized) return;
  initialized = true;

  const loginForm = document.getElementById("login-form") as HTMLFormElement | null;
  const loginStatus = document.getElementById("login-status");
  const dashboard = document.getElementById("dashboard");
  const statusFilters = document.getElementById("status-filters");
  const listView = document.getElementById("list-view");
  const applicationsList = document.getElementById("applications-list");
  const listEmpty = document.getElementById("list-empty");
  const detailView = document.getElementById("detail-view");
  const detailContent = document.getElementById("detail-content");
  const backToList = document.getElementById("back-to-list");
  const logoutButton = document.getElementById("logout-button");
  if (
    !loginForm ||
    !loginStatus ||
    !dashboard ||
    !statusFilters ||
    !listView ||
    !applicationsList ||
    !listEmpty ||
    !detailView ||
    !detailContent ||
    !backToList ||
    !logoutButton
  ) {
    return;
  }

  let activeStatus = "";

  let searchReady = false;
  function initSearch() {
    if (searchReady) return;
    searchReady = true;
    const categorySelect = document.getElementById("search-category") as HTMLSelectElement | null;
    if (categorySelect) {
      for (const value of [...TALENT_CATEGORIES, ...LEGACY_CATEGORIES]) categorySelect.add(new Option(formatApplicationField("talent_category", value, translate), value));
    }
    document.getElementById("search-form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      void loadList();
    });
  }

  function showDashboard() {
    initSearch();
    loginForm!.hidden = true;
    dashboard!.hidden = false;
    renderFilters();
    void loadList();
    void loadEmailSummary();
    void loadDriveSummary(false);
  }

  // --- Archivage Google Drive -----------------------------------------------------
  const driveSummary = document.getElementById("drive-summary");
  const driveCheck = document.getElementById("drive-check") as HTMLButtonElement | null;
  const driveRetry = document.getElementById("drive-retry") as HTMLButtonElement | null;
  const DRIVE_STATUS_LABELS: Record<string, string> = {
    pending_sync: "En attente d'archivage",
    syncing: "Archivage en cours",
    synced: "Archivé dans Google Drive",
    sync_failed: "Échec de l'archivage",
  };

  async function loadDriveSummary(check: boolean) {
    if (!driveSummary || !driveRetry) return;
    const response = await fetch(`/api/admin/drive${check ? "?check=1" : ""}`);
    if (response.status === 401) return showLogin();
    if (!response.ok) return;
    const data = (await response.json()) as {
      configured: boolean;
      summary: { status: string; last_error: string | null; count: number; last_synced_at: string | null }[];
      connection?: { ok: boolean; code?: string };
    };
    const count = (status: string) => data.summary.filter((r) => r.status === status).reduce((n, r) => n + r.count, 0);
    const waiting = count("pending_sync") + count("sync_failed") + count("syncing");
    const errors = [...new Set(data.summary.filter((r) => r.last_error).map((r) => r.last_error))];
    const last = data.summary.map((r) => r.last_synced_at).filter(Boolean).sort().pop();
    driveSummary.textContent = [
      `Google Drive : ${data.configured ? "configuré" : "non autorisé"}`,
      data.connection ? (data.connection.ok ? "connexion vérifiée" : `connexion en échec (${data.connection.code})`) : "",
      `archivés : ${count("synced")}`,
      `en attente ou en échec : ${waiting}`,
      last ? `dernière synchronisation : ${new Date(last).toLocaleString("fr-FR")}` : "",
      errors.length ? `motif : ${errors.join(", ")}` : "",
    ]
      .filter(Boolean)
      .join(" · ");
    driveRetry.hidden = waiting === 0 || !data.configured;
  }

  driveCheck?.addEventListener("click", () => void loadDriveSummary(true));

  // Auto-test : écrit un fichier de test non sensible dans WEBLACK TALENTS / _tests-archivage et le vérifie.
  const driveSelfTestButton = document.getElementById("drive-selftest") as HTMLButtonElement | null;
  const driveSelfTestResult = document.getElementById("drive-selftest-result");
  driveSelfTestButton?.addEventListener("click", async () => {
    if (!driveSelfTestResult) return;
    driveSelfTestButton.disabled = true;
    driveSelfTestResult.textContent = "Test d'archivage en cours…";
    const response = await fetch("/api/admin/drive", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "selftest" }),
    });
    driveSelfTestButton.disabled = false;
    if (response.status === 401) return showLogin();
    const data = (await response.json()) as {
      ok: boolean;
      code?: string;
      reason?: string;
      selfTest?: { fileName: string; sizeBytes: number; folderUrl: string; foundByProperty: boolean; verifiedAt: string };
    };
    if (data.ok && data.selfTest) {
      const t = data.selfTest;
      driveSelfTestResult.innerHTML = `Test d'archivage réussi : <strong>${escapeHtml(t.fileName)}</strong> (${t.sizeBytes} octets) créé, relu, retrouvé par sa propriété technique, aucun lien public — ${escapeHtml(new Date(t.verifiedAt).toLocaleString("fr-FR"))}. <a href="${escapeHtml(t.folderUrl)}" target="_blank" rel="noopener noreferrer" class="text-(--color-accent) underline">Ouvrir le dossier de test</a>`;
    } else {
      driveSelfTestResult.textContent = `Test d'archivage en échec : ${data.code ?? data.reason ?? "erreur"}`;
    }
  });
  driveRetry?.addEventListener("click", async () => {
    driveRetry.disabled = true;
    const response = await fetch("/api/admin/drive", { method: "POST" });
    driveRetry.disabled = false;
    if (response.status === 401) return showLogin();
    await loadDriveSummary(false);
  });

  interface DriveInfo {
    status: string;
    attempts: number;
    lastError: string | null;
    lastSyncedAt: string | null;
    files: number;
    folderUrl: string | null;
  }

  function driveHtml(drive: DriveInfo | null): string {
    if (!drive) return "";
    const parts = [
      `<span class="text-(--color-accent)">${escapeHtml(DRIVE_STATUS_LABELS[drive.status] ?? drive.status)}</span>`,
      drive.status === "synced" ? `${drive.files} fichier(s) vérifié(s)` : `${drive.attempts} tentative(s)`,
      drive.lastSyncedAt ? `le ${escapeHtml(new Date(drive.lastSyncedAt).toLocaleString("fr-FR"))}` : "",
      drive.lastError ? `motif : ${escapeHtml(drive.lastError)}` : "",
    ].filter(Boolean);
    // Lien privé : présent uniquement dans la réponse authentifiée de l'API, ouvert avec le compte Google propriétaire.
    const link = drive.folderUrl
      ? ` · <a href="${escapeHtml(drive.folderUrl)}" target="_blank" rel="noopener noreferrer" class="text-(--color-accent) underline">Ouvrir le dossier Drive</a>`
      : "";
    const retry = drive.status === "synced" ? "" : ` · <button id="drive-retry-one" class="text-(--color-accent) underline">Relancer l'archivage</button>`;
    return `<div class="mt-8"><h3 class="label-tracked text-(--color-accent)">Archive Google Drive</h3><p class="mt-3 text-sm text-(--color-paper)">${parts.join(" — ")}${link}${retry}</p></div>`;
  }

  // --- Suivi des e-mails ------------------------------------------------------
  const emailSummary = document.getElementById("email-summary");
  const emailRetry = document.getElementById("email-retry") as HTMLButtonElement | null;

  async function loadEmailSummary() {
    if (!emailSummary || !emailRetry) return;
    const response = await fetch("/api/admin/emails");
    if (!response.ok) return;
    const data = (await response.json()) as { configured: boolean; summary: { kind: string; status: string; last_error: string | null; count: number }[] };
    const count = (status: string) => data.summary.filter((r) => r.status === status).reduce((n, r) => n + r.count, 0);
    const waiting = count("pending") + count("failed") + count("sending");
    const errors = [...new Set(data.summary.filter((r) => r.last_error).map((r) => r.last_error))];
    emailSummary.textContent = [
      `E-mails envoyés : ${count("sent")}`,
      `en attente ou en échec : ${waiting}`,
      data.configured ? "" : "envoi non configuré",
      errors.length ? `dernier motif : ${errors.join(", ")}` : "",
    ]
      .filter(Boolean)
      .join(" · ");
    emailRetry.hidden = waiting === 0;
  }

  emailRetry?.addEventListener("click", async () => {
    emailRetry.disabled = true;
    const response = await fetch("/api/admin/emails", { method: "POST" });
    emailRetry.disabled = false;
    if (response.status === 401) return showLogin();
    await loadEmailSummary();
  });

  const EMAIL_KIND_LABELS: Record<string, string> = {
    candidate_confirmation: "Confirmation au candidat",
    admin_notification: "Notification à l'équipe",
  };
  const EMAIL_STATUS_LABELS: Record<string, string> = {
    pending: "En attente",
    sending: "Envoi en cours",
    sent: "Accepté par le fournisseur",
    failed: "Échec",
  };

  function showLogin() {
    loginForm!.hidden = false;
    dashboard!.hidden = true;
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    loginStatus.textContent = "";
    const password = (loginForm.elements.namedItem("password") as HTMLInputElement).value;
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as { ok: boolean };
      if (data.ok) {
        showDashboard();
      } else {
        loginStatus.textContent = "Mot de passe incorrect.";
      }
    } catch {
      loginStatus.textContent = "Erreur réseau — réessayez.";
    }
  });

  logoutButton.addEventListener("click", async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    showLogin();
  });

  backToList.addEventListener("click", () => {
    detailView!.hidden = true;
    listView!.hidden = false;
  });

  function renderFilters() {
    statusFilters!.innerHTML = "";
    const allButton = document.createElement("button");
    allButton.textContent = "Tous";
    allButton.className = filterClass(activeStatus === "");
    allButton.addEventListener("click", () => {
      activeStatus = "";
      renderFilters();
      void loadList();
    });
    statusFilters!.append(allButton);

    for (const status of STATUSES) {
      const button = document.createElement("button");
      button.textContent = status.label;
      button.className = filterClass(activeStatus === status.value);
      button.addEventListener("click", () => {
        activeStatus = status.value;
        renderFilters();
        void loadList();
      });
      statusFilters!.append(button);
    }
  }

  function filterClass(active: boolean): string {
    return `label-tracked border-b px-1 py-2 ${active ? "border-(--color-accent) text-(--color-accent)" : "border-transparent text-(--color-paper)/50 hover:text-(--color-paper)"}`;
  }

  function statusLabel(value: string): string {
    return STATUSES.find((s) => s.value === value)?.label ?? value;
  }

  async function loadList() {
    applicationsList!.innerHTML = "";
    // Recherche multicritère : statut (filtres), texte, catégorie, pays — appliquée côté serveur.
    const params = new URLSearchParams();
    if (activeStatus) params.set("status", activeStatus);
    const q = (document.getElementById("search-q") as HTMLInputElement | null)?.value.trim();
    const category = (document.getElementById("search-category") as HTMLSelectElement | null)?.value;
    const country = (document.getElementById("search-country") as HTMLInputElement | null)?.value.trim().toUpperCase();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (country && /^[A-Z]{2}$/.test(country)) params.set("country", country);
    const query = params.toString();
    const url = `/api/admin/applications${query ? `?${query}` : ""}`;
    const response = await fetch(url);
    if (response.status === 401) {
      showLogin();
      return;
    }
    const data = (await response.json()) as { ok: boolean; applications?: ApplicationListItem[] };
    const applications = data.applications ?? [];
    listEmpty!.hidden = applications.length > 0;

    for (const app of applications) {
      const item = document.createElement("li");
      item.className = "cursor-pointer py-4 transition-colors hover:bg-(--color-ink-soft)";
      item.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p class="text-(--color-paper)">${escapeHtml(app.first_name)} ${escapeHtml(app.last_name)} ${app.is_minor ? "<span class=\"text-xs text-(--color-accent)\">(mineur·e)</span>" : ""}</p>
            <p class="text-sm text-(--color-paper)/50">${escapeHtml(app.city)}, ${escapeHtml(formatApplicationField("country", app.country, translate))} — ${escapeHtml(formatApplicationField(app.talent_category ? "talent_category" : "experience_level", app.talent_category ?? app.experience_level, translate))}</p>
          </div>
          <div class="text-right">
            <p class="label-tracked text-(--color-accent)">${statusLabel(app.status)}</p>
            <p class="text-xs text-(--color-paper)/40">${new Date(app.created_at).toLocaleDateString("fr-FR")}</p>
          </div>
        </div>
      `;
      item.addEventListener("click", () => void openDetail(app.id));
      applicationsList!.append(item);
    }
  }

  async function openDetail(id: string) {
    const response = await fetch(`/api/admin/applications/${id}`);
    if (response.status === 401) {
      showLogin();
      return;
    }
    const data = (await response.json()) as {
      ok: boolean;
      application?: ApplicationDetail;
      photos?: PhotoRef[];
      emails?: EmailRow[];
      drive?: DriveInfo | null;
      events?: HistoryEvent[];
    };
    if (!data.ok || !data.application) return;

    listView!.hidden = true;
    detailView!.hidden = false;
    renderDetail(id, data.application, data.photos ?? [], data.emails ?? [], data.drive ?? null, data.events ?? []);
  }

  interface EmailRow {
    kind: string;
    status: string;
    attempts: number;
    last_error: string | null;
    sent_at: string | null;
  }

  function emailsHtml(emails: EmailRow[]): string {
    if (emails.length === 0) return "";
    const rows = emails
      .map((e) => {
        const when = e.sent_at ? ` le ${new Date(e.sent_at).toLocaleString("fr-FR")}` : "";
        const detail = e.status === "sent" ? when : ` — ${e.attempts} tentative(s)${e.last_error ? `, motif : ${e.last_error}` : ""}`;
        return `<li class="text-(--color-paper)">${escapeHtml(EMAIL_KIND_LABELS[e.kind] ?? e.kind)} : <span class="text-(--color-accent)">${escapeHtml(EMAIL_STATUS_LABELS[e.status] ?? e.status)}</span>${escapeHtml(detail)}</li>`;
      })
      .join("");
    return `<div class="mt-8"><h3 class="label-tracked text-(--color-accent)">E-mails</h3><ul class="mt-3 space-y-1 text-sm">${rows}</ul></div>`;
  }

  // Les colonnes des premiers dossiers (missions, compétences, formations,
  // disponibilité) restent listées : elles ne s'affichent que si elles
  // portent une valeur, donc jamais pour les dossiers récents.
  const FIELD_GROUPS: { title: string; fields: [string, string][] }[] = [
    {
      title: "Profil",
      fields: [
        ["first_name", "Prénom"],
        ["last_name", "Nom"],
        ["birth_date", "Date de naissance"],
        ["city", "Ville"],
        ["country", "Pays"],
        ["email", "E-mail"],
        ["phone", "Téléphone"],
        ["submission_lang", "Langue du formulaire"],
        ["legal_guardian_name", "Représentant légal"],
        ["legal_guardian_email", "E-mail représentant légal"],
        ["legal_guardian_phone", "Téléphone représentant légal"],
      ],
    },
    {
      title: "Profil professionnel",
      fields: [
        ["talent_category", "Catégorie"],
        ["talent_category_other", "Précision catégorie"],
        ["experience_level", "Niveau déclaré"],
        ["experience_duration", "Durée d'expérience"],
        ["portfolio_links", "Liens portfolio"],
        ["instagram", "Instagram"],
        ["current_agency", "Agence actuelle"],
        ["exclusivity", "Exclusivité"],
        ["past_missions", "Missions réalisées"],
        ["skills", "Compétences"],
        ["training", "Formations"],
      ],
    },
    {
      title: "Mensurations",
      fields: [
        ["height_cm", "Taille (cm)"],
        ["chest_cm", "Poitrine (cm)"],
        ["waist_cm", "Tour de taille (cm)"],
        ["hips_cm", "Hanches (cm)"],
        ["inseam_cm", "Entrejambe (cm)"],
        ["shoe_size", "Pointure"],
        ["shoe_system", "Système de pointure"],
        ["clothing_size", "Taille vêtements"],
        ["eye_color", "Yeux"],
        ["hair_color", "Cheveux"],
      ],
    },
    {
      title: "Disponibilités",
      fields: [
        ["languages", "Langues"],
        ["languages_other", "Autre langue"],
        ["mobility", "Mobilité"],
        ["desired_projects", "Projets recherchés"],
        ["motivation", "Présentation"],
        ["availability", "Disponibilité"],
      ],
    },
    {
      title: "Mise en relation",
      fields: [
        ["ambition", "Projet ou ambition"],
        ["seeking", "Ce que le talent cherche"],
        ["offering", "Ce qu'il peut offrir"],
        ["offering_details", "Précision"],
        ["consent_publication", "Accord de principe : profil publié"],
        ["consent_introduction", "Accord : mises en relation au cas par cas"],
      ],
    },
  ];

  const translate = (key: string) => (ui.fr as Record<string, string>)[key];

  function historyHtml(events: HistoryEvent[]): string {
    const items = events.length
      ? events
          .map((e) => {
            const when = new Date(e.created_at).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });
            const text = e.kind === "status" ? `Statut : ${statusLabel(e.from_status ?? "")} → ${statusLabel(e.to_status ?? "")}` : `Note : ${e.note ?? ""}`;
            return `<li class="flex gap-4"><span class="shrink-0 text-(--color-paper)/50">${escapeHtml(when)}</span><span class="whitespace-pre-wrap text-(--color-paper)/85">${escapeHtml(text)}</span></li>`;
          })
          .join("")
      : `<li class="text-(--color-paper)/50">Aucune étape enregistrée depuis la mise en place de l'historique.</li>`;
    return `<div class="mt-8"><h3 class="label-tracked text-(--color-accent)">Historique</h3><ul class="mt-3 space-y-2 text-sm">${items}</ul></div>`;
  }

  function renderDetail(id: string, application: ApplicationDetail, photos: PhotoRef[], emails: EmailRow[], drive: DriveInfo | null, events: HistoryEvent[]) {
    const sections = FIELD_GROUPS.map((group) => {
      const rows = group.fields
        .map(([key, label]) => [label, formatApplicationField(key, application[key], translate)] as const)
        .filter(([, text]) => text !== "")
        .map(([label, text]) => `<div><dt class="label-tracked text-(--color-paper)/40">${label}</dt><dd class="mt-1 break-words text-(--color-paper)">${escapeHtml(text)}</dd></div>`)
        .join("");
      return rows ? `<div class="mt-8"><h3 class="label-tracked text-(--color-accent)">${group.title}</h3><dl class="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">${rows}</dl></div>` : "";
    }).join("");

    let projects = "";
    try {
      const parsed = application.projects_json ? (JSON.parse(String(application.projects_json)) as { name: string; role: string; year: string }[]) : [];
      if (parsed.length > 0) {
        projects = `<div class="mt-8"><h3 class="label-tracked text-(--color-accent)">Projets</h3><ul class="mt-3 space-y-2">${parsed.map((p) => `<li class="text-(--color-paper)">${escapeHtml(p.name)} — ${escapeHtml(p.role)} (${escapeHtml(p.year)})</li>`).join("")}</ul></div>`;
      }
    } catch {
      // projects_json mal formé : on l'ignore plutôt que de casser l'affichage du reste du dossier.
    }

    const photosHtml =
      photos.length > 0
        ? `<div class="mt-8"><h3 class="label-tracked text-(--color-accent)">Photos</h3><div class="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3">${photos
            .map((p) => `<figure><img src="${p.url}" alt="${escapeHtml(p.role)}" class="aspect-[3/4] w-full border border-(--color-line) object-cover" loading="lazy" /><figcaption class="mt-1 text-xs text-(--color-paper)/50">${escapeHtml(p.role)}</figcaption></figure>`)
            .join("")}</div></div>`
        : "";

    detailContent!.innerHTML = `
      <p class="label-tracked text-(--color-paper)/50">Référence ${escapeHtml(id.slice(0, 8).toUpperCase())}</p>
      ${sections}
      ${projects}
      ${photosHtml}
      ${emailsHtml(emails)}
      ${driveHtml(drive)}
      ${historyHtml(events)}
      <div class="mt-8 border-t border-(--color-line) pt-6">
        <label class="label-tracked text-(--color-paper)/70">Statut</label>
        <select id="detail-status" class="form-input mt-2 max-w-xs">
          ${STATUSES.map((s) => `<option value="${s.value}" ${s.value === application.status ? "selected" : ""}>${s.label}</option>`).join("")}
        </select>
        <p class="mt-2 max-w-xl text-xs text-(--color-paper)/50">« Vivier » suppose l'information du candidat prévue par la politique de confidentialité ; « Représentée » ne s'emploie qu'après signature d'un contrat de représentation.</p>
        <label class="label-tracked mt-4 block text-(--color-paper)/70">Notes internes</label>
        <textarea id="detail-notes" rows="4" class="form-input resize-none">${escapeHtml(String(application.notes ?? ""))}</textarea>
        <div class="mt-4 flex flex-wrap items-center gap-4">
          <button id="save-detail" class="bg-(--color-action) px-6 py-3 text-sm font-semibold uppercase tracking-[0.08em] text-(--color-on-accent) hover:bg-(--color-action-hover)">Enregistrer</button>
          <span id="save-status" class="text-sm text-(--color-paper)/60"></span>
          <button id="delete-detail" class="ml-auto text-sm text-red-400 hover:text-red-300">Supprimer définitivement</button>
        </div>
      </div>
    `;

    document.getElementById("save-detail")?.addEventListener("click", async () => {
      const status = (document.getElementById("detail-status") as HTMLSelectElement).value;
      const notes = (document.getElementById("detail-notes") as HTMLTextAreaElement).value;
      const saveStatus = document.getElementById("save-status")!;
      saveStatus.textContent = "Enregistrement…";
      const response = await fetch(`/api/admin/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, notes }),
      });
      if (response.status === 401) return showLogin();
      const data = (await response.json()) as { ok: boolean };
      saveStatus.textContent = data.ok ? "Enregistré." : "Échec de l'enregistrement.";
      // Recharge le dossier : l'historique affiche immédiatement l'étape enregistrée.
      if (data.ok) await openDetail(id);
    });

    document.getElementById("drive-retry-one")?.addEventListener("click", async () => {
      const response = await fetch("/api/admin/drive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId: id }),
      });
      if (response.status === 401) return showLogin();
      await openDetail(id);
      void loadDriveSummary(false);
    });

    const deleteButton = document.getElementById("delete-detail") as HTMLButtonElement;
    let confirming = false;
    deleteButton.addEventListener("click", async () => {
      if (!confirming) {
        confirming = true;
        deleteButton.textContent = "Confirmer la suppression définitive";
        return;
      }
      const response = await fetch(`/api/admin/applications/${id}`, { method: "DELETE" });
      const data = (await response.json()) as { ok: boolean; reason?: string };
      if (data.ok) {
        detailView!.hidden = true;
        listView!.hidden = false;
        void loadList();
        void loadDriveSummary(false);
      } else {
        // Rien n'a été supprimé : l'archive Drive doit d'abord partir à la corbeille.
        deleteButton.textContent =
          data.reason === "drive_trash_failed" || data.reason === "drive_not_configured"
            ? "Archive Drive inaccessible, rien n'a été supprimé — réessayer"
            : "Échec — réessayer";
        confirming = false;
      }
    });
  }

  function escapeHtml(value: string): string {
    const div = document.createElement("div");
    div.textContent = value;
    return div.innerHTML;
  }

  // Au chargement : une tentative de liste sert de vérification de session.
  fetch("/api/admin/applications")
    .then((response) => (response.status === 401 ? showLogin() : showDashboard()))
    .catch(() => showLogin());
}
