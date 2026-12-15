import * as THREE from 'three';
import { part } from '../anatomy.js';
import { mat, surface, box, at, inst, unitBox } from '../helpers.js';
import { mergeByMaterial, gableRoof, pilasters } from '../parts/components.js';
import { steps, tibetanDoor } from '../parts/doorways.js';
import { storeyBlock, framedWindows, faceSpots, hippedRoof, rendered } from '../parts/civic.js';
import { addDetails } from '../details/sikkim-assembly.js';

// The Sikkim Legislative Assembly, Nam Nang, Gangtok (foundation stone 30 November 1985, opened
// 3 March 1993), by C. P. Kukreja Associates. After the architects' note and photographs of the
// garden front: a white building of two storeys on the hillside, its front broken into three
// faces that turn with the slope. The windows are timber, painted maroon, in white stepped
// surrounds of the Sikkimese kind, between flat pilasters; a frieze patterned in blue and white
// runs under the eaves, and the name stands on a dark blue board over the middle. The door is
// painted, framed in yellow, at the head of a few steps. The roofs are green sheet, gabled over
// the middle. The site is 217,800 sq ft and the building about 100,000 sq ft; the front as
// modelled is some 60 m.
// The front faces +z. Shared with the detail file through SK.
export const SK = { CW: 26, SW: 20, D: 22, F: 4.1, T: 8.6, turn: 0.38 };
export const WHITE = rendered('#f6f5f0'), TRIM = mat('#fdfcf8', 0.8), MAROON = surface(mat('#5c2630', 0.7), 'none'), BLUE = surface(mat('#2c4f8a', 0.7), 'none'), NAVY = surface(mat('#1e2f5c', 0.6), 'none'), GREEN = surface(mat('#3e6f58', 0.6, 0.1), 'none'), GILT = surface(mat('#d9b04a', 0.4, 0.5), 'none');

// One face of the front, w wide: two storeys of maroon windows between pilasters, the patterned
// frieze, and a green hipped roof. skip leaves the middle clear for the door.
function face(w, skip = []) {
  const { D, F, T } = SK, g = new THREE.Group(), tiles = [];
  g.add(storeyBlock(w, D, T, WHITE, { trim: TRIM, rows: [], plinth: 0.6, parapet: 0, cornice: 0.3, courses: [F] }));
  g.add(framedWindows(faceSpots(w, D, [1.3, F + 1.2], { pitch: 4.2, faces: ['front'], skip }), 1.9, 2.1, TRIM, { pane: MAROON, hood: true }));
  g.add(framedWindows(faceSpots(w, D, [1.3, F + 1.2], { pitch: 4.2, faces: ['back'] }), 1.6, 2, TRIM, { pane: MAROON }));
  g.add(at(pilasters(w - 0.6, Math.round(w / 4.2) + 1, 0.5, T - 0.6, 0.12, TRIM), 0, 0.6, D / 2 + 0.02));
  // The frieze: a blue band set with small white blocks.
  g.add(box(w - 0.2, 0.7, 0.1, BLUE, 0, T - 0.95, D / 2 + 0.06));
  for (let x = -w / 2 + 0.5; x < w / 2 - 0.3; x += 0.7) tiles.push([x, T - 0.8, D / 2 + 0.12, 0.3, 0.4, 0.06]);
  g.add(inst(unitBox(), tiles, TRIM), at(hippedRoof(w + 2, D + 2, 3.4, GREEN), 0, T + 0.32, 0));
  return mergeByMaterial(g);
}

export function buildSikkimAssembly() {
  const g = new THREE.Group(), f = new THREE.Group(), { CW, SW, D, T, turn } = SK;
  g.add(f);

  /* The two side faces, turned back from the middle one, and the pier that covers each joint. */
  for (const s of [-1, 1]) {
    const o = face(SW), cx = CW / 2 + Math.cos(turn) * SW / 2, cz = -Math.sin(turn) * SW / 2;
    o.position.set(s * (cx - 0.6), 0, cz - 0.4); o.rotation.y = s * turn;
    f.add(part('wing', o), box(2.2, T + 1.6, 2.2, WHITE, s * (CW / 2 + 0.3), 0, D / 2 - 1.4), box(2.6, 0.3, 2.6, TRIM, s * (CW / 2 + 0.3), T + 1.6, D / 2 - 1.4));
  }

  /* The middle face: the painted door at the head of its steps, the name board, a gable over. */
  const c = face(CW, [[-4, 4]]);
  c.add(at(tibetanDoor(2.6, 3.3), 0, 0.6, D / 2 + 0.02), at(steps(7, 0.6, 4, TRIM, 0.4), 0, 0, D / 2 + 0.3));
  c.add(part('name-board', box(15, 1.3, 0.3, NAVY, 0, T + 0.5, D / 2 + 0.3), box(13.6, 0.5, 0.06, GILT, 0, T + 0.9, D / 2 + 0.47)));
  c.add(at(gableRoof(13, 9, 3.6, GREEN), 0, T + 1.9, D / 2 - 4.6), box(12, 1.6, 0.4, WHITE, 0, T + 0.32, D / 2 - 0.3), box(2.2, 1.4, 0.1, MAROON, 0, T + 2.6, D / 2 - 0.02));
  f.add(part('facade', c));

  /* The chamber behind the middle, a storey higher, under its own green roof. */
  const h = storeyBlock(32, 26, T + 3.6, WHITE, { trim: TRIM, rows: [], plinth: 0.6, parapet: 0, cornice: 0.3 });
  h.add(framedWindows(faceSpots(32, 26, [1.3, SK.F + 1.2, 2 * SK.F + 0.6], { pitch: 4.2, faces: ['left', 'right', 'back'] }), 1.6, 2, TRIM, { pane: MAROON }), at(hippedRoof(34.4, 28.4, 5, GREEN), 0, T + 3.92, 0));
  f.add(part('chamber', at(mergeByMaterial(h), 0, 0, -D / 2 - 13 + 0.6)));

  addDetails(f, g);
  // The home view: the white front and its maroon windows across the lawn.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.38, 0.16, 1.2], zoom: 0.74 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'facade', kind: 'facade', name: 'Middle face', note: 'The middle of the three faces of the front, under a gabled green roof.', view: { pad: 1.15 } },
  { key: 'doorway', kind: 'doorway', name: 'Painted door', note: 'Framed in yellow, at the head of a few steps.' },
  { key: 'name-board', kind: 'inscription', name: 'Name board', note: 'The name of the Assembly on a dark blue board over the door.' },
  { key: 'wing', kind: 'wing', name: 'Side faces', note: 'The front is broken into three faces that turn with the slope. The windows are timber, painted maroon, in white stepped surrounds of the Sikkimese kind.', view: { pad: 1.15 } },
  { key: 'chamber', kind: 'hall', name: 'Chamber', note: 'The hall of the 32 members, behind the front.', view: { az: 180, el: 28, pad: 1.2 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the lawn', pos: [7, 1.8, 40], target: [0, 5, 10], fov: 52 },
  { id: 'door', name: 'Door and name board', box: [-8, 0, 8, 8, 14, 14], az: 16, el: 6 },
  { id: 'windows', name: 'Windows and frieze', box: [6, 0, 8, 14, 9, 12], az: 12, el: 4 },
  { id: 'roofs', name: 'Green roofs', box: [-34, 6, -38, 34, 18, 14], az: 30, el: 40 },
];
