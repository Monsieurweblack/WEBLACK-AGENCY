/**
 * L'étoffe : la photographie des tissus imprimés ondule comme un drap, puis se
 * pose. Seul moment WebGL du site, sans bibliothèque. Chargé quand le cadre
 * approche de l'écran ; l'image d'origine reste dessous et suffit partout où
 * WebGL, le mouvement ou le réseau manquent.
 *
 * L'ondulation s'éteint seule en moins de cinq secondes ; le curseur ou le
 * doigt la relance. À l'arrêt, plus rien ne se calcule.
 */
const COLUMNS = 48;
const ROWS = 60;

const VERTEX = `
attribute vec2 p;
uniform float t, force;
uniform vec2 pointeur, cadrage;
varying vec2 uv;
varying float lueur;
float pli(vec2 q) {
  float d = distance(q, pointeur);
  return force * (sin(q.x * 11.0 + q.y * 4.0 + t * 2.1) * 0.55 + sin(q.y * 9.0 - q.x * 3.0 - t * 1.5) * 0.35 + exp(-d * d * 14.0) * 0.8);
}
void main() {
  float z = pli(p);
  lueur = (pli(p + vec2(0.01, 0.0)) - z) * 2.4 - (pli(p + vec2(0.0, 0.01)) - z) * 1.2;
  uv = (p - 0.5) * cadrage + 0.5;
  vec2 c = (p * 2.0 - 1.0) * (1.0 + force * 0.09 + z * 0.045);
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
}`;
const FRAGMENT = `
precision mediump float;
uniform sampler2D image;
varying vec2 uv;
varying float lueur;
void main() {
  gl_FragColor = vec4(texture2D(image, uv).rgb * (1.0 + lueur), 1.0);
}`;

export async function initEtoffe(frame: HTMLElement): Promise<void> {
  const image = frame.querySelector("img");
  if (!image) return;
  await image.decode().catch(() => undefined);
  if (!image.naturalWidth) return;

  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { alpha: false, antialias: true, powerPreference: "low-power" });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  const points: number[] = [];
  const at = (x: number, y: number) => points.push(x / COLUMNS, y / ROWS);
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLUMNS; x++) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]] as const) at(x + dx, y + dy);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  for (const [name, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, name, value);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const [uTime, uForce, uPointer, uFit] = ["t", "force", "pointeur", "cadrage"].map(uniform);
  let force = 1;
  let visible = false;
  let running = 0;
  let previous = 0;
  let clock = 0;
  let pointer: [number, number] = [0.5, 0.5];

  const draw = () => {
    gl.uniform1f(uTime!, clock);
    gl.uniform1f(uForce!, force);
    gl.uniform2f(uPointer!, ...pointer);
    gl.drawArrays(gl.TRIANGLES, 0, points.length / 2);
  };
  const tick = (now: number) => {
    const elapsed = Math.min(0.05, (now - previous) / 1000);
    previous = now;
    clock += elapsed;
    force *= Math.exp(-elapsed * 0.95);
    if (force < 0.012) force = 0;
    draw();
    running = force && visible ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (running || !visible || !force) return;
    previous = performance.now();
    running = requestAnimationFrame(tick);
  };

  new ResizeObserver(([entry]) => {
    const { width, height } = entry!.contentRect;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    // Même cadrage que object-fit: cover.
    const scale = width / height / (image.naturalWidth / image.naturalHeight);
    gl.uniform2f(uFit!, Math.min(1, scale), Math.min(1, 1 / scale));
    draw();
  }).observe(frame);
  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    wake();
  }, { threshold: 0.2 }).observe(frame);
  frame.addEventListener("pointermove", (event) => {
    const box = frame.getBoundingClientRect();
    pointer = [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height];
    force = Math.min(0.8, force + 0.03);
    wake();
  }, { passive: true });
  // Contexte graphique perdu : la photographie, restée dessous, reprend sa place.
  canvas.addEventListener("webglcontextlost", () => canvas.remove());

  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "etoffe photo";
  frame.append(canvas);
}
