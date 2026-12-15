/**
 * Disintegration for the large background pictures, in the style of Gaussian splats: the picture being replaced
 * loosens, left to right, into thousands of soft, stretched, see-through specks that swirl away and uncover the next
 * one. Only the background does this; cards and text are left alone. Drawn on the graphics card (WebGL).
 *
 * `frame` is the ".billboard-frame", `old` its layer showing the outgoing picture. Returns a function that removes
 * the effect, or null if it cannot run (the caller's ordinary cross-fade then shows).
 */
const CELL = 4; // px of picture behind each splat
const SWEEP = 800, SCATTER = 260, LIFE = 750; // ms

// when a cell comes loose; both shaders use it, so the picture opens exactly where a splat leaves
const COMMON = `
precision highp float;
uniform vec2 size; uniform float time;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float release(vec2 cell) { return cell.x * ${CELL}.0 / size.x * ${SWEEP}.0 + hash(cell) * ${SCATTER}.0; }
`;
const PICTURE_VERTEX = `attribute vec2 corner; varying vec2 at; void main() { at = corner; gl_Position = vec4(corner.x * 2.0 - 1.0, 1.0 - corner.y * 2.0, 0.0, 1.0); }`;
const PICTURE_FRAGMENT = `${COMMON}
uniform sampler2D picture; varying vec2 at;
void main() {
  float gone = clamp((time - release(floor(at * size / ${CELL}.0))) / 90.0, 0.0, 1.0);
  gl_FragColor = vec4(texture2D(picture, at).rgb, 1.0) * (1.0 - gone);
}`;
const SPLAT_VERTEX = `${COMMON}
uniform float density;
attribute vec2 cell; attribute vec3 colour;
varying vec3 tone; varying float alpha; varying vec2 turn; varying float stretch;
void main() {
  float t = (time - release(cell)) / ${LIFE}.0;
  if (t <= 0.0 || t >= 1.0) { gl_Position = vec4(2.0, 2.0, 0.0, 1.0); gl_PointSize = 0.0; alpha = 0.0; return; }
  float a = hash(cell + 7.1), b = hash(cell + 19.7), depth = 0.5 + hash(cell + 3.3);
  vec2 drift = vec2(20.0 + a * 190.0, -140.0 + b * 170.0) * depth;
  vec2 swirl = vec2(sin(cell.y * 0.09 + t * 5.0), cos(cell.x * 0.07 + t * 4.0)) * 34.0 * t;
  vec2 at = (cell + 0.5) * ${CELL}.0 + drift * t * (0.4 + t) + swirl + vec2(0.0, 60.0 * t * t);
  gl_Position = vec4(at.x / size.x * 2.0 - 1.0, 1.0 - at.y / size.y * 2.0, 0.0, 1.0);
  // each splat swells a little as it loosens, then thins out
  gl_PointSize = (6.0 + 7.0 * sin(3.14159 * t) * depth) * density;
  float angle = atan(drift.y + 120.0 * t, drift.x) + (a - 0.5);
  turn = vec2(cos(angle), sin(angle));
  stretch = mix(1.0, 0.32, min(1.0, t * 3.0));
  tone = colour * (1.0 + 0.35 * sin(3.14159 * t) * b);
  alpha = (1.0 - t * t) * 0.9;
}`;
const SPLAT_FRAGMENT = `precision mediump float;
varying vec3 tone; varying float alpha; varying vec2 turn; varying float stretch;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  vec2 q = vec2(dot(p, turn), dot(p, vec2(-turn.y, turn.x)) / stretch);
  float a = alpha * exp(-dot(q, q) * 3.6);   // the Gaussian falloff
  gl_FragColor = vec4(tone * a, a);
}`;

type Stage = ReturnType<typeof createStage>;
// one context for the whole visit: browsers allow only a handful
let stage: Stage | undefined;

function createStage() {
  const canvas = document.createElement("canvas");
  canvas.className = "billboard-dust";
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const program = (vertex: string, fragment: string) => {
    const made = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    return gl.getProgramParameter(made, gl.LINK_STATUS) ? made : null;
  };
  const picture = program(PICTURE_VERTEX, PICTURE_FRAGMENT), splats = program(SPLAT_VERTEX, SPLAT_FRAGMENT);
  if (!picture || !splats) return null;
  const quad = gl.createBuffer()!, points = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return { canvas, gl, picture, splats, quad, points, request: 0 };
}

