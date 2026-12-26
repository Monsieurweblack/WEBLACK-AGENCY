import {
  AgXToneMapping, AddEquation, Color, CustomBlending, FloatType, Fog, Group, HalfFloatType, HemisphereLight,
  Mesh, NearestFilter, NoBlending, OneFactor, OneMinusSrcAlphaFactor, Object3D, OrthographicCamera, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, SpotLight, SrcAlphaFactor,
  Vector2, WebGLRenderer, WebGLRenderTarget,
} from "three";
import { construireBloc } from "./geometry";
import { matieres, reflets, souffle, type Rendu } from "./materials";
import type { Pose } from "./director";

/**
 * Le moteur. Une image par appel à render(). Tant que rien ne bouge, chaque
 * appel suivant AFFINE la même image : lampes et cadrage tremblent d'un rien,
 * les passages se moyennent. Ombres douces et bords lisses s'installent en
 * une demi-seconde, sans surcoût pendant le mouvement. Au bout de PASSES,
 * il n'y a plus rien à calculer : la carte graphique se met au repos.
 */
export interface Options {
  mode: "complete" | "legere";
  rendu: Rendu;
  /** Passages d’affinage ; davantage pour les images fixes (scripts/core-stills.mjs). */
  passes?: number;
}

const VERTEX = "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";

