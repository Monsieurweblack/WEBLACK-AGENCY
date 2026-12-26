import { CanvasTexture, CubeTexture, DataTexture, DataUtils, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, MeshBasicMaterial, MeshLambertMaterial, MeshStandardMaterial, RepeatWrapping } from "three";
import type { Material, Texture } from "three";
import envImage from "../../assets/core/env.webp";

/** Rend la main au navigateur entre deux étapes : la page reste réactive pendant l'installation. */
export const souffle = () => new Promise<void>((ok) => setTimeout(ok, 0));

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

/** Reflets précalculés : racine cubique sur 0 à 8, voir scripts/bake-core-env.mjs. */
export async function reflets(): Promise<CubeTexture> {
  const img = new Image();
  img.src = envImage.src;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const table = Uint16Array.from({ length: 256 }, (_, v) => DataUtils.toHalfFloat((v / 255) ** 3 * 8));
  const un = DataUtils.toHalfFloat(1);
  const face = (n: number, x: number, y: number) => {
    const data = new Uint16Array(n * n * 4);
    if (y >= 0) {
      const px = g.getImageData(x, y, n, n).data;
      for (let i = 0; i < px.length; i++) data[i] = i % 4 === 3 ? un : table[px[i]!]!;
    }
    return new DataTexture(data, n, n, undefined, HalfFloatType);
  };
  const cube = async (n: number, y: number) => {
    const faces: DataTexture[] = [];
    for (let f = 0; f < 6; f++) {
      if (n > 32 && y >= 0) await souffle();
      faces.push(face(n, f * n, y));
    }
    return faces;
  };
  // Niveau 0 vide (miroir parfait, aucune matière ne le lit), puis 128 à 8 px. Three.js compte un
  // niveau de moins que l'envoi : le dernier, de 4 px, ne sert qu'à tomber juste.
  const niveaux: DataTexture[][] = [];
  for (let n = 128, y = 0; n >= 8; y += n, n /= 2) niveaux.push(await cube(n, y));
  niveaux.push(await cube(4, -1));
  const t = new CubeTexture((await cube(256, -1)) as unknown as HTMLImageElement[]);
  t.mipmaps = niveaux.map((image) => ({ image })) as unknown as CubeTexture["mipmaps"];
  t.type = HalfFloatType;
  t.colorSpace = LinearSRGBColorSpace;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = false;
  t.isPMREMTexture = true;
  t.needsUpdate = true;
  return t;
}

export interface Matieres {
  textures: readonly Texture[];
  pierre: Material;
  or: Material;
  sol: Material;
  mur: Material;
  dispose(): void;
}

export async function matieres(rendu: Rendu, taille: number): Promise<Matieres> {
  const textures: CanvasTexture[] = [];
  let set: Omit<Matieres, "dispose" | "textures">;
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
    await souffle();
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
    textures,
    dispose() {
      for (const t of textures) t.dispose();
      for (const m of Object.values(set)) m.dispose();
    },
  };
}
