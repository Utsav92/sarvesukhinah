import * as THREE from 'three';
import { part } from '../anatomy.js';
import { M, mat, photo, box, cyl, at, onFace, FACES, finial } from '../helpers.js';
import { mergeByMaterial, chhajja, chhajjaRing, jali, mughalChhatri, jharokha, merlons } from '../parts/components.js';
import { iwan, baradari } from '../parts/mughal.js';
import { domeShell } from '../parts/colonial.js';
import { steps } from '../parts/doorways.js';
import { storeyBlock, framedWindows, faceSpots } from '../parts/civic.js';
import { addDetails } from '../details/vidhan-bhavan-jaipur.js';
import { detail } from '../detail.js';

// The Rajasthan Vidhan Sabha, Jyoti Nagar, Jaipur (November 1994 to March 2001). After the
// Assembly's account of the building and photographs of its front on Janpath: a frame structure
// of eight storeys, 145 ft (44 m) high to the top of the main dome, which is 104 ft (31.7 m)
// across; clad in pink sandstone and dressed with the forms of the state's palaces: jharokhas,
// chhatris, baradaris, cusped arches and brackets. The mass is a broad block with towers at its
// corners; in the middle of the front a tall arched frontispiece stands forward between
// eight-sided turrets, and over the chamber the low dome rises from an eight-sided drum among
// kiosks. The plan as modelled is 150 m by 100 m (estimated from the 56,485 m² of floor).
// The front faces +z. Shared with the detail file through RJ.
export const RJ = { W: 150, D: 100, H: 23.2, F: 3.2, TW: 14, FW: 36, FP: 7, FH: 28, DR: 15.85 };
export const PINK = photo(mat('#dfa98c', 0.85), 'sandstone'), LIGHT = mat('#ecc4ab', 0.8), DEEP = mat('#c98b70', 0.85), ROOF = mat('#b79c8c', 0.95);

// The low dome of the Rajasthan Vidhan Sabha, as [radius, height] for a dome 1 in radius: a
// flattened hemisphere on a short vertical foot.
const LOW = [[1, 0], [0.995, 0.1], [0.95, 0.3], [0.84, 0.48], [0.66, 0.62], [0.42, 0.71], [0.18, 0.75], [0, 0.76]];

// A corner tower: a storey higher than the block, windows in jharokhas near the top, and a
// large kiosk between four small ones.
function tower() {
  const { H, F, TW } = RJ, g = new THREE.Group(), h = H + 4.6, rows = [];
  for (let k = 0; k < 6; k++) rows.push([1.4 + k * F, 2.2]);
  g.add(storeyBlock(TW, TW, h, PINK, { trim: LIGHT, rows, pitch: 3.6, ww: 1.3, courses: [F * 2, F * 4, F * 6], parapet: 0, cornice: 0, margin: 3.4 }));
  for (const a of FACES) {
    g.add(onFace(at(chhajja(TW + 0.4, 1.8, 0.55, 0.16, LIGHT), 0, h + 0.3, 0), a, TW / 2 + 0.02), onFace(at(merlons(TW - 0.6, 0.8, 1, 0.3, LIGHT), 0, h + 1.1, 0), a, TW / 2 - 0.4));
    g.add(onFace(at(jharokha(3.2, 3.6, PINK, { roof: 'bangla', trim: LIGHT, roofM: DEEP }), 0, h - 5.6, 0), a, TW / 2 + 0.02));
  }
  g.add(box(TW - 0.5, 0.8, TW - 0.5, PINK, 0, h + 0.3, 0), at(mughalChhatri(3.2, 9, PINK, { domeM: LIGHT, crescent: false, finialM: M.gild }), 0, h + 1.1, 0));
  if (!detail.low) for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(at(mughalChhatri(1.3, 4, PINK, { domeM: LIGHT, crescent: false, arches: false }), x * (TW / 2 - 1.6), h + 1.1, z * (TW / 2 - 1.6)));
  return g;
}

