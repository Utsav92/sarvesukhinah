import * as THREE from 'three';
import { part, tagged } from '../anatomy.js';
import { mat, photo, box, cyl, at, onFace, FACES, chhatri } from '../helpers.js';
import { mergeByMaterial, chhajja, jali, windowFrame } from '../parts/components.js';
import { arcadeSkin, cellRow } from '../parts/mughal.js';
import { steps } from '../parts/doorways.js';
import { storeyBlock, domeOnDrum } from '../parts/civic.js';
import { addDetails } from '../details/vidhan-bhavan-lucknow.js';
import { detail } from '../detail.js';

// Vidhan Bhavan, Lucknow (1922–28), the Council House of the United Provinces, credited to Sir
// Swinton Jacob and Heera Singh. After photographs of its front on Vidhan Sabha Marg: a crescent
// of two storeys in buff Mirzapur (Chunar) sandstone, about 200 m from end to end, its hollow
// towards the road. The middle stands forward and higher: a frontispiece of three tall arches
// between eight-sided turrets, and over it an eight-sided drum with a window in each face under a
// ribbed, pointed dome and its lantern (some 50 m up, estimated from the storeys). Either side
// run arcaded verandahs, round arches below and above, in four straight lengths that turn a few
// degrees at each pier, to a domed pavilion at each end. No measured drawings were found: the
// sizes are worked out from the storey heights in the photographs.
// The front faces +z. Shared with the detail file through LK.
export const LK = { G: 7, T: 14, vd: 2.6, CW: 46, CD: 44, CZ: 6, CH: 19, FL: 19, N: 4, turn: 0.085, WD: 15, PV: 15 };
export const BUFF = photo(mat('#d8c193', 0.85), 'sandstone'), LIGHT = mat('#e7d7b0', 0.8), DOME = mat('#dccb9f', 0.75);

// Where the k-th length of a wing stands, on the side s (-1 or 1): its middle (x, z), the turn to
// give it (a), and its far end (ex, ez), where the next length or the end pavilion begins. Each
// length swings `turn` further towards the road than the one before.
export function facetAt(s, k) {
  const { CW, FL, turn, CZ } = LK;
  let x = CW / 2, z = CZ;
  for (let i = 0; i < k; i++) { x += Math.cos((i + 1) * turn) * FL; z += Math.sin((i + 1) * turn) * FL; }
  const t = (k + 1) * turn, dx = Math.cos(t), dz = Math.sin(t);
  return { x: s * (x + dx * FL / 2), z: z + dz * FL / 2, a: -s * t, ex: s * (x + dx * FL), ez: z + dz * FL, dx: s * dx, dz };
}

// One straight length of a wing, len long, its verandahs' face at z = 0 and the rooms behind:
// five round arches on each floor, a pierced parapet between the upper piers, an eave over each.
function facet(len) {
  const { G, T, vd, WD } = LK, g = new THREE.Group(), n = 5, p = len / n;
  g.add(box(len, T, WD - vd, BUFF, 0, 0, -vd - (WD - vd) / 2), box(len - 0.6, 0.3, WD - 1, mat('#a89f8c', 0.95), 0, T + 0.1, -WD / 2));
  g.add(at(arcadeSkin(len, G, cellRow(n, p, 0.5, p - 1.5, 5.4), vd, BUFF, { trim: LIGHT, pointed: false, fill: 'room', ring: !detail.low }), 0, 0, -vd));
  g.add(at(arcadeSkin(len, T - G, cellRow(n, p, 1.1, p - 1.7, 4.9), vd, BUFF, { trim: LIGHT, pointed: false, fill: 'room', ring: !detail.low }), 0, G, -vd));
  g.add(box(len, 0.9, 0.14, jali(LIGHT), 0, G + 0.2, -0.35));
  for (const y of [G, T]) g.add(at(chhajja(len, 1.3, 0.42, 0.14, LIGHT), 0, y + 0.3, 0.02));
  g.add(box(len, 1.1, 0.5, BUFF, 0, T + 0.3, -0.3), box(len, 0.16, 0.7, LIGHT, 0, T + 1.4, -0.3));
  // Windows to the back.
  const back = [];
  for (let k = 0; k < n; k++) for (const y of [1.6, G + 1.4]) back.push(onFace(at(windowFrame(1.5, 3.2, LIGHT, { shape: 'round', frame: 0.2 }), 0, y, 0), Math.PI, WD + 0.02, (k - (n - 1) / 2) * p));
  if (!detail.low) g.add(...back);
  return mergeByMaterial(g);
}

