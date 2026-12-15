import * as THREE from 'three';
import { part, tagged } from '../anatomy.js';
import { mat, photo, box, at } from '../helpers.js';
import { mergeByMaterial, jali } from '../parts/components.js';
import { column, classicalDoor } from '../parts/colonial.js';
import { steps } from '../parts/doorways.js';
import { storeyBlock, framedWindows, domeOnDrum } from '../parts/civic.js';
import { addDetails } from '../details/chhattisgarh-vidhan-sabha.js';

// The Chhattisgarh Vidhan Sabha, Sector 19, Nava Raipur (foundation 29 August 2020, opened
// 1 November 2025), on 51 acres of the new capital. After photographs taken at its opening: a
// long, symmetrical building of three storeys faced in a warm pink stone colour. The middle
// stands forward and higher, a portico of tall columns under a plain attic at the head of a
// broad flight of steps, and behind it a white dome on a drum; the long wings are broken by
// pavilions that stand a little forward, each under a small white dome, with larger ones at the
// two ends. A long basin with fountains lies on the axis before it. No measured drawings were
// found: the front is taken as 210 m and the heights follow the storeys in the photographs.
// The front faces +z. Shared with the detail file through CG.
export const CG = { W: 210, D: 46, P: 2.4, F: 4.4, T: 15.6, CW: 46, CP: 9, CH: 21, PW: 14 };
export const PINK = photo(mat('#e3bfa2', 0.85), 'sandstone'), LIGHT = mat('#f1dcc6', 0.8), WHITE = mat('#f6f4ee', 0.6), ROOF = mat('#b8a797', 0.95);
const ROWS = [[CG.P + 1.2, 2.3], [CG.P + CG.F + 1.2, 2.3], [CG.P + 2 * CG.F + 1.1, 2.7, { shape: 'round' }]];

// A pavilion on the line of the front, w wide: forward of the wall and a little higher, with a
// small white dome on an eight-sided drum (r in radius).
function pavilion(w, r) {
  const { D, T } = CG, g = new THREE.Group();
  g.add(storeyBlock(w, D + 6, T + 1.8, PINK, { trim: LIGHT, rows: ROWS, pitch: 3.6, ww: 1.4, courses: [CG.P, CG.P + 2 * CG.F], parapet: 1, roof: ROOF, margin: 2.6 }));
  g.add(at(domeOnDrum(r, PINK, { trim: LIGHT, shell: WHITE, sides: 8, drumH: r * 0.6, win: { w: r * 0.3, h: r * 0.36, y: r * 0.1 }, finialH: r * 0.45 }), 0, T + 3.1, (D + 6) / 2 - w / 2));
  return mergeByMaterial(g);
}

