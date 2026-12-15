import * as THREE from 'three';
import { part, tagged } from '../anatomy.js';
import { mat, box, cyl, at, inst, unitCyl } from '../helpers.js';
import { mergeByMaterial, columnTrim } from '../parts/components.js';
import { domeShell } from '../parts/colonial.js';
import { steps } from '../parts/doorways.js';
import { storeyBlock, framedWindows, faceSpots, domeOnDrum, rendered } from '../parts/civic.js';
import { addDetails } from '../details/manipur-assembly.js';

// The Manipur Legislative Assembly, Chingmeirong, Imphal: part of the Capitol Project founded in
// 2004 and opened by the Prime Minister on 3 December 2011. After photographs of the front
// across its pool: a cream building of three storeys under a broad, shallow dome with a tiered
// finial, an eight-sided tower with a small dome of the same kind at each corner; the middle of
// the front swells forward in a half-round bow of three open galleries, columns and balustrades
// on every floor, above a flight of steps. No measured drawings were found: the front is taken
// as 110 m and the heights follow the storeys in the photographs.
// The front faces +z. Shared with the detail file through MN.
export const MN = { W: 110, D: 56, F: 4.3, T: 12.9, BR: 21, DR: 15, TR: 5 };
export const CREAM = rendered('#ead9b3'), TRIM = mat('#f6eed8', 0.8), SHELL = mat('#d8c9a2', 0.7), ROOF = mat('#ac9f88', 0.95), DARK = mat('#3a3f44', 0.4, 0.2);
const ROWS = [[1.3, 2.3], [MN.F + 1.2, 2.3], [2 * MN.F + 1.1, 2.6, { shape: 'round' }]];

// A corner tower: eight-sided, a storey higher than the block, under a small shallow dome.
function tower() {
  const { F, T, TR } = MN, g = new THREE.Group(), h = T + 4.4, spots = [];
  const body = cyl(TR, TR + 0.2, h, CREAM, 0, 0, 0, 8);
  body.rotation.y = Math.PI / 8;
  g.add(body);
  for (const y of [F, 2 * F, T, h]) g.add(cyl(TR + 0.45, TR + 0.45, 0.35, TRIM, 0, y - 0.1, 0, 8).rotateY(Math.PI / 8));
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; for (const y of [1.3, F + 1.2, 2 * F + 1.1, T + 1]) spots.push([Math.sin(a) * TR * 0.93, y, Math.cos(a) * TR * 0.93, a]); }
  g.add(at(domeOnDrum(TR - 0.8, CREAM, { trim: TRIM, shell: SHELL, drumH: 1.4, windows: 0, profile: 'shallow', finialH: 2 }), 0, h + 0.25, 0));
  return new THREE.Group().add(mergeByMaterial(g), framedWindows(spots, 1.2, 2.2, TRIM, { shape: 'round' }));
}

