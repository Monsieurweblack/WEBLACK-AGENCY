import { BufferAttribute, BufferGeometry, Group, Mesh, Vector3 } from "three";
import type { Material } from "three";
import { ConvexGeometry } from "three/addons/geometries/ConvexGeometry.js";
import type { Pose } from "./director";
import { souffle } from "./materials";
import { TRACE, type Point } from "./trace";

/** Le W du logo, en volume : quatre pièces, qui s’ouvrent selon la division. Tracé : trace.ts. */
const ECHELLE = 0.0071;
/** Pixels du logo → scène : centré, l'oblique posée au sol. */
const contour = (P: Point[]): Point[] => P.map(([x, y]) => [(x - 543) * ECHELLE, (912 - y) * ECHELLE]);

const V = (x: number, y: number, z: number) => new Vector3(x, y, z);
const PROFONDEUR = 0.24;
const FACE = V(0, 0, 1);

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
const dessous = (P: Point[], y: number) => clip(P, 0, 1, y);
const dessus = (P: Point[], y: number) => clip(P, 0, -1, -y);

/** Profil → prisme droit. */
const extrude = (poly: Point[], z0: number, z1: number) => poly.flatMap(([x, y]) => [V(x, y, z0), V(x, y, z1)]);

/** Prisme convexe aux arêtes abattues. Les faces de normale `coupes` forment le groupe 1 (or). */
function prisme(points: Vector3[], coupes: Vector3[] = [], chanfrein = 0.011): BufferGeometry {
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

/** `complet` : faux pour la scène légère, dont le Créatif et le Consulting ne s'ouvrent jamais. */
export async function construireBloc(pierre: Material, or: Material, complet: boolean): Promise<Bloc> {
  const D = PROFONDEUR;
  const geos: BufferGeometry[] = [];
  const mesh = (geo: BufferGeometry) => {
    geos.push(geo);
    const m = new Mesh(geo, geo.groups.length > 1 ? [pierre, or] : pierre);
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  const racine = new Group();
  const piece = () => {
    const g = new Group();
    racine.add(g);
    return g;
  };
  // Face dorée, flancs de pierre noire : l'or du logo, l'épaisseur en plus.
  const volume = (P: Point[]) => mesh(prisme(extrude(P, -D, D), [FACE]));

  const barre = piece();
  const grande = piece();
  const triangle = piece();
  const oblique = piece();
  const plein = {
    barre: volume(contour(TRACE.barre)),
    grande: volume(contour(TRACE.grande)),
    oblique: volume(contour(TRACE.oblique)),
  };
  barre.add(plein.barre);
  grande.add(plein.grande);
  triangle.add(volume(contour(TRACE.triangle)));
  oblique.add(plein.oblique);
  await souffle();

  // Consulting : des joints fins, au même niveau sur les deux barres ; le dernier s'aligne sur la tête de la petite.
  const JOINTS = [1.6, 2.72, 3.841];
  const assises: { m: Mesh; rang: number }[] = [];
  // Créatif : l'oblique tranchée en cinq lames, qui s'ouvrent en éventail depuis le sol.
  const LAMES = 5;
  const lames: { axe: Group; i: number }[] = [];
  if (complet) {
    for (const [groupe, trace] of [[barre, TRACE.barre], [grande, TRACE.grande]] as const) {
      const P = contour([...trace]);
      const niveaux = [0, ...JOINTS, 9];
      for (let rang = 0; rang < niveaux.length - 1; rang++) {
        const Q = dessus(dessous(P, niveaux[rang + 1]!), niveaux[rang]!);
        if (Q.length < 3) continue;
        const m = mesh(prisme(extrude(Q, -D, D), [FACE], 0.008));
        groupe.add(m);
        assises.push({ m, rang });
      }
      await souffle();
    }
    const P = contour(TRACE.oblique);
    const pied = (P[2]![0] + P[3]![0]) / 2;
    for (let i = 0; i < LAMES; i++) {
      const z0 = -D + (2 * D * i) / LAMES;
      const m = mesh(prisme(extrude(P, z0, z0 + (2 * D) / LAMES), [FACE], 0.005));
      m.position.x = -pied;
      const axe = new Group();
      axe.position.x = pied;
      axe.add(m);
      oblique.add(axe);
      lames.push({ axe, i });
    }
  }

  return {
    racine,
    poser(p) {
      const eventail = complet && p.crea > 0.004;
      const rangs = complet && p.cons > 0.004;
      plein.oblique.visible = !eventail;
      plein.barre.visible = plein.grande.visible = !rangs;
      racine.rotation.y = p.rot;
      // Les pièces glissent dans la profondeur : de face, le W reste entier.
      barre.position.z = -p.split * 0.9;
      grande.position.z = p.talent * 0.5;
      triangle.position.z = p.split * 0.45;
      oblique.position.z = p.split * 1;
      for (const { m, rang } of assises) {
        m.visible = rangs;
        m.position.y = p.cons * 0.05 * rang;
      }
      triangle.position.y = p.cons * 0.05 * 3;
      for (const { axe, i } of lames) {
        axe.visible = eventail;
        axe.rotation.z = p.crea * (LAMES - 1 - i) * 0.075;
        axe.position.z = p.crea * (i - 2) * 0.1;
      }
    },
    dispose() {
      for (const g of geos) g.dispose();
    },
  };
}