// The eight-sided pier at each turn of a wing: a turret rising past the parapet to a chhatri.
function pier() {
  const { T } = LK, g = new THREE.Group(), o = cyl(1.5, 1.6, T + 2, BUFF, 0, 0, 0, 8);
  o.rotation.y = Math.PI / 8;
  g.add(o, cyl(1.9, 1.9, 0.3, LIGHT, 0, T + 2, 0, 8), at(chhatri(1.5, 4.2, LIGHT, DOME), 0, T + 2.3, 0));
  for (const y of [7, T]) g.add(cyl(1.75, 1.75, 0.3, LIGHT, 0, y, 0, 8));
  return g;
}

// A pavilion at the end of each wing: a taller block with three arches a floor on every face,
// under a small dome on an eight-sided drum.
function pavilion() {
  const { G, T, PV } = LK, g = new THREE.Group(), h = T + 3;
  g.add(box(PV - 1.6, h, PV - 1.6, BUFF));
  for (const a of FACES) {
    g.add(onFace(arcadeSkin(PV, h, [...cellRow(3, 4.2, 0.6, 2.6, 5.2), ...cellRow(3, 4.2, G + 1.1, 2.4, 4.8)].map((c) => [...c, 'jali']), 0.8, BUFF, { trim: LIGHT, pointed: false }), a, PV / 2 - 0.8));
    for (const y of [G, h]) g.add(onFace(at(chhajja(PV + 0.4, 1.3, 0.42, 0.14, LIGHT), 0, y + 0.3, 0), a, PV / 2 + 0.02));
  }
  g.add(box(PV - 0.6, 1.2, PV - 0.6, BUFF, 0, h + 0.3, 0));
  const d = domeOnDrum(3.6, BUFF, { trim: LIGHT, shell: DOME, sides: 8, drumH: 2.8, profile: 'tall', ribs: 16, finialH: 2.2, win: { w: 1, h: 1.7, y: 0.5 } });
  g.add(at(d, 0, h + 1.5, 0));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(at(chhatri(1.1, 3.2, LIGHT, DOME), x * (PV / 2 - 1.6), h + 1.5, z * (PV / 2 - 1.6)));
  return g;
}

