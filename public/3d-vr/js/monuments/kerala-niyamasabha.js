import * as THREE from 'three';
import { part } from '../anatomy.js';
import { M, mat, surface, box, at, inst, unitCyl, kalash } from '../helpers.js';
import { mergeByMaterial, columnTrim, gableRoof, beltCourse } from '../parts/components.js';
import { steps } from '../parts/doorways.js';
import { storeyBlock, hippedRoof, rendered } from '../parts/civic.js';
import { addDetails } from '../details/kerala-niyamasabha.js';

// Niyamasabha Mandiram, Palayam, Thiruvananthapuram (foundation stone 1979, opened 22 May 1998),
// by the Kerala Public Works Department. After published accounts and photographs of the west
// front: a large square building of five floors on a high basement, with four like frontages,
// each a screen of forty tall slender pillars standing before the walls; a grand flight of 51
// steps climbs to the main entrance in the west front, where a gilt disc with the seal of the
// state hangs in the middle. The roofs are in the Kerala manner: a tiled eave all round at the
// head of the pillars, a recessed top storey under a second tiled roof, and a gabled crown over
// the middle. The plan as modelled is 104 m square; heights follow the storeys in the photographs.
// The front (the west front) faces +z. Shared with the detail file through KL.
export const KL = { P: 6.6, W: 104, H: 19, vd: 4, F: 3.8, AW: 78, AH: 5 };
export const WALL = rendered('#e9cdb8'), WHITE = mat('#f6f2ea', 0.8), TILE = surface(mat('#a54a33', 0.85), 'tiles'), WOOD = surface(mat('#5a3a26', 0.8), 'carved'), STONE = mat('#b8b0a2', 0.9);

export function buildKeralaNiyamasabha() {
  const g = new THREE.Group(), f = new THREE.Group(), { P, W, H, vd, F, AW, AH } = KL;
  g.add(f);
  const hw = W / 2, rows = [];
  for (let k = 0; k < 5; k++) rows.push([1.1 + k * F, 2.2]);

  /* The basement and the grand steps: 51 to the west front, a lesser flight to each other side. */
  f.add(part('plinth', box(W + 14, P, W + 14, STONE), beltCourse(W + 14, W + 14, P - 0.5, 0.5, 0.25, WHITE)));
  const st = new THREE.Group();
  st.add(at(steps(34, P, 51, WHITE, 0.4), 0, 0, hw + 7), box(2, P + 1, 20.6, STONE, -18, 0, hw + 17.3), box(2, P + 1, 20.6, STONE, 18, 0, hw + 17.3));
  for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) { const s = steps(16, P, 28, WHITE, 0.4); s.rotation.y = a; s.position.set(Math.sin(a) * (hw + 7), 0, Math.cos(a) * (hw + 7)); st.add(s); }
  f.add(part('steps', mergeByMaterial(st)));

  /* The five floors behind the pillars, and the forty pillars of each frontage. */
  const b = storeyBlock(W - 2 * vd, W - 2 * vd, H, WALL, { trim: WHITE, rows, pitch: 2.6, ww: 1.3, courses: [F, 2 * F, 3 * F, 4 * F], plinth: 0.4, parapet: 0, cornice: 0, margin: 2.6 });
  const cols = [];
  for (let k = 0; k < 40; k++) {
    const u = -hw + 0.7 + (k * (W - 1.4)) / 39;
    cols.push([u, 0, hw - 0.7, 0.9, H, 0.9], [u, 0, -hw + 0.7, 0.9, H, 0.9]);
    if (k > 0 && k < 39) cols.push([hw - 0.7, 0, u, 0.9, H, 0.9], [-hw + 0.7, 0, u, 0.9, H, 0.9]);
  }
  b.add(box(W, 0.4, W, WHITE, 0, -0.02, 0), inst(unitCyl(10), cols, WHITE), columnTrim(cols, WHITE), box(W, 1.1, W, WHITE, 0, H, 0));
  f.add(part('colonnade', at(mergeByMaterial(b), 0, P, 0)));

  /* The roofs: a tiled eave round the head of the pillars, the recessed top storey under its own
     tiled roof, and the gabled crown over the middle. */
  const r = new THREE.Group(), y = P + H + 1.1;
  r.add(at(hippedRoof(W + 7, W + 7, 4.2, TILE), 0, y, 0));
  r.add(at(storeyBlock(AW, AW, AH, WALL, { trim: WHITE, rows: [[1.2, 2.2]], pitch: 2.6, ww: 1.3, plinth: 0, parapet: 0, cornice: 0.3 }), 0, y + 1.2, 0));
  r.add(at(hippedRoof(AW + 6, AW + 6, 7.5, TILE), 0, y + 1.2 + AH + 0.3, 0));
  // The crown: a square lantern storey with a timber-latticed front, under a gable on every side.
  const cy = y + 1.2 + AH + 4.2;
  r.add(box(24, 4.4, 24, WOOD, 0, cy, 0), at(gableRoof(28, 30, 7.4, TILE), 0, cy + 4.4, 0), at(gableRoof(28, 30, 7.4, TILE, { axis: 'x' }), 0, cy + 4.4, 0));
  r.add(at(kalash(2.4, M.gild), 0, cy + 11.7, 0));
  f.add(part('hiproof', mergeByMaterial(r)));

  addDetails(f, g);
  // The home view: the west front and its steps under the tiled roofs, from the forecourt.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.34, 0.13, 1.2], zoom: 0.6 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'colonnade', kind: 'colonnade', name: 'Pillared fronts', note: 'Four like frontages, each a screen of forty tall slender pillars standing before the walls of five floors.', view: { pad: 1.15 } },
  { key: 'steps', kind: 'steps', name: 'The 51 steps', note: 'The grand flight up to the main entrance in the west front.', view: { pad: 1.15 } },
  { key: 'hiproof', kind: 'hiproof', name: 'Tiled roofs', note: 'In the Kerala manner: a tiled eave all round at the head of the pillars, and a second roof over the recessed top storey.', view: { pad: 1.15 } },
  { key: 'gable', kind: 'gable', name: 'Crowning gables', note: 'The gabled roofs that crown the middle of the building, under a gilt finial.', view: { pad: 1.15 } },
  { key: 'seal', kind: 'medallion', name: 'State seal', note: 'A gilt disc with the seal of Kerala, hung in the middle of the west front.' },
  { key: 'plinth', kind: 'plinth', name: 'Basement', note: 'The high basement the five floors stand on.', view: { pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the forecourt', pos: [8, 2.4, 108], target: [0, 20, 52], fov: 60 },
  { id: 'steps', name: 'The 51 steps', box: [-22, 0, 52, 22, 27, 82], az: 22, el: 12 },
  { id: 'roofs', name: 'Tiled roofs', box: [-44, 26, -44, 44, 50, 44], az: 30, el: 26 },
  { id: 'pillars', name: 'Along the pillars', pos: [-74, 10, 72], target: [20, 14, 54], fov: 42 },
];
