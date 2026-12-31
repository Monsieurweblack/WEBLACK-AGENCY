/**
 * Sas d'entrée de l'accueil (Gate.astro, qui l'ouvre avant le premier
 * affichage) : le film de fond, le son d'ambiance, puis la sortie. L'événement natif `close`
 * du dialogue est le signal de départ de l'accueil.
 */
interface Ambiance {
  set(on: boolean): void;
  stop(): void;
}

/**
 * Une nappe de cinq notes, calculée par le navigateur : aucun fichier à
 * télécharger, aucun droit à gérer. Créée au premier clic sur ON, seul
 * moment où un navigateur autorise le son.
 */
function createAmbiance(): Ambiance {
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = 0;
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  filter.connect(master).connect(context.destination);

  [110, 164.81, 220, 246.94, 329.63].forEach((frequency, index) => {
    const level = context.createGain();
    level.gain.value = 0.16 / (index + 1);
    // Chaque note respire à son rythme : la nappe ne se répète jamais à l'identique.
    const breath = context.createOscillator();
    const depth = context.createGain();
    breath.frequency.value = 0.05 + index * 0.017;
    depth.gain.value = level.gain.value * 0.6;
    breath.connect(depth).connect(level.gain);
    breath.start();
    for (const detune of [-4, 4]) {
      const note = context.createOscillator();
      note.type = "triangle";
      note.frequency.value = frequency;
      note.detune.value = detune;
      note.connect(level);
      note.start();
    }
    level.connect(filter);
  });

  const fade = (value: number, constant: number) => {
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setTargetAtTime(value, context.currentTime, constant);
  };
  return {
    set(on) {
      if (on) void context.resume();
      fade(on ? 0.5 : 0, on ? 0.6 : 0.15);
    },
    stop() {
      fade(0, 0.25);
      setTimeout(() => void context.close(), 1500);
    },
  };
}

export function initGate(): void {
  const gate = document.querySelector<HTMLDialogElement>("[data-gate]");
  if (!gate?.open) return gate?.remove();

  // L'affiche suffit au premier affichage : le film ne part qu'une fois la page chargée.
  const video = gate.querySelector<HTMLVideoElement>("[data-gate-video]");
  const link = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const frugal = matchMedia("(prefers-reduced-motion: reduce)").matches || link?.saveData === true || /2g|3g/.test(link?.effectiveType ?? "");
  const play = () => {
    if (!video || !gate.open) return;
    const files = matchMedia("(max-width: 900px)").matches ? video.dataset.petit : video.dataset.grand;
    // WebM d'abord, MP4 en secours : le navigateur passe seul au suivant s'il ne sait pas lire le premier.
    for (const src of files?.split(" ") ?? []) {
      const source = document.createElement("source");
      source.src = src;
      source.type = src.endsWith(".webm") ? "video/webm" : "video/mp4";
      video.append(source);
    }
    video.muted = true;
    video.load();
    video.play().catch(() => {}); // lecture refusée : l'affiche reste
  };
  if (!frugal) {
    if (document.readyState === "complete") play();
    else addEventListener("load", play, { once: true });
  }

  const sound = gate.querySelector<HTMLButtonElement>("[data-gate-sound]");
  let ambiance: Ambiance | undefined;
  // Son indisponible : pas de réglage sans effet. La place reste, la composition ne bouge pas.
  const mute = () => { if (sound) sound.style.visibility = "hidden"; };
  if (!("AudioContext" in window)) mute();
  sound?.addEventListener("click", () => {
    const on = sound.getAttribute("aria-checked") !== "true";
    try {
      ambiance ??= createAmbiance();
      ambiance.set(on);
      sound.setAttribute("aria-checked", String(on));
    } catch {
      mute();
    }
  });
  // Onglet masqué : le son se tait, et revient avec la page.
  const hush = () => ambiance?.set(!document.hidden && sound?.getAttribute("aria-checked") === "true");
  document.addEventListener("visibilitychange", hush);

  let leaving = false;
  const leave = () => {
    if (leaving) return;
    leaving = true;
    sessionStorage.setItem("weblack-sas", "1");
    const close = () => gate.close();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return close();
    gate.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }).finished.then(close, close);
  };
  gate.querySelector("[data-gate-enter]")?.addEventListener("click", leave);
  // À l'ouverture, le focus est sur le dialogue lui-même : Entrée suffit pour entrer.
  gate.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target === gate) leave();
  });
  gate.addEventListener("cancel", (event) => {
    event.preventDefault();
    leave();
  });
  gate.addEventListener("close", () => {
    sessionStorage.setItem("weblack-sas", "1"); // fermeture forcée par le navigateur (second Échap)
    document.removeEventListener("visibilitychange", hush);
    ambiance?.stop();
    video?.pause();
    gate.remove();
  }, { once: true });
}
