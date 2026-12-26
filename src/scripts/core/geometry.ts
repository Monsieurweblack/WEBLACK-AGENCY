import { BufferAttribute, BufferGeometry, Group, Mesh, Vector3 } from "three";
import type { Material } from "three";
import { ConvexGeometry } from "three/addons/geometries/ConvexGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Pose } from "./director";
import { souffle } from "./materials";

/**
 * Les Trois Masses, construites par code. Un seul profil est tracé, puis
 * coupé : les morceaux se referment donc exactement. Les coupes suivent les
 * angles du monogramme (24,3° et 34,2° depuis la verticale).
 */
type Point = [number, number];

const V = (x: number, y: number, z: number) => new Vector3(x, y, z);
const N = (x: number, y: number, z: number) => V(x, y, z).normalize();
const A1 = Math.tan((24.3 * Math.PI) / 180);
const A2 = Math.tan((34.2 * Math.PI) / 180);
const PROFONDEUR = 1.12;
const FRUIT = 0.045;

/** Garde la part du polygone convexe où a·x + b·y ≤ c. */
function clip(poly: Point[], a: number, b: number, c: number): Point[] {
  const out: Point[] = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length]!;
    const u = a * p[0] + b * p[1] - c;
    const v = a * q[0] + b * q[1] - c;
    if (u <= 1e-9) out.push(p);
    if ((u < -1e-9 && v > 1e-9) || (u > 1e-9 && v < -1e-9)) {
      const t = u / (u - v);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  });
  return out;
}
const gauche = (P: Point[], x: number, y: number, k: number) => clip(P, 1, -k, x - k * y);
const droite = (P: Point[], x: number, y: number, k: number) => clip(P, -1, k, -(x - k * y));
const dessous = (P: Point[], y: number, k: number) => clip(P, -k, 1, y);
const dessus = (P: Point[], y: number, k: number) => clip(P, k, -1, -y);

/** Profil → prisme, légèrement resserré vers le haut. */
const extrude = (poly: Point[], z0: number, z1: number) =>
  poly.flatMap(([x, y]) => [V(x, y, z0 * (1 - FRUIT * y)), V(x, y, z1 * (1 - FRUIT * y))]);

/** Prisme convexe aux arêtes abattues. Les faces de normale `coupes` forment le groupe 1 (or). */
function prisme(points: Vector3[], coupes: Vector3[] = [], chanfrein = 0.018): BufferGeometry {
  const brut = new ConvexGeometry(points);
  const pos = brut.getAttribute("position");
  const faces: { n: Vector3; k: number }[] = [];
  for (let i = 0; i < pos.count; i += 3) {
    const a = new Vector3().fromBufferAttribute(pos, i);
    const b = new Vector3().fromBufferAttribute(pos, i + 1).sub(a);
    const c = new Vector3().fromBufferAttribute(pos, i + 2).sub(a);
    const n = b.cross(c);
    if (n.length() < 1e-7) continue;
    n.normalize();
    const k = n.dot(a);
    if (!faces.some((f) => f.n.dot(n) > 0.9999 && Math.abs(f.k - k) < 1e-4)) faces.push({ n, k });
  }
  brut.dispose();

  const rentres: Vector3[] = [];
  for (const p of points) {
    const autour = faces.filter((f) => Math.abs(f.n.dot(p) - f.k) < 1e-4);
    for (const f of autour) {
      const q = p.clone();
      for (const g of autour) {
        if (g !== f) q.addScaledVector(g.n.clone().addScaledVector(f.n, -g.n.dot(f.n)).normalize(), -chanfrein);
      }
      rentres.push(q);
    }
  }

  const geo = new ConvexGeometry(rentres);
  geo.computeVertexNormals();
  const P = geo.getAttribute("position");
  const NN = geo.getAttribute("normal");
  const uv = new Float32Array(P.count * 2);
  const centre = points.reduce((s, p) => s.add(p), V(0, 0, 0)).divideScalar(points.length);
  const pierre: number[] = [];
  const or: number[] = [];
  const n = new Vector3();
  for (let i = 0; i < P.count; i += 3) {
    n.fromBufferAttribute(NN, i);
    const [ax, ay, az] = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)];
    for (let j = i; j < i + 3; j++) {
      const [x, y, z] = [P.getX(j), P.getY(j), P.getZ(j)];
      const [u, v] = ax > ay && ax > az ? [z, y] : ay > az ? [x, z] : [x, y];
      uv[j * 2] = u * 0.33 + centre.x;
      uv[j * 2 + 1] = v * 0.33 + centre.z;
    }
    (coupes.some((c) => c.dot(n) > 0.995) ? or : pierre).push(i, i + 1, i + 2);
  }
  geo.setAttribute("uv", new BufferAttribute(uv, 2));
  geo.setIndex([...pierre, ...or]);
  geo.addGroup(0, pierre.length, 0);
  if (or.length) geo.addGroup(pierre.length, or.length, 1);
  return geo;
}

export interface Bloc {
  racine: Group;
  poser(p: Pose): void;
  dispose(): void;
}

