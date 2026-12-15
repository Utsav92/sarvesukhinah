import * as THREE from 'three';
import { part } from '../anatomy.js';
import { M, mat, photo, surface, box, cyl, at, onFace, inst, unitBox } from '../helpers.js';
import { mergeByMaterial, beltCourse } from '../parts/components.js';
import { domeShell } from '../parts/colonial.js';
import { steps } from '../parts/doorways.js';
import { storeyBlock, framedWindows, faceSpots } from '../parts/civic.js';
import { addDetails } from '../details/gujarat-vidhan-sabha.js';

// Vithalbhai Patel Bhavan, the Gujarat Vidhan Sabha, Sector 10, Gandhinagar (foundation stone 20
// March 1978, opened 8 July 1982), by H. K. Mewada, the planner of the city. After the Assembly's
// account and photographs of the front: a reinforced-concrete building of four floors clad in
// pale pink Dholpur stone, 33.45 m high to the top of the dome, standing on a platform in a pool
// about 200 m across and reached by causeways. The front is a tall glazed wall behind a screen
// of slender stone fins, between two solid pylons with banded faces, under a deep flat cornice
// at the head of a wide flight of steps; lower wings stand either side. Over the eight-sided
// chamber an eight-sided drum carries a ribbed dome with a tiered finial. The plan as modelled
// is 84 m square (estimated from the photographs and the pool).
// The front faces +z. Shared with the detail file through GJ.
export const GJ = { P: 3, W: 84, D: 76, H: 14, WH: 11.6, CW: 52, CP: 6, R: 100 };
export const STONE = photo(mat('#e3c3ab', 0.85), 'sandstone'), LIGHT = mat('#f0d8c4', 0.8), GLASS = surface(mat('#3d6b86', 0.15, 0.5), 'none'), ROOF = mat('#b7a696', 0.95);