export function buildVidhanBhavanJaipur() {
  const g = new THREE.Group(), f = new THREE.Group(), { W, D, H, F, TW, FW, FP, FH, DR } = RJ;
  g.add(f);
  const hx = W / 2, hz = D / 2, rows = [];
  for (let k = 0; k < 7; k++) rows.push([1.4 + k * F, 2.2]);

  /* The block: seven storeys of windows over a plinth floor, an eave and battlements all round. */
  const b = new THREE.Group();
  b.add(storeyBlock(W - TW, D - TW, H, PINK, { trim: LIGHT, rows, pitch: 3.8, ww: 1.4, courses: [F * 2, F * 5], skip: [[-FW / 2 - 1, FW / 2 + 1]], faces: ['front'], parapet: 0, cornice: 0, roof: ROOF }));
  b.add(framedWindows(faceSpots(W - TW, D - TW, rows.map((r) => r[0]), { pitch: 3.8, faces: ['back', 'left', 'right'] }), 1.4, 2.2, LIGHT));
  b.add(box(W - TW - 1, 0.3, D - TW - 1, ROOF, 0, H + 0.1, 0));
  for (const a of FACES) {
    const side = Math.abs(Math.sin(a)) > 0.5, len = (side ? D : W) - 2 * TW + 0.2, dist = (side ? W : D) / 2 - TW / 2;
    b.add(onFace(at(chhajja(len, 1.8, 0.55, 0.16, LIGHT), 0, H + 0.3, 0), a, dist + 0.02), onFace(box(len, 0.8, 0.5, PINK, 0, H + 0.3, -0.3), a, dist), onFace(at(merlons(len - 0.4, 0.8, 1, 0.3, LIGHT), 0, H + 1.1, 0), a, dist - 0.3));
  }
  // A row of jharokhas on the sixth floor of the front, either side of the frontispiece.
  if (!detail.low) for (const s of [-1, 1]) for (let k = 0; k < 6; k++) b.add(at(jharokha(2.8, 3.2, PINK, { roof: 'bangla', trim: LIGHT, roofM: DEEP }), s * (FW / 2 + 5.2 + k * 7.6), F * 5 + 0.8, hz - TW / 2 + 0.02));
  f.add(part('facade', mergeByMaterial(b)));
  for (const x of [-1, 1]) for (const z of [-1, 1]) f.add(part('tower', at(mergeByMaterial(tower()), x * (hx - TW / 2), 0, z * (hz - TW / 2))));

  /* The frontispiece: a great cusped arch in a tall frame between eight-sided turrets, with
     storeys of balconied windows either side of it. */
  const c = new THREE.Group(), z0 = hz - TW / 2, fz = z0 + FP;
  c.add(box(FW, FH, FP + 4, PINK, 0, 0, z0 + FP / 2 - 2));
  c.add(at(iwan(15, 19, { m: PINK, trim: LIGHT, shade: DEEP, depth: 3.2, frame: 2.6, top: 4.6, rosettes: true, cells: false }), 0, 0, fz - 0.02));
  const side = [];
  for (const s of [-1, 1]) for (const x of [11.6, 15.2]) for (let k = 0; k < 6; k++) side.push([s * x, 1.6 + k * F, fz, 0]);
  for (let k = -4; k <= 4; k++) side.push([k * 3.6, FH - 3.5, fz, 0]);
  c.add(framedWindows(side, 1.3, 2.2, LIGHT, { shape: 'round' }));
  c.add(at(chhajja(FW + 0.6, 2, 0.6, 0.18, LIGHT), 0, FH + 0.3, fz + 0.02), box(FW, 0.9, 0.5, PINK, 0, FH + 0.3, fz - 0.4), at(merlons(FW - 0.4, 0.9, 1.1, 0.3, LIGHT), 0, FH + 1.2, fz - 0.4));
  for (const s of [-1, 1]) {
    const t = cyl(2.6, 2.8, FH + 3, PINK, s * (FW / 2 + 0.6), 0, fz - 1, 8);
    t.rotation.y = Math.PI / 8;
    c.add(t, at(mughalChhatri(2.7, 8, PINK, { domeM: LIGHT, crescent: false, finialM: M.gild }), s * (FW / 2 + 0.6), FH + 3, fz - 1));
    for (const y of [F * 2, F * 5, FH]) c.add(cyl(3.1, 3.1, 0.36, LIGHT, s * (FW / 2 + 0.6), y, fz - 1, 8));
    // A baradari on the roof between the frontispiece and each corner tower.
    c.add(at(baradari(8, 4.4, PINK, LIGHT), s * 46, H + 0.3, z0 - 8));
  }
  for (const x of [-9, 9]) c.add(at(mughalChhatri(1.9, 5.6, PINK, { domeM: LIGHT, crescent: false }), x, FH + 1.2, fz - 3));
  c.add(part('steps', at(steps(30, 1.5, 8, LIGHT, 0.45), 0, 0, fz)));
  f.add(part('pishtaq', mergeByMaterial(c)));

  /* The dome over the chamber: an eight-sided drum with a screened window in each face, a deep
     eave, the low dome and its finial, with a kiosk at each corner of the square below. */
  const d = new THREE.Group(), by = H + 0.4;
  d.add(box(2 * DR + 6, 2.2, 2 * DR + 6, PINK), box(2 * DR + 6.6, 0.3, 2 * DR + 6.6, LIGHT, 0, 2.2, 0));
  const drum = cyl(DR + 0.3, DR + 0.6, 3.6, PINK, 0, 2.5, 0, 8);
  drum.rotation.y = Math.PI / 8;
  d.add(drum, chhajjaRing(DR + 0.4, DR + 2.4, 6.4, 0.6, 0.16, LIGHT, 64), cyl(DR + 0.1, DR + 0.1, 0.7, PINK, 0, 6.1, 0, 48));
  for (let k = 0; k < 8; k++) d.add(onFace(box(4.4, 2.2, 0.12, jali(LIGHT), 0, 3.2, 0.06), (k / 8) * Math.PI * 2, (DR + 0.45) * Math.cos(Math.PI / 8)));
  const shell = domeShell(DR, LIGHT, { profile: LOW, ribs: 32, rib: 0.012 });
  d.add(at(shell, 0, 6.8, 0), cyl(1.2, 1.8, 0.5, PINK, 0, 6.75 + shell.userData.top, 0, 16), at(finial(2.4, M.gild), 0, 7.2 + shell.userData.top, 0));
  for (const x of [-1, 1]) for (const z of [-1, 1]) d.add(at(mughalChhatri(2.4, 7, PINK, { domeM: LIGHT, crescent: false }), x * (DR + 0.6), 2.5, z * (DR + 0.6)));
  f.add(at(mergeByMaterial(d), 0, by, -4));

  addDetails(f, g);
  // The home view: the frontispiece and the dome from Janpath, a little to one side.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.34, 0.14, 1.2], zoom: 0.62 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'dome', kind: 'dome', name: 'Main dome', note: '31.7 m (104 ft) across, low, on an eight-sided drum among kiosks. Its top is 44 m above the ground.' },
  { key: 'pishtaq', kind: 'pishtaq', name: 'Frontispiece', note: 'A tall arched frame standing forward between eight-sided turrets, in the middle of the front on Janpath.', view: { pad: 1.15 } },
  { key: 'tower', kind: 'tower', name: 'Corner towers', note: 'One at each corner of the block.' },
  { key: 'facade', kind: 'facade', name: 'Fronts', note: 'Eight storeys on a concrete frame, clad in pink sandstone and dressed with jharokhas, chhatris and brackets.', view: { pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From Janpath', pos: [22, 2.4, 142], target: [0, 20, 40], fov: 52 },
  { id: 'gate', name: 'Frontispiece', box: [-22, 0, 44, 22, 37, 58], az: 20, el: 6 },
  { id: 'dome', name: 'Dome', box: [-20, 23, -24, 20, 44, 16], az: 30, el: 18 },
  { id: 'tower', name: 'Corner tower', box: [60, 0, 34, 76, 39, 50], az: 40, el: 8 },
];