/** `lamelles` : faux pour la scène légère, dont le Créatif ne s'ouvre jamais. */
export async function construireBloc(pierre: Material, or: Material, lamelles: boolean): Promise<Bloc> {
  const D = PROFONDEUR;
  const geos: BufferGeometry[] = [];
  const mesh = (geo: BufferGeometry) => {
    geos.push(geo);
    const m = new Mesh(geo, geo.groups.length > 1 ? [pierre, or] : pierre);
    m.castShadow = m.receiveShadow = true;
    return m;
  };

  const sommet: Point = [0.42, 6.15];
  const profil: Point[] = [
    [-2.15, 0],
    [2.62, 0],
    [2, sommet[1] - (2 - sommet[0]) / A2],
    sommet,
    [-1.86, sommet[1] - ((sommet[0] + 1.86) / Math.tan((66 * Math.PI) / 180)) * 1.15],
  ];
  const LIT = 0.055; // l'assise est très légèrement oblique
  const HAUT_BASE = 1.22;
  const X_COUPE = 0.62; // Talent | Créatif
  const K_COUPE = -0.085;
  const K_FENTE = A1 * 0.62;

  const base = dessous(profil, HAUT_BASE, LIT);
  const corps = dessus(profil, HAUT_BASE, LIT);
  const partTalent = gauche(corps, X_COUPE, HAUT_BASE, K_COUPE);
  const partCrea = droite(corps, X_COUPE, HAUT_BASE, K_COUPE);
  const nCoupe = N(1, -K_COUPE, 0);
  const nFente = N(1, -K_FENTE, 0);
  const nLit = N(-LIT, 1, 0);

  // Consulting : semelle, sommier, et la structure que leur écart révèle.
  const plein = mesh(prisme(extrude(base, -D, D)));
  const semelle = mesh(prisme(extrude(dessous(base, 0.42, LIT), -D, D), [nLit]));
  const sommier = mesh(prisme(extrude(dessus(base, 0.84, LIT), -D, D), [nLit.clone().negate()]));
  const H = 1.5;
  const voiles = [-1.86, -1.28, -0.3, 0.18, 1.12, 2.02].map((x, i) => {
    const w = [0.2, 0.09, 0.09, 0.3, 0.09, 0.2][i]!;
    const d = H * A1 * (i % 2 ? -0.55 : 0.8) * 0.6;
    const p: Point[] = [[x, 0], [x + w, 0], [x + w + d, H], [x + d, H]];
    return prisme(p.flatMap(([a, b]) => [V(a, b, -D * 0.86), V(a, b, D * 0.86)]), [], 0.01);
  });
  const structure = mesh(mergeGeometries(voiles, false));
  for (const v of voiles) v.dispose();
  structure.position.y = 0.4;

  await souffle();
  // Talent : un fût fendu.
  const talent = new Group();
  const fenteG = mesh(prisme(extrude(gauche(partTalent, -0.98, HAUT_BASE, K_FENTE), -D, D), [nFente]));
  const fenteD = mesh(prisme(extrude(droite(partTalent, -0.98, HAUT_BASE, K_FENTE), -D, D), [nFente.clone().negate(), nCoupe]));
  talent.add(fenteG, fenteD);

  await souffle();
  // Créatif : la même masse débitée en cinq lames, articulées sur la coupe.
  const crea = new Group();
  const LAMES = 5;
  // Tant que les lames sont serrées, un seul volume les remplace : dix appels de moins.
  const creaPlein = mesh(prisme(extrude(partCrea, -D, D), [nCoupe.clone().negate()]));
  crea.add(creaPlein);
  const lames: { axe: Group; zc: number }[] = [];
  for (let i = 0; i < (lamelles ? LAMES : 0); i++) {
    await souffle();
    const z0 = -D + (2 * D * i) / LAMES;
    const z1 = -D + (2 * D * (i + 1)) / LAMES;
    const zc = (z0 + z1) / 2;
    const coupes = [nCoupe.clone().negate()];
    if (i < LAMES - 1) coupes.push(V(0, 0, 1), N(0, FRUIT * z1, 1));
    const m = mesh(prisme(extrude(partCrea, z0, z1), coupes, 0.01));
    m.position.set(-X_COUPE, 0, -zc);
    const axe = new Group();
    axe.position.set(X_COUPE, 0, zc);
    axe.add(m);
    crea.add(axe);
    lames.push({ axe, zc });
  }

  const racine = new Group();
  racine.add(plein, semelle, sommier, structure, talent, crea);

  return {
    racine,
    poser(p) {
      const ouvert = p.cons > 0.004;
      const eventail = lamelles && p.crea > 0.004;
      creaPlein.visible = !eventail;
      plein.visible = !ouvert;
      semelle.visible = sommier.visible = structure.visible = ouvert;
      sommier.position.y = p.cons;
      structure.scale.y = (0.48 + p.cons) / H;
      racine.rotation.y = p.rot;
      talent.position.set(-p.split * 0.1, p.cons + p.split * 0.13, 0);
      crea.position.set(p.split * 0.16, p.cons + p.split * 0.13, 0);
      fenteG.position.x = -p.talent * 0.5;
      fenteG.rotation.z = p.talent * 0.02;
      fenteD.position.x = p.talent * 0.12;
      lames.forEach(({ axe, zc }, i) => {
        axe.visible = eventail;
        const k = LAMES - 1 - i;
        axe.rotation.y = p.crea * (k * 0.25 - 0.06);
        axe.position.z = zc - p.crea * 0.05 * k;
        axe.position.x = X_COUPE + p.crea * (0.12 + k * 0.02);
      });
    },
    dispose() {
      for (const g of geos) g.dispose();
    },
  };
}
