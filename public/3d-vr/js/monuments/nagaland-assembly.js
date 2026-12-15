import * as THREE from 'three';
import { part } from '../anatomy.js';
import { mat, surface, box, at, hipRoof } from '../helpers.js';
import { mergeByMaterial, beltCourse, gableRoof } from '../parts/components.js';
import { steps } from '../parts/doorways.js';
import { roofedBlock, storeyBlock, rendered } from '../parts/civic.js';
import { addDetails } from '../details/nagaland-assembly.js';

// The Nagaland Legislative Assembly, Kohima: the new Assembly complex (the hall, the secretariat
// and the members' hostel) opened in April 2007. After photographs of the entrance front: two
// ranges of four storeys, cream banded in red at every floor under red pitched roofs, come
// forward at an angle either side of a great gable in the middle. The gable is the front of a Naga house made large: a steep
// triangle rising from near the ground, the Assembly's name set along its two edges, bargeboards
// crossing at the peak, the doors low in the middle of it. A higher block closes the end of each
// range. No measured drawings were found: sizes follow the storeys in the photographs.
// The front faces +z. Shared with the detail file through NL.
export const NL = { F: 3.5, T: 14, WL: 42, WD: 14, turn: 0.4, GW: 28, GH: 15, GD: 24 };
export const CREAM = rendered('#f0e6cc'), TRIM = mat('#f8f4e8', 0.8), RED = surface(mat('#b3372c', 0.65, 0.1), 'none'), GREY = rendered('#d9d6cd'), DARK = mat('#33373b', 0.5, 0.2);
const ROWS = [0, 1, 2, 3].map((k) => [1.1 + k * NL.F, 1.9]);

// A range len long: four storeys, a red band at each floor, a red pitched roof.
function range(len, d, h, opts = {}) {
  const g = roofedBlock(len, d, h, CREAM, { trim: TRIM, rows: ROWS, pitch: 3, ww: 1.5, roofM: RED, roofH: 4.4, ...opts });
  for (let k = 1; k * NL.F <= h + 0.1; k++) g.add(beltCourse(len, d, k * NL.F - 0.35, 0.4, 0.06, RED));
  return mergeByMaterial(g);
}

export function buildNagalandAssembly() {
  const g = new THREE.Group(), f = new THREE.Group(), { T, WL, WD, turn, GW, GH, GD } = NL;
  g.add(f);

  /* The two ranges, splayed back from the gable, and the higher block at the end of each. */
  for (const s of [-1, 1]) {
    const cx = GW / 2 - 2 + Math.cos(turn) * WL / 2, cz = Math.sin(turn) * WL / 2 - 4, r = range(WL, WD, T);
    r.position.set(s * cx, 0, cz); r.rotation.y = -s * turn;
    f.add(part('wing', r));
    const ex = GW / 2 - 2 + Math.cos(turn) * (WL + 6), ez = Math.sin(turn) * (WL + 6) - 4, e = storeyBlock(13, WD + 5, T + 3.2, CREAM, { trim: TRIM, rows: [...ROWS, [1.1 + 4 * NL.F, 1.9]], pitch: 3, ww: 1.5, parapet: 0, cornice: 0.3, margin: 2.6 });
    for (let k = 1; k <= 5; k++) e.add(beltCourse(13, WD + 5, k * NL.F - 0.35, 0.4, 0.06, RED));
    e.add(at(hipRoof(15, WD + 7, 4.6, RED), 0, T + 3.5, 0));
    mergeByMaterial(e);
    e.position.set(s * ex, 0, ez); e.rotation.y = -s * turn;
    f.add(part('pavilion', e));
  }

  /* The gable: the hall behind it, the steep front with the name boards along its edges, the
     crossed bargeboards at the peak, and the doors. */
  const c = new THREE.Group(), len = Math.hypot(GW / 2, GH), a = Math.atan2(GH, GW / 2);
  c.add(box(GW - 3, 5.5, GD, GREY, 0, 0, -GD / 2 + 3), at(gableRoof(GW, GD, GH, RED), 0, 1.2, -GD / 2 + 3.2), at(gableRoof(GW - 1.2, 0.5, GH - 0.6, GREY), 0, 1.2, 3.25));
  for (const s of [-1, 1]) {
    const board = box(len + 0.6, 1.5, 0.3, TRIM, 0, -0.75, 0);
    board.position.set(s * GW / 4, 1.2 + GH / 2 - 0.2, 3.55); board.rotation.z = -s * a;
    const horn = box(5.4, 0.4, 0.3, TRIM, 0, -0.2, 0);
    horn.position.set(s * 1.1, 1.2 + GH + 1.3, 3.55); horn.rotation.z = s * a;
    c.add(board, horn);
  }
  c.add(box(9, 4.4, 0.4, DARK, 0, 0.6, 3.36), box(10.4, 0.5, 0.8, TRIM, 0, 5, 3.5), box(0.5, 4.4, 0.6, TRIM, -5, 0.6, 3.5), box(0.5, 4.4, 0.6, TRIM, 5, 0.6, 3.5), box(0.4, 4.4, 0.5, TRIM, 0, 0.6, 3.5));
  c.add(box(14, 0.6, 5, TRIM, 0, 0, 5.6), part('steps', at(steps(12, 0.6, 4, TRIM, 0.4), 0, 0, 8.1)));
  f.add(part('gable', at(mergeByMaterial(c), 0, 0, 4)));

  /* The assembly hall behind the gable: a broad block under a red hipped roof. */
  f.add(part('chamber', at(range(34, 26, T - 3.5, { rows: ROWS.slice(0, 3), faces: ['left', 'right', 'back'], roofH: 6 }), 0, 0, -GD - 8)));

  addDetails(f, g);
  // The home view: the gable between the two angled ranges, from the approach road.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.3, 0.13, 1.2], zoom: 0.62 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'gable', kind: 'gable', name: 'The gable', note: 'The front of a Naga house made large: a steep triangle rising from near the ground, bargeboards crossing at the peak, the doors low in the middle of it.', view: { pad: 1.15 } },
  { key: 'wing', kind: 'wing', name: 'Ranges', note: 'Four storeys, cream banded in red at every floor under red pitched roofs, coming forward at an angle either side of the gable.', view: { pad: 1.15 } },
  { key: 'pavilion', kind: 'pavilion', name: 'End blocks', note: 'A higher block closes the end of each range.', view: { pad: 1.15 } },
  { key: 'chamber', kind: 'hall', name: 'Assembly hall', note: 'Behind the gable.', view: { az: 180, el: 28, pad: 1.2 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the approach', pos: [8, 2, 56], target: [0, 9, 4], fov: 54 },
  { id: 'gable', name: 'The gable', box: [-15, 0, 0, 15, 19, 12], az: 14, el: 6 },
  { id: 'range', name: 'A range', box: [10, 0, -10, 58, 20, 26], az: -20, el: 12 },
  { id: 'roofs', name: 'Red roofs', box: [-62, 8, -50, 62, 22, 30], az: 0, el: 46 },
];
