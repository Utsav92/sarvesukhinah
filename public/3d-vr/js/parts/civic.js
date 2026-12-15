import * as THREE from 'three';
import { auto } from '../anatomy.js';
import { M, mat, photo, surface, mesh, box, cyl, at, inst, unitBox, finial, tricolour, mown } from '../helpers.js';
import { railing, beltCourse, gableRoof } from './components.js';
import { drum, domeShell, lantern } from './colonial.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, scatter, along, traffic } from './realism.js';

// The kit of the legislature and other public buildings: windows in stone surrounds by the
// hundred, storeyed blocks dressed with belt courses, a cornice and a parapet, a dome on its drum,
// ridged hip roofs, and the estate such a building stands in (lawn, forecourt, railing, road and
// trees). Everything a builder would otherwise repeat for each wing of an assembly house.

const ROOF = mat('#a39d92', 0.95), IRON = mat('#2b2e2c', 0.6, 0.5);

// A smooth rendered wall in the given colour: lime plaster or paint over brick or concrete, drawn
// without masonry joints, over the plaster photo texture.
export const rendered = (color, roughness = 0.86) => surface(photo(mat(color, roughness), 'plaster'), 'carved');

// Half a disc 1 across and 1 deep standing on y = 0 (0.5 high), its round edge up: the head of a
// round-arched window pane, for inst() at [x, y, z, w, w, depth, ry].
let archHead = null, archBand = null;
const unitArchHead = () => archHead || (archHead = new THREE.CylinderGeometry(0.5, 0.5, 1, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2));
// The moulded ring round that head: a half annulus 0.5 inside and 0.5 + 0.11 outside, 1 deep.
function unitArchBand() {
  if (archBand) return archBand;
  const s = new THREE.Shape();
  s.absarc(0, 0, 0.61, 0, Math.PI, false); s.absarc(0, 0, 0.5, Math.PI, 0, true); s.closePath();
  archBand = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -0.5);
  return archBand;
}

// Windows on plain walls, instanced: spots are [x, y, z, turn], the middle of each sill on the
// wall's face (turn 0 faces +z). Each is a dark pane w wide and h to its head between jambs, on a
// sill and under a lintel, in `trim`; shape 'round' gives it a semicircular head in a moulded ring.
// hood: a projecting slab over the lintel (a chhajja in little); sill: false leaves the sill off.
export function framedWindows(spots, w, h, trim, { shape = 'flat', hood = false, sill = true, pane = M.recess, jamb = Math.min(0.22, w * 0.14) } = {}) {
  const dark = [], frame = [], heads = [], rings = [], round = shape === 'round', hr = round ? h - w / 2 : h;
  for (const [x, y, z, ry = 0] of spots) {
    const sx = Math.sin(ry), cz = Math.cos(ry);
    dark.push([x, y, z, w, hr, 0.06, ry]);
    if (sill) frame.push([x + sx * 0.09, y - 0.18, z + cz * 0.09, w + 2 * jamb + 0.2, 0.18, 0.3, ry]);
    for (const e of [-1, 1]) frame.push([x + cz * e * (w + jamb) / 2 + sx * 0.04, y, z - sx * e * (w + jamb) / 2 + cz * 0.04, jamb, hr, 0.14, ry]);
    if (round) {
      heads.push([x, y + hr, z, w, w, 0.06, ry]);
      rings.push([x + sx * 0.04, y + hr, z + cz * 0.04, w, w, 0.14, ry]);
    } else frame.push([x + sx * 0.05, y + h, z + cz * 0.05, w + 2 * jamb, jamb, 0.16, ry]);
    if (hood) frame.push([x + sx * 0.22, y + h + (round ? jamb * 0.9 : jamb), z + cz * 0.22, w + 2 * jamb + 0.5, 0.12, 0.5, ry]);
  }
  const g = new THREE.Group();
  g.add(inst(unitBox(), dark, pane), inst(unitBox(), frame, trim));
  if (round) g.add(inst(unitArchHead(), heads, pane), inst(unitArchBand(), rings, trim));
  return g;
}

