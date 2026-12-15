import * as THREE from 'three';
import { part } from '../anatomy.js';
import { M, mat, photo, box, cyl, at, inst, unitBox } from '../helpers.js';
import { mergeByMaterial, railing } from '../parts/components.js';
import { steps } from '../parts/doorways.js';
import { lionCapital } from '../parts/animals.js';
import { storeyBlock, framedWindows, faceSpots, rendered } from '../parts/civic.js';
import { addDetails } from '../details/odisha-vidhan-sabha.js';
import { detail } from '../detail.js';

// The Odisha Vidhan Sabha, Sachivalaya Marg, Bhubaneswar (opened 1961), in the new capital laid
// out to Otto Koenigsberger's plan. After photographs of the front: a long cream block of three
// storeys in the plain modern manner of the 1950s. Tall slender piers, white, rise the full
// height of the front and carry a thin roof slab; behind them the floors are open galleries with
// railings, the windows set back in shade. A solid block faced in rough stone closes each end,
// and a low canopy on four posts marks the door. Over the middle of the roof the national
// emblem stands on a tablet beside the flag. The chamber is a broad hall behind. No measured
// drawings were found: the front is taken as 100 m and the heights follow the storeys.
// The front faces +z. Shared with the detail file through OD.
export const OD = { W: 100, D: 26, F: 4.2, T: 12.8, vd: 3.4, EW: 13 };
export const CREAM = rendered('#ecdcb6'), WHITE = mat('#f7f4ec', 0.8), STONE = photo(mat('#cdb994', 0.9), 'rubble'), ROOF = mat('#aaa497', 0.95), IRON = mat('#7b8588', 0.5, 0.4);

export function buildOdishaVidhanSabha() {
  const g = new THREE.Group(), f = new THREE.Group(), { W, D, F, T, vd, EW } = OD;
  g.add(f);
  const lw = W - 2 * EW, fz = D / 2;

  /* The body behind the galleries, the floor slabs with their railings, the tall piers and the
     roof slab they carry. */
  const b = new THREE.Group(), piers = [], n = 16;
  b.add(box(lw, T, D - vd, CREAM, 0, 0, -vd / 2), box(lw + 2 * EW - 1, 0.14, D - 1, ROOF, 0, T + 0.5, 0));
  for (const y of [F, 2 * F]) b.add(box(lw, 0.3, vd, WHITE, 0, y - 0.3, fz - vd / 2), at(railing(lw, 1, 0.06, IRON, 1.6), 0, y, fz - 0.25));
  for (let k = 0; k <= n; k++) piers.push([-lw / 2 + (k * lw) / n, 0, fz - 0.45, 0.55, T, 0.9]);
  b.add(inst(unitBox(), piers, WHITE), box(lw + 0.6, 0.5, D + 2.4, WHITE, 0, T, 0.6), box(lw, 0.5, vd, WHITE, 0, 0, fz - vd / 2));
  b.add(framedWindows([...faceSpots(lw, D - vd, [1.5, F + 1.2, 2 * F + 1.2], { z: -vd / 2, pitch: lw / n, margin: lw / n / 2, faces: ['front'], skip: [[-3, 3]] }), ...faceSpots(lw, D - vd, [1.5, F + 1.2, 2 * F + 1.2], { z: -vd / 2, pitch: 3.6, faces: ['back'] })], 1.6, 2.2, WHITE));
  f.add(part('colonnade', mergeByMaterial(b)));

  /* The stone-faced end blocks, a little forward of the piers and a little higher. */
  for (const s of [-1, 1]) f.add(part('wing', at(mergeByMaterial(storeyBlock(EW, D + 3, T + 1.2, STONE, { trim: WHITE, rows: [[1.5, 2.2], [F + 1.2, 2.2], [2 * F + 1.2, 2.2]], pitch: 3.6, ww: 1.3, faces: [s > 0 ? 'right' : 'left', 'back'], plinth: 0.6, parapet: 0.6, roof: ROOF })), s * (W / 2 - EW / 2), 0, 0.5)));

  /* The door: a thin canopy on four posts at the head of a few steps; the emblem over the roof. */
  const c = new THREE.Group();
  c.add(box(12, 0.3, 7, WHITE, 0, 3.9, fz + 3), box(11, 0.5, 6.6, WHITE, 0, 0, fz + 3), at(steps(9, 0.5, 3, WHITE, 0.4), 0, 0, fz + 6.3));
  for (const x of [-5, 5]) for (const z of [0.8, 5.6]) c.add(box(0.4, 3.4, 0.4, WHITE, x, 0.5, fz + z));
  c.add(box(2.6, 3.6, 0.1, M.recess, 0, 0.5, fz - vd + 0.06), box(7, 2.6, 1.2, WHITE, 0, T + 0.5, fz - 1), box(7.6, 0.25, 1.5, WHITE, 0, T + 3.1, fz - 1));
  f.add(part('portico', mergeByMaterial(c)));
  if (!detail.low) f.add(at(lionCapital(mat('#3f5f9a', 0.5, 0.2), 1.1), 0, T + 3.35, fz - 1));

  /* The chamber: a broad hall behind the middle, higher than the front, with a clerestory. */
  const h = new THREE.Group();
  h.add(storeyBlock(44, 34, T + 3, CREAM, { trim: WHITE, rows: [[1.5, 2.2], [F + 1.2, 2.2], [2 * F + 2.6, 2.4]], pitch: 3.6, ww: 1.3, faces: ['left', 'right', 'back'], plinth: 0.6, parapet: 0.8, roof: ROOF }));
  h.add(cyl(11, 11.4, 2.4, CREAM, 0, T + 3.3, 0, 40), cyl(11.8, 11.8, 0.3, WHITE, 0, T + 5.7, 0, 40), cyl(3, 11.2, 1.6, ROOF, 0, T + 6, 0, 40));
  f.add(part('chamber', at(mergeByMaterial(h), 0, 0, -D / 2 - 17 + 0.4)));

  addDetails(f, g);
  // The home view: the screen of tall piers from the lawn, a little to one side.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.36, 0.13, 1.2], zoom: 0.66 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'colonnade', kind: 'colonnade', name: 'The piers', note: 'Tall slender white piers rise the full height of the front and carry a thin roof slab. Behind them the floors are open galleries with railings.', view: { pad: 1.15 } },
  { key: 'wing', kind: 'wing', name: 'End blocks', note: 'A solid block faced in rough stone closes each end of the front.', view: { pad: 1.15 } },
  { key: 'portico', kind: 'portico', name: 'Canopy', note: 'A low canopy on four posts marks the door.', view: { pad: 1.15 } },
  { key: 'capital', kind: 'sculpture', name: 'National emblem', note: 'On a tablet over the middle of the roof, beside the flag.' },
  { key: 'chamber', kind: 'hall', name: 'Chamber', note: 'A broad hall behind the front.', view: { az: 180, el: 28, pad: 1.2 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the lawn', pos: [12, 2, 62], target: [0, 8, 12], fov: 52 },
  { id: 'piers', name: 'The piers', pos: [-46, 5, 30], target: [0, 7, 12], fov: 40 },
  { id: 'door', name: 'Canopy and emblem', box: [-8, 0, 8, 8, 19, 22], az: 18, el: 8 },
  { id: 'chamber', name: 'The chamber', box: [-24, 0, -48, 24, 22, -12], az: 180, el: 30 },
];
