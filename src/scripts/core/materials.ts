import { CanvasTexture, MeshBasicMaterial, MeshLambertMaterial, MeshStandardMaterial, RepeatWrapping } from "three";
import type { Material } from "three";

/** Paliers du prototype : la forme seule, puis la lumière, puis les matières. */
export type Rendu = "gris" | "lumiere" | "matiere";

/** Tirage pseudo-aléatoire fixe : la même pierre à chaque visite. */
function tirage() {
  let s = 77;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function texture(kind: "pierre" | "brosse", n: number) {
  const rnd = tirage();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = n;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#808080";
  g.fillRect(0, 0, n, n);
  if (kind === "pierre") {
    // Bruit à cinq échelles, du grand nuage au grain.
    for (const [cell, alpha] of [[6, 0.32], [17, 0.22], [52, 0.18], [190, 0.22], [n / 2, 0.14]] as const) {
      const t = document.createElement("canvas");
      t.width = t.height = cell;
      const q = t.getContext("2d")!;
      const d = q.createImageData(cell, cell);
      const px = new Uint32Array(d.data.buffer);
      for (let i = 0; i < px.length; i++) {
        const v = (rnd() * 255) | 0;
        px[i] = 0xff000000 | (v << 16) | (v << 8) | v;
      }
      q.putImageData(d, 0, 0);
      g.globalAlpha = alpha;
      g.imageSmoothingQuality = "high";
      g.drawImage(t, 0, 0, n, n);
    }
    g.globalAlpha = 1;
  } else {
    for (let y = 0; y < n; y++) {
      const v = (110 + rnd() * 50) | 0;
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(0, y, n, 1);
    }
  }
  const t = new CanvasTexture(canvas);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

export interface Matieres {
  pierre: Material;
  or: Material;
  sol: Material;
  mur: Material;
  dispose(): void;
}

export function matieres(rendu: Rendu, taille: number): Matieres {
  const textures: CanvasTexture[] = [];
  let set: Omit<Matieres, "dispose">;
  if (rendu === "gris") {
    set = {
      pierre: new MeshLambertMaterial({ color: 0x8c8c8c }),
      or: new MeshLambertMaterial({ color: 0xb4b4b4 }),
      sol: new MeshBasicMaterial({ color: 0x242424 }),
      mur: new MeshBasicMaterial({ color: 0x1b1b1b }),
    };
  } else if (rendu === "lumiere") {
    const plein = (color: number) => new MeshStandardMaterial({ color, roughness: 0.85 });
    set = { pierre: plein(0x3a3a3a), or: plein(0x8a8a8a), sol: plein(0x161616), mur: plein(0x363636) };
  } else {
    const pierre = texture("pierre", taille);
    const brosse = texture("brosse", taille / 2);
    textures.push(pierre, brosse);
    set = {
      pierre: new MeshStandardMaterial({ color: 0x171615, roughness: 0.7, roughnessMap: pierre, bumpMap: pierre, bumpScale: 0.55 }),
      or: new MeshStandardMaterial({ color: 0xa9824a, roughness: 0.62, roughnessMap: brosse, metalness: 1, envMapIntensity: 0.8 }),
      sol: new MeshStandardMaterial({ color: 0x12110f, roughness: 0.62, envMapIntensity: 0.25 }),
      mur: new MeshStandardMaterial({ color: 0x3a3733, roughness: 1, envMapIntensity: 0.2 }),
    };
  }
  return {
    ...set,
    dispose() {
      for (const t of textures) t.dispose();
      for (const m of Object.values(set)) m.dispose();
    },
  };
}