export function buildGujaratVidhanSabha() {
  const g = new THREE.Group(), f = new THREE.Group(), { P, W, D, H, WH, CW, CP } = GJ;
  g.add(f);

  /* The platform in the pool, and the lower wings round the middle block. */
  f.add(part('plinth', box(W + 36, P, D + 40, STONE, 0, 0, 2), beltCourse(W + 36, D + 40, P - 0.4, 0.4, 0.2, LIGHT).translateZ(2)));
  const rows = [[1.4, 2.2], [5.2, 2.2], [8.8, 1.8]];
  const wing = storeyBlock(W, D, WH, STONE, { trim: LIGHT, rows, pitch: 3.4, ww: 1.2, courses: [3.9, 7.7], faces: ['back', 'left', 'right'], roof: ROOF, cornice: 0.8 });
  wing.add(framedWindows(faceSpots(W, D, rows.map((r) => r[0]), { pitch: 3.4, faces: ['front'], skip: [[-CW / 2 - 1, CW / 2 + 1]] }), 1.2, 2.2, LIGHT));
  f.add(part('wing', at(mergeByMaterial(wing), 0, P, 0)));

  /* The middle block: taller, standing forward, its front a glazed wall behind stone fins
     between two banded pylons, under a deep cornice. */
  const c = new THREE.Group(), fz = D / 2 + CP, fins = [];
  c.add(box(CW, H, D * 0.72 + CP, STONE, 0, 0, fz - (D * 0.72 + CP) / 2 - 1.6), box(CW - 1, 0.3, D * 0.72 + CP - 1, ROOF, 0, H + 0.1, fz - (D * 0.72 + CP) / 2 - 1.6));
  c.add(box(CW - 18, H - 1.8, 0.3, GLASS, 0, 0.6, fz - 1.5));
  for (let k = 0; k <= 12; k++) fins.push([-(CW - 18) / 2 + (k * (CW - 18)) / 12, 0.6, fz - 0.7, 0.5, H - 1.8, 1.5]);
  c.add(part('fins', inst(unitBox(), fins, LIGHT)), box(CW - 18, 0.6, 2, STONE, 0, 0, fz - 0.8), box(CW - 18.4, 0.3, 1.2, LIGHT, 0, 7.6, fz - 1));
  for (const s of [-1, 1]) {
    const py = new THREE.Group();
    py.add(box(9, H + 0.6, 4.6, STONE, s * (CW / 2 - 4.5), 0, fz - 0.7));
    for (let k = 0; k < 7; k++) py.add(box(9.1, 0.25, 4.7, LIGHT, s * (CW / 2 - 4.5), 1.6 + k * 2.1, fz - 0.7));
    c.add(part('pylon', py));
  }
  c.add(box(CW + 2.4, 1.2, 7, STONE, 0, H - 0.6, fz - 0.6), box(CW + 3, 0.3, 7.6, LIGHT, 0, H + 0.6, fz - 0.6));
  c.add(part('steps', at(steps(CW - 18, P, 15, LIGHT, 0.46), 0, -P, fz + 0.2)));
  f.add(part('facade', at(mergeByMaterial(c), 0, P, 0)));

  /* The dome over the chamber: an eight-sided drum, a ribbed shell, a tiered finial. */
  const d = new THREE.Group(), R = 11.5, y0 = P + H + 0.4;
  const drum = cyl(R + 0.4, R + 0.7, 2.6, STONE, 0, 0, 0, 8);
  drum.rotation.y = Math.PI / 8;
  d.add(box(30, 0.8, 30, STONE, 0, -0.4, 0), drum, cyl(R + 1, R + 0.8, 0.4, LIGHT, 0, 2.6, 0, 8).rotateY(Math.PI / 8));
  for (let k = 0; k < 8; k++) d.add(onFace(box(4, 1.3, 0.1, mat('#5d4a40', 0.8), 0, 0.7, 0.05), (k / 8) * Math.PI * 2, (R + 0.55) * Math.cos(Math.PI / 8)));
  const shell = domeShell(R, STONE, { profile: 'round', ribs: 16, rib: 0.02 }), top = 3 + shell.userData.top;
  d.add(at(shell, 0, 3, 0), cyl(1.5, 1.9, 0.5, LIGHT, 0, top - 0.1, 0, 16), cyl(1, 1.3, 0.4, LIGHT, 0, top + 0.4, 0, 16), cyl(0.5, 0.8, 0.4, LIGHT, 0, top + 0.8, 0, 16), cyl(0.05, 0.3, 0.9, M.gild, 0, top + 1.2, 0, 8));
  f.add(at(mergeByMaterial(d), 0, y0, -2));

  addDetails(f, g);
  // The home view: the glazed front between its pylons and the dome, across the pool.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.36, 0.14, 1.2], zoom: 0.62 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'dome', kind: 'dome', name: 'Dome', note: 'Ribbed, on an eight-sided drum over the eight-sided chamber, with a tiered finial. Its top is 33.45 m up.' },
  { key: 'facade', kind: 'facade', name: 'Glazed front', note: 'A tall glazed wall behind the fins, between the pylons, under a deep flat cornice at the head of a wide flight of steps.', view: { pad: 1.15 } },
  { key: 'pylon', kind: 'pylon', name: 'Pylons', note: 'Two solid masses with banded faces, either side of the glazed front.' },
  { key: 'fins', kind: 'brisesoleil', name: 'Stone fins', note: 'A screen of slender upright fins standing before the glass.', view: { pad: 1.15 } },
  { key: 'wing', kind: 'wing', name: 'Wings', note: 'Lower blocks either side, clad like the rest in pale pink Dholpur stone.', view: { pad: 1.15 } },
  { key: 'plinth', kind: 'plinth', name: 'Platform', note: 'The building stands on a platform in the pool.', view: { pad: 1.15 } },
  { key: 'pool', kind: 'pool', name: 'Pool', note: 'About 200 m across, with fountains.', view: { pad: 1.15 } },
  { key: 'causeway', kind: 'causeway', name: 'Causeways', note: 'The wide one runs up the axis to the steps, and one comes in from each side.', view: { pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the causeway', pos: [10, 4.6, 104], target: [0, 15, 30], fov: 52 },
  { id: 'glazed', name: 'Glazed front', box: [-28, 3, 36, 28, 20, 46], az: 18, el: 6 },
  { id: 'dome', name: 'Dome', box: [-14, 17, -16, 14, 34, 12], az: 28, el: 16 },
  { id: 'pool', name: 'In its pool', box: [-104, 0, -100, 104, 34, 104], az: 20, el: 40 },
];