export function buildChhattisgarhVidhanSabha() {
  const g = new THREE.Group(), f = new THREE.Group(), { W, D, P, F, T, CW, CP, CH, PW } = CG;
  g.add(f);
  const px = [CW / 2 + 22, CW / 2 + 52, W / 2 - PW / 2], hz = D / 2;

  /* The wings, three storeys of windows over a plinth, and the pavilions that break them. */
  for (const s of [-1, 1]) {
    const lw = W / 2 - CW / 2, wing = storeyBlock(lw + 0.4, D, T, PINK, { trim: LIGHT, rows: ROWS, pitch: 3.6, ww: 1.4, courses: [P, P + 2 * F], faces: ['front', 'back', s > 0 ? 'right' : 'left'], parapet: 1, roof: ROOF });
    f.add(part('wing', at(mergeByMaterial(wing), s * (CW / 2 + lw / 2), 0, 0)));
    px.forEach((x, i) => f.add(part('pavilion', at(pavilion(PW + (i === 2 ? 4 : 0), i === 2 ? 4.4 : 3.2), s * (x - (i === 2 ? 2 : 0)), 0, 0))));
  }

  /* The middle block and its portico: eight tall columns on a podium, three doors behind them,
     a plain attic above. */
  const c = new THREE.Group(), fz = hz + CP, ch = 13;
  c.add(at(storeyBlock(CW, D + CP - 4, CH, PINK, { trim: LIGHT, rows: ROWS, pitch: 3.6, ww: 1.4, courses: [P, T], faces: ['left', 'right', 'back'], parapet: 1.2, roof: ROOF }), 0, 0, (CP - 4) / 2));
  c.add(box(38, P, 6, PINK, 0, 0, fz - 2), box(38.6, 0.3, 6.4, LIGHT, 0, P, fz - 2));
  for (let k = 0; k < 8; k++) c.add(at(column(0.9, ch, LIGHT), -16.8 + k * 4.8, P + 0.3, fz - 0.6));
  c.add(box(38, 1.6, 2.4, LIGHT, 0, P + 0.3 + ch, fz - 0.6), box(38.8, 0.45, 6.6, LIGHT, 0, P + ch + 1.9, fz - 2.1), box(38, CH - P - ch - 1.1, 5.4, PINK, 0, P + ch + 2.35, fz - 2.5));
  for (const s of [-1, 1]) c.add(box(4, CH + 1.2, 6.4, PINK, s * 21, 0, fz - 2.1), box(4.5, 0.4, 6.9, LIGHT, s * 21, CH + 1.2, fz - 2.1));
  for (const x of [-9.6, 0, 9.6]) c.add(at(classicalDoor(x ? 2.6 : 3.2, x ? 5 : 5.8, { m: PINK, trim: LIGHT, top: null }), x, P + 0.3, fz - 4 + 0.02));
  c.add(framedWindows([-14.4, -4.8, 4.8, 14.4].map((x) => [x, P + 8, fz - 4, 0]), 1.6, 3, LIGHT, { shape: 'round' }));
  c.add(part('steps', at(steps(34, P, 14, LIGHT, 0.46), 0, 0, fz + 1)));
  f.add(part('portico', mergeByMaterial(c)));

  /* The white dome over the chamber: a square base, a drum with screened windows, the shell. */
  f.add(at(tagged('great-dome', mergeByMaterial(domeOnDrum(11, PINK, { trim: LIGHT, shell: WHITE, sides: 0, windows: 16, drumH: 5.4, base: 27, baseH: 1.6, win: { w: 1.5, h: 3, y: 1.1, screen: jali(LIGHT) }, pilasters: { w: 0.6, d: 0.3 }, finialH: 2.6 }))), 0, CH + 0.3, -2));

  addDetails(f, g);
  // The home view: the portico and the dome along the basin, the wings running out either side.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.34, 0.11, 1.2], zoom: 0.5 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'great-dome', kind: 'dome', name: 'Central dome', note: 'White, on a drum, behind the portico.' },
  { key: 'portico', kind: 'portico', name: 'Portico', note: 'Tall columns under a plain attic, at the head of a broad flight of steps.', view: { pad: 1.15 } },
  { key: 'wing', kind: 'wing', name: 'Wings', note: 'Three storeys faced in a warm pink stone colour.', view: { pad: 1.15 } },
  { key: 'pavilion', kind: 'pavilion', name: 'Pavilions', note: 'They stand a little forward of the wings, each under a small white dome, with larger ones at the two ends.', view: { pad: 1.15 } },
  { key: 'pool', kind: 'pool', name: 'Basin', note: 'A long basin with fountains, on the axis before the front.', view: { pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'Along the basin', pos: [9, 2.6, 132], target: [0, 16, 28], fov: 52 },
  { id: 'portico', name: 'Portico', box: [-24, 0, 24, 24, 24, 44], az: 20, el: 8 },
  { id: 'dome', name: 'Dome', box: [-15, 21, -16, 15, 42, 12], az: 25, el: 12 },
  { id: 'wing', name: 'A wing', box: [24, 0, -6, 106, 24, 30], az: 24, el: 14 },
];
