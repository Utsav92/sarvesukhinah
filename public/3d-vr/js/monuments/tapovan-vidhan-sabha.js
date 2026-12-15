import * as THREE from 'three';
import { part } from '../anatomy.js';
import { mat, surface, box, at } from '../helpers.js';
import { mergeByMaterial, gableRoof } from '../parts/components.js';
import { porch, classicalDoor, pediment } from '../parts/colonial.js';
import { roofedBlock, framedWindows, rendered } from '../parts/civic.js';
import { addDetails } from '../details/tapovan-vidhan-sabha.js';

// The Vidhan Sabha at Tapovan, Sidhbari, near Dharamshala (foundation stone 14 February 2006):
// the winter seat of the Himachal Pradesh Assembly in the Kangra valley. After photographs: white
// ranges of three storeys under green pitched roofs of sheet steel with gabled dormers, in the
// manner of the hill stations; the middle of the front stands forward under a pedimented gable
// with a columned porch, and a wing comes forward at each end to close a forecourt. The entrance
// gate on the road repeats the pediment. Sizes are worked out from the storeys in the photographs.
// The front faces +z. Shared with the detail file through TV.
export const TV = { W: 84, D: 15, F: 3.5, T: 10.5, CW: 18, CP: 5, EW: 15, EL: 30 };
export const WHITE = rendered('#f4f2ec'), TRIM = mat('#e2e6e2', 0.8), GREEN = surface(mat('#2f7d5a', 0.6, 0.15), 'none');
const ROWS = [[1.1, 1.9], [TV.F + 1.1, 1.9], [2 * TV.F + 1.1, 1.9]];

export function buildTapovanVidhanSabha() {
  const g = new THREE.Group(), f = new THREE.Group(), { W, D, F, T, CW, CP, EW, EL } = TV;
  g.add(f);
  const lw = (W - CW) / 2 - EW;

  /* The ranges between the middle and the end wings, and the two wings that come forward. */
  for (const s of [-1, 1]) {
    f.add(part('wing', at(mergeByMaterial(roofedBlock(lw + 0.4, D, T, WHITE, { trim: TRIM, rows: ROWS, pitch: 3, ww: 1.4, courses: [F, 2 * F], faces: ['front', 'back'], roofM: GREEN, roofH: 4, dormers: 2 })), s * (CW / 2 + lw / 2), 0, 0)));
    f.add(part('wing', at(mergeByMaterial(roofedBlock(EW, EL, T, WHITE, { trim: TRIM, rows: ROWS, pitch: 3, ww: 1.4, courses: [F, 2 * F], roofM: GREEN, roofH: 4.2, dormers: 2 })), s * (W / 2 - EW / 2), 0, (EL - D) / 2)));
  }

  /* The middle block: forward of the ranges, a pedimented gable over it and a porch before it. */
  const c = roofedBlock(CW, D + CP, T + 1.2, WHITE, { trim: TRIM, rows: ROWS, pitch: 3, ww: 1.4, courses: [F, 2 * F], skip: [[-5, 5]], faces: ['front', 'left', 'right'], roofM: GREEN, roofH: 4.6 });
  const fz = (D + CP) / 2;
  c.add(at(gableRoof(12, 8, 3.4, GREEN), 0, T + 1.5, fz - 3.8), at(pediment(12, 3.1, 0.6, WHITE, TRIM), 0, T + 1.5, fz - 0.4));
  c.add(at(porch(10, 4.6, 4.4, { m: WHITE, trim: TRIM, cols: 4, top: 'cornice', door: classicalDoor(2.2, 3.2, { m: WHITE, trim: TRIM, shape: 'flat' }), stepsDown: 0.5 }), 0, 0.5, fz + 0.02), box(10.6, 0.5, 5, TRIM, 0, 0, fz + 2.5));
  c.add(framedWindows([[-3.4, F + 1.1, fz, 0], [0, F + 1.1, fz, 0], [3.4, F + 1.1, fz, 0], [-3.4, 2 * F + 1.1, fz, 0], [0, 2 * F + 1.1, fz, 0], [3.4, 2 * F + 1.1, fz, 0]], 1.6, 1.9, TRIM));
  f.add(part('facade', at(mergeByMaterial(c), 0, 0, CP / 2)));

  /* The chamber hall behind the middle: a broad block under its own roof. */
  f.add(part('chamber', at(mergeByMaterial(roofedBlock(30, 24, T + 2.4, WHITE, { trim: TRIM, rows: [[1.2, 2], [F + 3.4, 3]], pitch: 3.4, ww: 1.4, faces: ['back', 'left', 'right'], roofM: GREEN, roofH: 5.4 })), 0, 0, -D / 2 - 12 + 0.4)));

  addDetails(f, g);
  // The home view: the white ranges and green roofs across the forecourt, the Dhauladhar behind.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.4, 0.14, 1.2], zoom: 0.66 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'facade', kind: 'facade', name: 'Middle gable', note: 'The middle of the front stands forward under a pedimented gable, with a columned porch.', view: { pad: 1.15 } },
  { key: 'wing', kind: 'wing', name: 'Ranges', note: 'Three storeys under green pitched roofs of sheet steel with gabled dormers. A wing comes forward at each end to close the forecourt.', view: { pad: 1.15 } },
  { key: 'chamber', kind: 'hall', name: 'Chamber', note: 'The hall of the Assembly, behind the middle of the front.', view: { az: 180, el: 28, pad: 1.2 } },
  { key: 'gateway', kind: 'gateway', name: 'Entrance gate', note: 'The gate on the road repeats the pediment of the front.' },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the gate', pos: [10, 2, 62], target: [0, 7, 8], fov: 52 },
  { id: 'centre', name: 'Middle gable', box: [-10, 0, 6, 10, 18, 16], az: 20, el: 8 },
  { id: 'court', name: 'Forecourt', box: [-44, 0, -10, 44, 18, 30], az: 0, el: 36 },
  { id: 'roofs', name: 'Roofs and dormers', box: [10, 8, -8, 42, 16, 26], az: 30, el: 30 },
];