// Where the windows of a plain block go: [x, y, z, turn] spots for framedWindows, on the faces of
// a block w wide and d deep centred on (x, z), one at each height in `ys`, about `pitch` apart,
// `margin` clear of the corners and out of the `skip` ranges [[from, to]] measured along a face
// from its middle. faces: 'front' (+z), 'back', 'left' (-x), 'right'. out: how far off the wall
// to set them, to clear a banded or rusticated face. Appended to `list`.
export function faceSpots(w, d, ys, { x = 0, z = 0, pitch = 3.6, margin = pitch * 0.55, skip = [], faces = ['front', 'back', 'left', 'right'], out = 0, list = [] } = {}) {
  const SIDES = { front: [0, w, d], back: [Math.PI, w, d], left: [-Math.PI / 2, d, w], right: [Math.PI / 2, d, w] };
  for (const f of faces) {
    const [a, len, across] = SIDES[f], n = Math.max(1, Math.floor((len - 2 * margin) / pitch + 1e-6) + 1), p = n > 1 ? (len - 2 * margin) / (n - 1) : 0;
    for (let k = 0; k < n; k++) {
      const lat = n > 1 ? -len / 2 + margin + k * p : 0;
      if (skip.some(([s0, s1]) => lat >= s0 && lat <= s1)) continue;
      for (const y of ys) list.push([x + Math.sin(a) * (across / 2 + out) + Math.cos(a) * lat, y, z + Math.cos(a) * (across / 2 + out) - Math.sin(a) * lat, a]);
    }
  }
  return list;
}

// A storeyed block w wide, d deep and h to its cornice, on y = 0: plain walls in m, a plinth
// course, belt courses at the heights in `courses`, a projecting cornice and a parapet round a flat
// roof, all in `trim`; and rows of framed windows, one row to each [sill, height] in `rows`.
// faces, pitch, skip, margin and out place the windows as in faceSpots; shape and hood dress them as in
// framedWindows. parapet 0 leaves the top bare for a pitched roof.
export function storeyBlock(w, d, h, m, {
  trim = m, rows = [], pitch = 3.6, ww = 1.4, shape = 'flat', hood = false, faces = ['front', 'back', 'left', 'right'], skip = [], margin = pitch * 0.55,
  plinth = 0.9, courses = [], cornice = 0.45, parapet = 0.9, roof = ROOF, out = 0,
} = {}) {
  const g = new THREE.Group();
  g.add(box(w, h, d, m));
  if (plinth) g.add(beltCourse(w, d, 0, plinth, 0.14, trim));
  for (const y of courses) g.add(beltCourse(w, d, y, 0.28, 0.1, trim));
  if (cornice) g.add(box(w + 2 * cornice, 0.32, d + 2 * cornice, trim, 0, h, 0));
  if (parapet) g.add(beltCourse(w - 0.5, d - 0.5, h + 0.32, parapet, 0.24, m), box(w - 0.6, 0.12, d - 0.6, roof, 0, h + 0.32, 0), beltCourse(w - 0.5, d - 0.5, h + 0.32 + parapet, 0.14, 0.32, trim));
  // One instanced set of windows for every row of a kind (a row may give its own width and shape).
  for (const [sill, wh, own = {}] of rows) g.add(framedWindows(faceSpots(w, d, [sill], { pitch, margin, skip, faces, out, ...own }), own.ww || ww, wh, trim, { shape: own.shape || shape, hood }));
  return g;
}

// A dome on its drum, on y = 0: an optional square base, the drum r in radius (round, or with
// `sides` faces) with its windows and pilasters, a cornice, the shell in `shell` turned from one
// of colonial.js's DOME_SHELLS (or a profile), and on top a lantern (lanternH high) or a gilt
// finial (finialH). Its full height is left in userData.top.
export function domeOnDrum(r, m, {
  trim = m, shell = trim, drumH = r * 0.7, sides = 0, windows = sides || 12, win = {}, pilasters = null, columns = null,
  profile = 'round', ribs = 0, base = 0, baseH = 1.2, lanternH = 0, finialH = 0, flare = 0,
} = {}) {
  const g = new THREE.Group();
  let y = 0;
  if (base) { g.add(box(base, baseH, base, m), box(base + 0.5, 0.3, base + 0.5, trim, 0, baseH, 0)); y = baseH + 0.3; }
  g.add(at(drum(r, drumH, m, { sides, flare, trim, windows, win, pilasters, columns, base: [0.25, 0.3], cornice: [0.5, 0.4] }), 0, y, 0));
  y += drumH + 0.4;
  const sh = domeShell(r * 0.97, shell, { profile, ribs });
  g.add(at(sh, 0, y, 0));
  y += sh.userData.top;
  if (lanternH) { g.add(at(lantern(r * 0.17, lanternH, trim, { trim, finial: finialH }), 0, y - 0.05, 0)); y += lanternH + r * 0.37 + finialH * 0.6; }
  else if (finialH) { g.add(cyl(r * 0.1, r * 0.16, 0.3, trim, 0, y - 0.05, 0, 16), at(finial(finialH, M.gild), 0, y + 0.2, 0)); y += finialH; }
  g.userData.top = y;
  return g;
}