export function buildManipurAssembly() {
  const g = new THREE.Group(), f = new THREE.Group(), { W, D, F, T, BR, DR, TR } = MN;
  g.add(f);
  const hx = W / 2, hz = D / 2;

  /* The block: three storeys of windows, round-headed on the top floor, and the corner towers. */
  const body = storeyBlock(W, D, T, CREAM, { trim: TRIM, rows: ROWS, pitch: 3.6, ww: 1.4, courses: [F, 2 * F], faces: ['back', 'left', 'right'], parapet: 1, roof: ROOF });
  body.add(framedWindows(faceSpots(W, D, [ROWS[0][0], ROWS[1][0]], { pitch: 3.6, faces: ['front'], skip: [[-BR - 1, BR + 1]] }), 1.4, 2.3, TRIM), framedWindows(faceSpots(W, D, [ROWS[2][0]], { pitch: 3.6, faces: ['front'], skip: [[-BR - 1, BR + 1]] }), 1.4, 2.6, TRIM, { shape: 'round' }));
  f.add(part('wing', mergeByMaterial(body)));
  for (const x of [-1, 1]) for (const z of [-1, 1]) f.add(part('tower', at(tower(), x * (hx - 0.6), 0, z * (hz - 0.6))));

  /* The bow: a half-round of three open galleries, columns and a balustrade to each, on a
     podium at the head of the steps. */
  const b = new THREE.Group(), cols = [], P = 1.5, n = 16;
  b.add(cyl(BR + 2, BR + 2, P, TRIM, 0, 0, hz, 64), cyl(BR - 3, BR - 3, T, CREAM, 0, P, hz, 48));
  for (let k = 0; k < 3; k++) {
    const y = P + k * F;
    b.add(cyl(BR + 0.6, BR + 0.6, 0.35, TRIM, 0, y + F - 0.35, hz, 64), cyl(BR + 0.2, BR + 0.2, 0.9, TRIM, 0, y, hz, 64), cyl(BR - 0.3, BR - 0.3, 0.92, CREAM, 0, y, hz, 64));
    for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI; cols.push([Math.sin(a) * BR, y, hz + Math.cos(a) * BR, 0.7, F - 0.35, 0.7]); }
  }
  b.add(inst(unitCyl(10), cols, TRIM), columnTrim(cols, TRIM), cyl(BR + 0.9, BR + 0.9, 1, CREAM, 0, P + T, hz, 64), cyl(BR + 1.2, BR + 1.2, 0.2, TRIM, 0, P + T + 1, hz, 64));
  b.add(box(5, 3.6, 0.2, DARK, 0, P, hz + BR - 2.9), part('steps', at(steps(26, P, 8, TRIM, 0.45), 0, 0, hz + BR + 2)));
  f.add(part('portico', mergeByMaterial(b)));

  /* The dome: a square base and a low drum over the middle, the broad shallow shell, and the
     tiered finial. */
  const d = new THREE.Group(), y0 = T + 0.3;
  d.add(box(2 * DR + 6, 2, 2 * DR + 6, CREAM), box(2 * DR + 6.6, 0.3, 2 * DR + 6.6, TRIM, 0, 2, 0), cyl(DR + 0.6, DR + 0.9, 3.4, CREAM, 0, 2.3, 0, 48), cyl(DR + 1.3, DR + 1, 0.5, TRIM, 0, 5.7, 0, 48));
  const shell = domeShell(DR, SHELL, { profile: 'shallow', ribs: 24, rib: 0.012 }), top = 6.2 + shell.userData.top;
  d.add(at(shell, 0, 6.2, 0), cyl(1.6, 2.2, 0.6, TRIM, 0, top - 0.1, 0, 16), cyl(1, 1.4, 0.6, TRIM, 0, top + 0.5, 0, 16), cyl(0.4, 0.8, 0.8, TRIM, 0, top + 1.1, 0, 12), cyl(0.06, 0.25, 1.6, TRIM, 0, top + 1.9, 0, 8));
  const ws = [];
  for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2; ws.push([Math.sin(a) * (DR + 0.72), 3, Math.cos(a) * (DR + 0.72), a]); }
  f.add(at(tagged('great-dome', mergeByMaterial(d), framedWindows(ws, 1.3, 2, TRIM, { shape: 'round', sill: false })), 0, y0, 2));

  addDetails(f, g);
  // The home view: the dome, the bow and the corner towers across the pool.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.34, 0.12, 1.2], zoom: 0.62 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'great-dome', kind: 'dome', name: 'Dome', note: 'Broad and shallow, with a tiered finial.' },
  { key: 'portico', kind: 'portico', name: 'Galleried bow', note: 'The middle of the front swells forward in a half-round bow of three open galleries, with columns and balustrades on every floor, above a flight of steps.', view: { pad: 1.15 } },
  { key: 'tower', kind: 'tower', name: 'Corner towers', note: 'Eight-sided, each under a small dome of the same kind as the great one.' },
  { key: 'wing', kind: 'wing', name: 'Main block', note: 'Three storeys, cream.', view: { pad: 1.15 } },
  { key: 'pool', kind: 'pool', name: 'Pool', note: 'A long pool with fountains before the front.', view: { pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'Across the pool', pos: [10, 2.2, 122], target: [0, 12, 28], fov: 50 },
  { id: 'bow', name: 'Galleried bow', box: [-24, 0, 28, 24, 16, 52], az: 22, el: 10 },
  { id: 'dome', name: 'Dome', box: [-18, 13, -16, 18, 34, 20], az: 28, el: 14 },
  { id: 'tower', name: 'Corner tower', box: [48, 0, 20, 60, 24, 34], az: 40, el: 8 },
];