export function buildVidhanBhavanLucknow() {
  const g = new THREE.Group(), f = new THREE.Group(), { G, T, CW, CD, CZ, CH, FL, N, PV } = LK;
  g.add(f);

  /* The wings: four lengths a side, a turret at every turn, a domed pavilion at the end. */
  for (const s of [-1, 1]) {
    for (let k = 0; k < N; k++) {
      const q = facetAt(s, k), o = facet(FL + 0.5);
      o.position.set(q.x, 0, q.z); o.rotation.y = q.a;
      f.add(part('wing', o));
      if (k < N - 1) f.add(at(mergeByMaterial(pier()), q.ex, 0, q.ez + 0.3));
    }
    const e = facetAt(s, N - 1), pv = mergeByMaterial(pavilion());
    pv.position.set(e.ex + e.dx * (PV / 2 - 0.5), 0, e.ez + e.dz * (PV / 2 - 0.5) - 2.5); pv.rotation.y = e.a;
    f.add(part('pavilion', pv));
  }

  /* The middle block: taller and forward of the wings, with the chamber behind it. */
  const c = new THREE.Group(), fz = CZ + 6;
  c.add(at(storeyBlock(CW, CD, CH, BUFF, { trim: LIGHT, rows: [[1.6, 3.4], [G + 1.4, 3.2], [T + 0.9, 2.6]], shape: 'round', pitch: 4.2, ww: 1.5, faces: ['back', 'left', 'right'], courses: [G, T], parapet: 1.2 }), 0, 0, fz - CD / 2));
  // The frontispiece: three tall arches through both storeys and a row of windows over them,
  // between eight-sided turrets.
  const FW = 30, FH = CH + 3.2, fd = 3;
  c.add(box(FW, FH, 6, BUFF, 0, 0, fz + 0.02), at(arcadeSkin(FW, FH, [...cellRow(3, 8.6, 0, 6, 12.6).map((q) => [...q, 'room']), ...cellRow(5, 5, 14.6, 2.4, 4.6).map((q) => [...q, 'jali'])], fd, BUFF, { trim: LIGHT, pointed: false }), 0, 0, fz + 3));
  c.add(at(chhajja(FW + 0.6, 1.6, 0.5, 0.16, LIGHT), 0, FH + 0.3, fz + 3 + fd), box(FW, 1.4, 0.6, BUFF, 0, FH + 0.3, fz + 3 + fd - 0.4), box(FW + 0.2, 0.18, 0.8, LIGHT, 0, FH + 1.7, fz + 3 + fd - 0.4));
  for (const s of [-1, 1]) {
    const t = cyl(2.3, 2.5, FH + 2.5, BUFF, s * (FW / 2 + 1.6), 0, fz + 4.4, 8);
    t.rotation.y = Math.PI / 8;
    c.add(t, at(chhatri(2.3, 6.2, LIGHT, DOME), s * (FW / 2 + 1.6), FH + 2.5, fz + 4.4));
    for (const y of [G, T, FH]) c.add(cyl(2.75, 2.75, 0.35, LIGHT, s * (FW / 2 + 1.6), y, fz + 4.4, 8));
    // Lower arcaded links from the frontispiece to the wings.
    c.add(at(arcadeSkin(6, G, [[0, 0.5, 3.4, 5.4, 'room']], 1.2, BUFF, { trim: LIGHT, pointed: false }), s * (CW / 2 - 3.2), 0, fz), at(arcadeSkin(6, T - G, [[0, 1.1, 3, 4.9, 'jali']], 1.2, BUFF, { trim: LIGHT, pointed: false }), s * (CW / 2 - 3.2), G, fz));
  }
  c.add(part('steps', at(steps(26, 1.6, 8, LIGHT, 0.4), 0, 0, fz + 3 + fd)));
  f.add(part('facade', mergeByMaterial(c)));

  /* The dome: a square base, the eight-sided drum with a tall window in each face and a chhatri
     at each corner of the base, the ribbed pointed dome and its lantern. */
  const d = new THREE.Group(), by = CH + 0.3;
  const dome = domeOnDrum(10.4, BUFF, { trim: LIGHT, shell: DOME, sides: 8, drumH: 9, base: 27, baseH: 2.6, profile: 'tall', ribs: 16, lanternH: 3.4, finialH: 2.6, win: { w: 2.6, h: 6, y: 1.6, frame: 0.3, screen: jali(LIGHT) }, pilasters: { w: 0.8, d: 0.4, pair: 1.5 } });
  d.add(tagged('great-dome', dome));
  for (const x of [-1, 1]) for (const z of [-1, 1]) d.add(at(chhatri(2.2, 6.2, LIGHT, DOME), x * 11.3, 2.9, z * 11.3));
  f.add(at(mergeByMaterial(d), 0, by, fz - 11));

  addDetails(f, g);
  // The home view: the dome and the frontispiece from across Vidhan Sabha Marg, a little off the axis.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.3, 0.1, 1.2], zoom: 0.5 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'great-dome', kind: 'dome', name: 'Central dome', note: 'Eight-sided, ribbed and pointed, on a drum with a tall window in each face, under a lantern. Its top is about 50 m up, estimated from the storeys.' },
  { key: 'facade', kind: 'facade', name: 'Frontispiece', note: 'The middle of the crescent stands forward and higher: three tall arches between eight-sided turrets.', view: { pad: 1.15 } },
  { key: 'wing', kind: 'wing', name: 'The crescent', note: 'Two storeys of arcaded verandahs in buff Chunar sandstone, in four straight lengths a side that turn a few degrees at each pier. About 200 m from end to end.', view: { pad: 1.15 } },
  { key: 'pavilion', kind: 'pavilion', name: 'End pavilions', note: 'A domed pavilion closes each end of the crescent.', view: { pad: 1.15 } },
  { key: 'flag', kind: 'flag', name: 'National flag', note: 'On the half-round lawn in the hollow of the crescent.' },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the gate', pos: [14, 2.6, 104], target: [0, 20, 10], fov: 52 },
  { id: 'dome', name: 'Dome', box: [-14, 19, -14, 14, 52, 14], az: 25, el: 10 },
  { id: 'porch', name: 'Frontispiece', pos: [19, 7, 88], target: [0, 16, 28], fov: 42 },
  { id: 'crescent', name: 'The crescent', box: [-112, 0, -30, 112, 52, 60], az: 0, el: 48 },
];