// A hipped roof with a ridge over a rectangle w by d, rising h, on y = 0: the ridge runs along
// the longer side and the hips fall at 45° on plan. Closed underneath, so its eaves can overhang.
export function hippedRoof(w, d, h, m) {
  const long = w >= d, a = (long ? w : d) / 2, b = (long ? d : w) / 2, r = a - b;
  const P = (u, y, v) => (long ? [u, y, v] : [v, y, u]);
  const c = [P(-a, 0, -b), P(a, 0, -b), P(a, 0, b), P(-a, 0, b)], e0 = P(-r, h, 0), e1 = P(r, h, 0), pos = [];
  const tri = (A, B, C) => {
    // Wound to face away from the roof's own middle, whichever way the plan was turned.
    const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const mid = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3 - h * 0.4, (A[2] + B[2] + C[2]) / 3];
    pos.push(...(n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] >= 0 ? [A, B, C] : [A, C, B]).flat());
  };
  tri(c[3], c[2], e1); tri(c[3], e1, e0); tri(c[1], c[0], e0); tri(c[1], e0, e1); tri(c[0], c[3], e0); tri(c[2], c[1], e1);
  tri(c[0], c[1], c[2]); tri(c[0], c[2], c[3]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return mesh(geo, m);
}

// A block that tapers or flares: a rectangle w0 by d0 at y = 0 joined to one w1 by d1 at y = h,
// both centred, closed top and bottom. A roof tier whose slopes stop at a flat top, an eave that
// leans out, a battered base.
export function taperBlock(w0, d0, w1, d1, h, m) {
  const a = [[-w0 / 2, 0, -d0 / 2], [w0 / 2, 0, -d0 / 2], [w0 / 2, 0, d0 / 2], [-w0 / 2, 0, d0 / 2]], b = [[-w1 / 2, h, -d1 / 2], [w1 / 2, h, -d1 / 2], [w1 / 2, h, d1 / 2], [-w1 / 2, h, d1 / 2]], pos = [];
  const quad = (A, B, C, D) => pos.push(...A, ...B, ...C, ...A, ...C, ...D);
  for (let k = 0; k < 4; k++) quad(a[(k + 1) % 4], a[k], b[k], b[(k + 1) % 4]);
  quad(b[0], b[3], b[2], b[1]); quad(a[0], a[1], a[2], a[3]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return mesh(geo, m);
}

// A gabled dormer on a roof's slope: a small front w wide and h high with a window, under its own
// gable d long, the ridge running back along z into the roof. Faces +z, on y = 0.
export function dormer(w, h, d, m, roofM) {
  const g = new THREE.Group();
  g.add(box(w, h, d, m, 0, 0, -d / 2), box(w * 0.5, h * 0.62, 0.06, M.recess, 0, h * 0.2, 0.03), at(gableRoof(w + 0.5, d + 0.4, w * 0.36, roofM), 0, h, -d / 2 + 0.2));
  return g;
}

// A storeyed block under a pitched roof: storeyBlock's walls and windows (its options pass
// through), and over them a ridged hip roof in roofM rising roofH, its eaves `over` beyond the
// walls, with `dormers` gabled dormers along each long side.
export function roofedBlock(w, d, h, m, { roofM = ROOF, roofH = Math.min(w, d) * 0.27, over = 0.9, dormers = 0, trim = m, ...opts } = {}) {
  const g = storeyBlock(w, d, h, m, { trim, parapet: 0, cornice: 0.25, ...opts }), long = w >= d, len = long ? w : d, half = (long ? d : w) / 2;
  g.add(at(hippedRoof(w + 2 * over, d + 2 * over, roofH, roofM), 0, h + 0.3, 0));
  // Each dormer's front stands part of the way up the slope and its roof runs back to meet it.
  const slope = roofH / (half + over), rf = half * 0.74, yb = h + 0.3 + roofH * (1 - rf / (half + over)) - 0.15, dd = Math.min(rf, 2.3 / slope);
  for (let k = 0; k < dormers; k++) for (const s of [-1, 1]) {
    const u = -len / 2 + half + ((k + 0.5) * (len - 2 * half)) / dormers, o = dormer(2, 1.5, dd, trim, roofM);
    o.position.set(long ? u : s * rf, yb, long ? s * rf : u);
    o.rotation.y = long ? (s > 0 ? 0 : Math.PI) : s * Math.PI / 2;
    g.add(o);
  }
  return g;
}

// The national flag on a mast with a stepped stone foot, as it stands before a legislature.
export function flagMast(h, m = M.plaster) {
  const g = new THREE.Group();
  g.add(box(2.6, 0.3, 2.6, m), box(1.8, 0.3, 1.8, m, 0, 0.3, 0), box(1.1, 0.5, 1.1, m, 0, 0.6, 0), at(tricolour(h, Math.min(6, h * 0.3)), 0, 1.1, 0));
  return g;
}

// The estate a public building stands in. A mown lawn w wide from z = back to the road; the road
// along the front at z = road (18 m of asphalt between two footpaths, with traffic); a railing on
// a dwarf wall beside it, parted at the `gates` (x positions) between piers of `pier`; a drive up
// from each gate to the forecourt (`court`: [width, depth, z of its middle]); lamps along the
// railing and trees of the region (`kinds`: one for the avenue on the road, one for the grounds,
// one for the belt behind) kept off the `clear` rectangles [x0, x1, z0, z1] (the building, pools).
export function estate(g, {
  w = 320, back = -110, road = 120, gates = [0], court = null, pier = M.plaster, cap = pier, fence = IRON, kinds = ['neem', 'neem', 'mango'], clear = [],
  seed = 7, lawn = M.grass, cars = true, drive = M.path, wall = true, lamps = true,
} = {}) {
  const depth = road - back, zc = (road + back) / 2, hw = w / 2;
  g.add(mown(box(w, 0.15, depth + 50, lawn, 0, 0, zc + 25)));
  g.add(box(w, 0.2, 18, M.asphalt, 0, 0, road + 13), box(w, 0.22, 0.3, mat('#e8e6df', 0.8), 0, 0, road + 13), box(w, 0.24, 4, M.path, 0, 0, road + 2), box(w, 0.24, 4, M.path, 0, 0, road + 24));
  if (court) g.add(box(court[0], 0.21, court[1], drive, 0, 0, court[2]));
  // The railing, open at each gate, and the drives from the gates.
  const edges = [-hw, ...gates.flatMap((x) => [x - 5, x + 5]), hw], f = new THREE.Group(), cz = court ? court[2] + court[1] / 2 : road - 30;
  if (wall) {
    for (let k = 0; k < edges.length; k += 2) {
      const x0 = edges[k], x1 = edges[k + 1];
      if (x1 - x0 < 2) continue;
      f.add(at(railing(x1 - x0, 1.8, 0.12, fence, 3), (x0 + x1) / 2, 0.6, road - 1.4), box(x1 - x0, 0.6, 0.5, pier, (x0 + x1) / 2, 0, road - 1.4));
    }
    for (const x of gates) for (const s of [-1, 1]) f.add(box(1.4, 3.4, 1.4, pier, x + s * 5, 0, road - 1.4), box(1.8, 0.3, 1.8, cap, x + s * 5, 3.4, road - 1.4), cyl(0.25, 0.45, 0.5, cap, x + s * 5, 3.7, road - 1.4, 8));
    g.add(f);
  }
  for (const x of gates) g.add(box(8, 0.2, road - cz + 0.2, drive, x, 0, (road + cz) / 2));
  if (cars) g.add(traffic([[road + 8.5, 1], [road + 17.5, -1]], -hw + 6, hw - 6, { y: 0.2, gap: 36, seed: seed + 3 }));
  if (lamps) g.add(lampPosts(along(Math.round(w / 34), [-hw + 12, road + 1], [hw - 12, road + 1]).filter(([x]) => !gates.some((c) => Math.abs(x - c) < 7)), { h: 5 }));
  // Trees: an avenue along the road, specimens on the lawns either side, a belt behind.
  const off = [...clear, ...gates.map((x) => [x - 9, x + 9, back, road + 30])];
  if (court) off.push([-court[0] / 2 - 4, court[0] / 2 + 4, court[2] - court[1] / 2 - 4, court[2] + court[1] / 2 + 4]);
  g.add(trees(along(Math.round(w / 22), [-hw + 8, road + 24.5], [hw - 8, road + 24.5]), { kind: kinds[0], seed }));
  g.add(trees(scatter(Math.round((w * depth) / (detail.low ? 5200 : 3400)), [-hw + 8, hw - 8, back + 30, road - 12], { seed: seed + 1, gap: 14, avoid: off }), { kind: kinds[1], seed: seed + 1 }));
  g.add(trees(scatter(Math.round(w / (detail.low ? 14 : 9)), [-hw + 6, hw - 6, back - 20, back + 26], { seed: seed + 2, gap: 10, avoid: clear }), { kind: kinds[2], seed: seed + 2 }));
  g.add(shrubs(along(detail.low ? 16 : 40, [-hw + 6, road - 4], [hw - 6, road - 4]).filter(([x]) => !gates.some((c) => Math.abs(x - c) < 8)).map(([x, z]) => [x, z, 1.2]), { seed: seed + 4 }));
}

// Anatomy (js/anatomy.js): what these parts make is tagged as a component by default.
hippedRoof = auto(hippedRoof, 'hiproof');
flagMast = auto(flagMast, 'flag');
