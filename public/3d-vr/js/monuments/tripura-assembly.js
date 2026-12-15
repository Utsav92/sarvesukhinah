import * as THREE from 'three';
import { part } from '../anatomy.js';
import { mat, surface, box, cyl, at, onFace, FACES } from '../helpers.js';
import { mergeByMaterial, chhajja } from '../parts/components.js';
import { steps } from '../parts/doorways.js';
import { storeyBlock, hippedRoof, taperBlock, rendered } from '../parts/civic.js';
import { addDetails } from '../details/tripura-assembly.js';

// The Tripura Legislative Assembly, in the new capital complex at Gurkhabasti north of Agartala
// (opened 22 July 2011, when the Assembly left the Ujjayanta Palace). After photographs of the
// front: a long white building of three storeys, built to resist earthquakes. A sloping eave
// runs the length of every floor, so the front reads as tiers; the pavilions at the two ends
// stand forward under hipped roofs; and the middle stands forward and higher, a porch for cars
// before it, its roofs stepping up in three receding tiers to a small lantern. No measured
// drawings were found: the front is taken as 150 m and heights follow the storeys.
// The front faces +z. Shared with the detail file through TR.
export const TR = { W: 150, D: 26, F: 4.2, T: 12.6, CW: 38, CP: 10, EW: 20, EP: 6 };
export const WHITE = rendered('#f5f4ef'), TRIM = mat('#fcfbf7', 0.8), EAVE = surface(mat('#d5d8d6', 0.7), 'none'), ROOF = surface(mat('#c2c6c5', 0.75), 'none');
const ROWS = [[1.2, 2.2], [TR.F + 1.2, 2.2], [2 * TR.F + 1.2, 2.2]];

// A block with a sloping eave round it at every floor: w by d, `floors` storeys high.
function tiered(w, d, floors, opts = {}) {
  const { F } = TR, g = new THREE.Group(), h = floors * F;
  g.add(storeyBlock(w, d, h, WHITE, { trim: TRIM, rows: ROWS.slice(0, floors), pitch: 3, ww: 1.8, parapet: 0, cornice: 0, plinth: 0.6, ...opts }));
  for (let k = 1; k <= floors; k++) for (const a of FACES) {
    const side = Math.abs(Math.sin(a)) > 0.5;
    g.add(onFace(at(chhajja((side ? d : w) + 3.2, 1.8, 0.8, 0.14, EAVE), 0, k * F + 0.1, 0), a, (side ? w : d) / 2 + 0.02));
  }
  return g;
}

export function buildTripuraAssembly() {
  const g = new THREE.Group(), f = new THREE.Group(), { W, D, F, T, CW, CP, EW, EP } = TR;
  g.add(f);
  const lw = (W - CW) / 2 - EW;

  /* The long ranges and the end pavilions under their hipped roofs. */
  for (const s of [-1, 1]) {
    const r = tiered(lw + 0.4, D, 3, { faces: ['front', 'back'] });
    r.add(at(hippedRoof(lw + 0.4, D + 1, 2.6, ROOF), 0, T + 0.1, 0));
    f.add(part('wing', at(mergeByMaterial(r), s * (CW / 2 + lw / 2), 0, 0)));
    const e = tiered(EW, D + 2 * EP, 3);
    e.add(at(hippedRoof(EW + 3, D + 2 * EP + 3, 4.2, ROOF), 0, T + 0.1, 0), box(8, 2.2, 8, WHITE, 0, T + 2.6, 0), at(hippedRoof(10.4, 10.4, 2.6, ROOF), 0, T + 4.8, 0));
    f.add(part('pavilion', at(mergeByMaterial(e), s * (W / 2 - EW / 2), 0, 0)));
  }

  /* The middle block: a storey higher, its roofs in three receding tiers under a lantern, and
     the porch for cars before the door. */
  const c = tiered(CW, D + 2 * CP, 3, { skip: [[-7, 7]] }), cd = D + 2 * CP, y = T + 0.1;
  c.add(at(taperBlock(CW + 3.4, cd + 3.4, CW - 8, cd - 8, 3.2, ROOF), 0, y, 0), box(CW - 9, 3, cd - 9, WHITE, 0, y + 3.2, 0));
  c.add(at(taperBlock(CW - 6, cd - 6, CW - 18, cd - 18, 3, ROOF), 0, y + 6.2, 0), box(CW - 19, 2.6, cd - 19, WHITE, 0, y + 9.2, 0));
  c.add(at(hippedRoof(CW - 16, cd - 16, 3.6, ROOF), 0, y + 11.8, 0), cyl(0.12, 0.3, 2, TRIM, 0, y + 15.2, 0, 8));
  c.add(box(18, 0.5, 9, EAVE, 0, 5, cd / 2 + 4.5), at(taperBlock(18.6, 9.6, 16, 7, 1.2, ROOF), 0, 5.5, cd / 2 + 4.5), box(4, 3.4, 0.1, mat('#3a3f44', 0.3, 0.3), 0, 0.6, cd / 2 + 0.06), at(steps(10, 0.6, 3, TRIM, 0.4), 0, 0, cd / 2 + 0.4));
  for (const x of [-8, 8]) for (const z of [1, 8]) c.add(box(0.7, 5, 0.7, WHITE, x, 0, cd / 2 + z));
  f.add(part('facade', mergeByMaterial(c)));

  /* The chamber: a broad hall behind the middle under a low hipped roof. */
  const h = storeyBlock(44, 34, T + 2, WHITE, { trim: TRIM, rows: ROWS, pitch: 3.4, ww: 1.6, faces: ['left', 'right', 'back'], parapet: 0, cornice: 0.3 });
  h.add(at(hippedRoof(47, 37, 4.6, ROOF), 0, T + 2.3, 0));
  f.add(part('chamber', at(mergeByMaterial(h), 0, 0, -D / 2 - CP - 17 + 0.4)));

  addDetails(f, g);
  // The home view: the tiered white front across the round garden, a little off the axis.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.32, 0.13, 1.2], zoom: 0.55 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'facade', kind: 'facade', name: 'Tiered centre', note: 'The middle stands forward and higher, a porch for cars before it, its roofs stepping up in three receding tiers to a small lantern.', view: { pad: 1.15 } },
  { key: 'wing', kind: 'wing', name: 'Ranges', note: 'Three storeys, all white, with a sloping eave along every floor.', view: { pad: 1.15 } },
  { key: 'pavilion', kind: 'pavilion', name: 'End pavilions', note: 'They stand forward under hipped roofs.', view: { pad: 1.15 } },
  { key: 'chamber', kind: 'hall', name: 'Chamber', note: 'The hall of the Assembly, behind the centre.', view: { az: 180, el: 28, pad: 1.2 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the garden', pos: [26, 2.4, 70], target: [0, 11, 16], fov: 56 },
  { id: 'centre', name: 'Tiered roofs', box: [-21, 8, -24, 21, 30, 24], az: 22, el: 14 },
  { id: 'porch', name: 'Porch', box: [-12, 0, 20, 12, 10, 34], az: 20, el: 8 },
  { id: 'end', name: 'End pavilion', box: [52, 0, -20, 78, 22, 20], az: 40, el: 12 },
];
