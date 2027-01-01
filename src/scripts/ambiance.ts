/** Son d’ambiance du sas. */
interface Ambiance {
  set(on: boolean): void;
  stop(): void;
}

/**
 * Une nappe de cinq notes, calculée par le navigateur : aucun fichier à
 * télécharger, aucun droit à gérer. Créée au premier clic sur le réglage, seul
 * moment où un navigateur autorise le son.
 */
export function createAmbiance(): Ambiance {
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