export async function creerScene(gl: WebGL2RenderingContext, { mode, rendu, passes }: Options) {
  const complete = mode === "complete";
  const PASSES = passes ?? (complete ? 28 : 16);
  const renderer = new WebGLRenderer({ canvas: gl.canvas as HTMLCanvasElement, context: gl, antialias: false, alpha: false, powerPreference: "default" });
  renderer.toneMapping = AgXToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = rendu !== "gris";
  renderer.shadowMap.type = PCFShadowMap;
  renderer.info.autoReset = false;

  const scene = new Scene();
  scene.background = new Color(0x050505);
  scene.fog = new Fog(0x0a0a0a, 30, 62);
  const camera = new PerspectiveCamera(28, 1, 0.5, 60);
  await souffle();
  const mat = await matieres(rendu, complete ? 1024 : 512);
  await souffle();
  const bloc = await construireBloc(mat.pierre, mat.or, complete);
  scene.add(bloc.racine);
  // Reflet dans le sol noir : le même objet, retourné sous un sol à peine transparent.
  const reflet = new Group();
  reflet.scale.y = -1;
  reflet.add(bloc.racine.clone());
  reflet.traverse((o) => (o.castShadow = false));
  const paires: [Object3D, Object3D][] = [];
  const apparier = (a: Object3D, b: Object3D) => {
    paires.push([a, b]);
    a.children.forEach((c, i) => apparier(c, b.children[i]!));
  };
  apparier(bloc.racine, reflet.children[0]!);
  scene.add(reflet);
  await souffle();

  const plan = new PlaneGeometry(80, 80);
  const sol = new Mesh(plan, mat.sol);
  sol.rotation.x = -Math.PI / 2;
  sol.receiveShadow = true;
  sol.renderOrder = 1; // après le bloc : ce qu'il cache n'est pas calculé

  const mur = new Mesh(plan, mat.mur);
  mur.position.set(0, 40, -9); // s’arrête au sol, que l’on voit à peine au travers
  mur.renderOrder = 2;
  scene.add(sol, mur);

  const courante = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: complete ? 4 : 2 });
  // Les programmes graphiques se compilent en parallèle, avant la première image et non pendant.
  const prechauffer = async (s: Scene, c: PerspectiveCamera | OrthographicCamera, cible: WebGLRenderTarget | null) => {
    renderer.setRenderTarget(cible);
    const pret = renderer.compileAsync(s, c);
    renderer.setRenderTarget(null);
    await pret;
  };

  // Reflets : un studio neutre de quatre panneaux, précalculé (scripts/bake-core-env.mjs).
  const env = rendu === "matiere" ? await reflets() : null;
  scene.environment = env;
  // Reflets propres aux flancs : seule façon de les atténuer, pour garder un vrai noir.
  if (env) mat.pierre.envMap = env;
  for (const t of env ? [...mat.textures, env] : mat.textures) {
    await souffle();
    renderer.initTexture(t);
  }

  const spot = (teinte: number, angle: number, ombre: number) => {
    const l = new SpotLight(teinte, 0, 0, angle, 0.9, 1.2);
    l.target.position.set(0, 2.6, 0);
    if (ombre) {
      l.castShadow = true;
      l.shadow.mapSize.set(ombre, ombre);
      l.shadow.bias = -0.0004;
      l.shadow.normalBias = 0.02;
      l.shadow.camera.near = 2;
      l.shadow.camera.far = 40;
      l.shadow.radius = 4;
    }
    scene.add(l, l.target);
    return l;
  };
  // Une ombre portée par la lampe principale, une seconde sur ordinateur pour le contre-jour.
  const key = spot(0xffeeda, 0.42, complete ? 1024 : 512);
  const rim = spot(0xf3ece2, 0.4, complete ? 1024 : 0);
  const top = spot(0xffffff, 0.5, 0);
  const wash = new SpotLight(0xffeedd, 13, 0, 1.25, 1, 1);
  wash.position.set(0.4, 2.6, -3.6);
  wash.target.position.set(0.4, 3, -9);
  scene.add(wash, wash.target);
  if (rendu === "gris") {
    for (const l of [key, rim, top, wash]) l.visible = false;
    const ciel = new HemisphereLight(0xffffff, 0x303030, 2.2);
    ciel.position.set(-6, 5, 3);
    scene.add(ciel);
  }

  // À l'arrêt : image courante → moyenne → écran. En mouvement : petite image → écran, sans moyenne.
  const mobile = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: complete ? 4 : 2 });
  const moyenne = new WebGLRenderTarget(1, 1, { type: FloatType, depthBuffer: false, minFilter: NearestFilter, magFilter: NearestFilter });
  // Sans extension de mélange flottant, un demi-flottant suffit à 20 ou 40 passes.
  if (!renderer.extensions.has("EXT_float_blend") || !renderer.extensions.has("EXT_color_buffer_float")) moyenne.texture.type = HalfFloatType;
  const mele = new ShaderMaterial({
    uniforms: { t: { value: courante.texture }, k: { value: 1 } },
    vertexShader: VERTEX,
    fragmentShader: "uniform sampler2D t;uniform float k;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,k);}",
    blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor,
    blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor,
    depthTest: false, depthWrite: false, transparent: true, toneMapped: false,
  });
  // Un grain d'un demi-niveau casse les paliers visibles dans les noirs.
  const sortie = new ShaderMaterial({
    uniforms: { t: { value: moyenne.texture } },
    vertexShader: VERTEX,
    fragmentShader:
      "uniform sampler2D t;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.rgb+=(h(gl_FragCoord.xy)-.5)*.012;}",
    blending: NoBlending, depthTest: false, depthWrite: false,
  });
  const quadGeo = new PlaneGeometry(2, 2);
  const quad = new Mesh<PlaneGeometry, ShaderMaterial>(quadGeo, mele);
  quad.frustumCulled = false;
  const ecran = new Scene();
  ecran.add(quad);
  const ortho = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  await prechauffer(scene, camera, courante);
  await prechauffer(ecran, ortho, moyenne);
  quad.material = sortie;
  await prechauffer(ecran, ortho, null);

  const taille = new Vector2(1, 1);
  let passe = 0;
  let pose: Pose | null = null;
  const lumiere = { x: 0, y: 0 };

  /** Suite de Halton : des écarts bien répartis, donc une moyenne qui converge vite. */
  const halton = (i: number, b: number) => {
    let f = 1;
    let r = 0;
    for (let n = i; n > 0; n = Math.floor(n / b)) {
      f /= b;
      r += f * (n % b);
    }
    return r - 0.5;
  };

  return {
    renderer,
    PASSES,
    get passe() {
      return passe;
    },
    taille(w: number, h: number, densite: number) {
      renderer.setPixelRatio(1);
      const W = Math.max(1, Math.round(w * densite));
      const H = Math.max(1, Math.round(h * densite));
      if (taille.x === W && taille.y === H) return;
      taille.set(W, H);
      renderer.setSize(W, H, false);
      courante.setSize(W, H);
      moyenne.setSize(W, H);
      camera.aspect = w / h;
      passe = 0;
    },
    /** Nouvelle pose ou nouveau curseur : la moyenne repart de zéro. */
    poser(p: Pose, curseurX = 0, curseurY = 0) {
      pose = p;
      lumiere.x = curseurX;
      lumiere.y = curseurY;
      bloc.poser(p);
      for (const [a, b] of paires) {
        b.position.copy(a.position);
        b.quaternion.copy(a.quaternion);
        b.visible = a.visible;
      }
      camera.fov = p.fov;
      camera.position.set(p.cam[0] + curseurX * 0.22, p.cam[1] - curseurY * 0.1, p.cam[2]);
      camera.lookAt(p.look[0], p.look[1], p.look[2]);
      camera.updateProjectionMatrix();
      passe = 0;
    },
    /**
     * Rend une passe. Retourne vrai tant que l'image peut encore s'affiner.
     * La première, seule affichée en mouvement, est réduite à `echelle` ; la
     * deuxième la remplace en pleine définition, les suivantes s'y ajoutent.
     */
    render(echelle = 1): boolean {
      if (!pose || passe >= PASSES) return false;
      const i = passe;
      const a = halton(i, 2);
      const b = halton(i, 3);
      const c = halton(i, 5);
      // Première passe : lampes au centre, pour qu'un geste ne fasse pas trembler l'image.
      const j = i === 0 ? 0 : 1;
      const place = (l: SpotLight, p: readonly number[], force: number, etendue: number) => {
        l.intensity = force;
        l.position.set(p[0]! + a * j * etendue + lumiere.x * 1.6, p[1]! + b * j * etendue - lumiere.y * 1.2, p[2]! + c * j * etendue);
      };
      place(key, pose.key, pose.keyPower, 2.4);
      place(rim, pose.rim, pose.rimPower, 2);
      place(top, pose.top, pose.topPower, 6);
      camera.setViewOffset(taille.x, taille.y, a * j, b * j, taille.x, taille.y);
      const vive = i === 0;
      if (vive) mobile.setSize(Math.max(1, Math.round(taille.x * echelle)), Math.max(1, Math.round(taille.y * echelle)));

      renderer.info.reset();
      renderer.setRenderTarget(vive ? mobile : courante);
      renderer.render(scene, camera);
      renderer.autoClear = false;
      if (!vive) {
        quad.material = mele;
        mele.uniforms.k!.value = 1 / i;
        renderer.setRenderTarget(moyenne);
        renderer.render(ecran, ortho);
      }
      quad.material = sortie;
      sortie.uniforms.t!.value = vive ? mobile.texture : moyenne.texture;
      renderer.setRenderTarget(null);
      renderer.render(ecran, ortho);
      renderer.autoClear = true;
      passe++;
      return passe < PASSES;
    },
    dispose() {
      bloc.dispose();
      mat.dispose();
      plan.dispose();
      quadGeo.dispose();
      mele.dispose();
      sortie.dispose();
      mobile.dispose();
      courante.dispose();
      moyenne.dispose();
      env?.dispose();
      key.dispose();
      rim.dispose();
      top.dispose();
      wash.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
