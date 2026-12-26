import { test } from "node:test";
import assert from "node:assert/strict";
import { chooseMode, type Signals } from "./gate.ts";
import { fitAspect, hold, PAYSAGE, PORTRAIT, poseAt } from "./director.ts";
import { ECHELLES, median, nextQuality } from "./quality.ts";

const bureau: Signals = {
  reducedMotion: false, saveData: false, webgl2: true, renderer: "ANGLE (Intel, UHD Graphics)",
  coarsePointer: false, width: 1440, memory: 8, cores: 8,
};

test("la scène complète va aux ordinateurs, la légère aux petits écrans et au tactile", () => {
  assert.equal(chooseMode(bureau), "complete");
  assert.equal(chooseMode({ ...bureau, width: 390 }), "legere");
  assert.equal(chooseMode({ ...bureau, coarsePointer: true, width: 1024 }), "legere");
  assert.equal(chooseMode({ ...bureau, memory: undefined, cores: undefined }), "complete");
});

test("l'image fixe reste dès qu'un signal l'impose", () => {
  const cas: Partial<Signals>[] = [
    { reducedMotion: true }, { saveData: true }, { webgl2: false }, { memory: 2 }, { cores: 2 },
    { renderer: "Google SwiftShader" }, { renderer: "llvmpipe (LLVM 15)" }, { renderer: "Microsoft Basic Render Driver" },
  ];
  for (const c of cas) assert.equal(chooseMode({ ...bureau, ...c }), "affiche", JSON.stringify(c));
});

test("chaque chapitre retrouve exactement sa pose, et la progression est bornée", () => {
  for (const partition of [PAYSAGE, PORTRAIT]) {
    partition.forEach((p, i) => assert.deepEqual(poseAt(partition, i), p));
    assert.deepEqual(poseAt(partition, -3), partition[0]);
    assert.deepEqual(poseAt(partition, 99), partition[partition.length - 1]);
  }
});

test("la pose tient en début et fin de chapitre et progresse sans retour", () => {
  assert.equal(hold(0.1), 0);
  assert.equal(hold(0.9), 1);
  for (let t = 0; t < 1; t += 0.05) assert.ok(hold(t + 0.05) >= hold(t));
});

test("un cadre étroit recule la caméra ; le 16:9 reste intact", () => {
  assert.equal(fitAspect(PAYSAGE[0]!, 16 / 9), PAYSAGE[0]);
  assert.ok(fitAspect(PAYSAGE[0]!, 1.2).cam[2] > PAYSAGE[0]!.cam[2]);
});

test("la définition baisse par paliers, puis la scène renonce si le mouvement reste saccadé", () => {
  assert.equal(median([30, 10, 20]), 20);
  assert.deepEqual(nextQuality({ level: 0, bad: 1 }, 16, "complete"), { level: 0, bad: 0 });
  assert.deepEqual(nextQuality({ level: 0, bad: 0 }, 25, "complete"), { level: 0, bad: 1 });
  assert.deepEqual(nextQuality({ level: 0, bad: 1 }, 25, "complete"), { level: 1, bad: 0 });
  const dernier = ECHELLES.length - 1;
  assert.equal(nextQuality({ level: dernier, bad: 1 }, 60, "complete").level, -1);
  assert.equal(nextQuality({ level: dernier, bad: 1 }, 30, "complete").level, dernier);
});