/** Pictures from other sites, loaded with CORS so their pixels can be read; filled in by the billboard before a change. */
export const corsPictures = new Map<string, HTMLImageElement>();

export function disintegrateBackdrop(frame: HTMLElement, old: HTMLElement, url: string): (() => void) | null {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  const image = corsPictures.get(url) ?? new Image();
  if (!image.src) { if (/^https?:\/\//.test(url)) image.crossOrigin = "anonymous"; image.src = url; }
  const width = frame.clientWidth, height = frame.clientHeight;
  if (!image.complete || !image.naturalWidth || !width || !height) return null;
  if (stage === undefined || stage?.gl.isContextLost()) stage = createStage();
  if (!stage) return null;
  const { canvas, gl, picture, splats, quad, points } = stage;

  // redraw the outgoing picture exactly as it is showing: same crop, same slow zoom
  const style = getComputedStyle(old);
  const zoom = new DOMMatrix(style.transform === "none" ? undefined : style.transform).a || 1;
  const down = parseFloat(style.backgroundPosition.split(" ")[1] ?? "50") / 100;
  const copy = document.createElement("canvas");
  copy.width = width; copy.height = height;
  const art = copy.getContext("2d", { willReadFrequently: true })!;
  const cover = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const w = image.naturalWidth * cover, h = image.naturalHeight * cover;
  art.translate(width / 2, height / 2); art.scale(zoom, zoom); art.translate(-width / 2, -height / 2);
  art.drawImage(image, (width - w) / 2, (height - h) * down, w, h);

  // one splat per cell: its place in the grid and its colour
  const cols = Math.ceil(width / CELL), rows = Math.ceil(height / CELL), count = cols * rows;
  let pixels: Uint8ClampedArray;
  try { pixels = art.getImageData(0, 0, width, height).data; } catch { return null; } // a picture that does not allow reading cross-fades instead
  const data = new Float32Array(count * 5);
  for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i += 5) {
    const at = (Math.min(height - 1, r * CELL + 2) * width + Math.min(width - 1, c * CELL + 2)) * 4;
    data.set([c, r, pixels[at] / 255, pixels[at + 1] / 255, pixels[at + 2] / 255], i);
  }

  const density = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = width * density; canvas.height = height * density;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, copy);
  gl.bindBuffer(gl.ARRAY_BUFFER, points);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

  const attribute = (made: WebGLProgram, name: string, length: number, stride: number, offset: number) => {
    const at = gl.getAttribLocation(made, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, length, gl.FLOAT, false, stride, offset);
    return at;
  };
  const select = (made: WebGLProgram, time: number) => {
    gl.useProgram(made);
    gl.uniform2f(gl.getUniformLocation(made, "size"), width, height);
    gl.uniform1f(gl.getUniformLocation(made, "time"), time);
  };
  const draw = (time: number) => {
    gl.clear(gl.COLOR_BUFFER_BIT);
    select(picture, time);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    const corner = attribute(picture, "corner", 2, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(corner);
    select(splats, time);
    gl.uniform1f(gl.getUniformLocation(splats, "density"), density);
    gl.bindBuffer(gl.ARRAY_BUFFER, points);
    const used = [attribute(splats, "cell", 2, 20, 0), attribute(splats, "colour", 3, 20, 8)];
    gl.drawArrays(gl.POINTS, 0, count);
    used.forEach((at) => gl.disableVertexAttribArray(at));
  };

  const current = stage;
  cancelAnimationFrame(current.request);
  let from = 0;
  const step = (now: number) => {
    from ||= now;
    draw(now - from);
    if (now - from < SWEEP + SCATTER + LIFE) current.request = requestAnimationFrame(step); else canvas.remove();
  };
  draw(0);
  frame.querySelector(".billboard-shade")?.before(canvas);
  current.request = requestAnimationFrame(step);
  return () => { cancelAnimationFrame(current.request); canvas.remove(); };
}
