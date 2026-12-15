import * as THREE from 'three';
import { part, tagged } from '../anatomy.js';
import { M, mat, surface, box, cyl, at, hipRoof, inst, unitCyl } from '../helpers.js';
import { mergeByMaterial, columnTrim } from '../parts/components.js';
import { steps } from '../parts/doorways.js';
import { storeyBlock, framedWindows, hippedRoof, taperBlock, rendered } from '../parts/civic.js';
import { addDetails } from '../details/goa-assembly.js';

// The Goa State Legislative Assembly Complex, Alto Porvorim (begun 22 January 1994, opened
// 5 March 2000), by Karan Grover and Associates, on the plateau across the Mandovi from Panaji.
// After the Assembly's account of the complex and photographs of the front: the assembly block,
// two storeys over a basement, is a square hall under a great pyramid roof of Mangalore tiles
// with a glazed ridge, its eaves carried on tall round columns the colour of laterite, at the
// head of a flight of steps. Round drum towers flank it, cream, each ringed by stepped
// corbelled bands under a small tiled cap; lower wings with tiled hip roofs run out to a
// further drum at each end. The base and the boundary walls are laterite. The complex is
// 135,000 sq ft; the front as modelled is about 130 m.
// The front faces +z. Shared with the detail file through GA.
export const GA = { H: 9, HW: 38, RH: 15, TX: 27, TR: 6.2, TH: 15, WL: 30, WD: 18, EX: 62 };
export const CREAM = rendered('#efdfc0'), TRIM = mat('#f8f1de', 0.8), LAT = M.laterite, COL = mat('#a2513a', 0.85), TILE = surface(mat('#b3573c', 0.85), 'tiles'), GLASS = surface(mat('#56747e', 0.15, 0.5), 'none');

// A drum tower r in radius and h high: cream walls on a laterite foot, three corbelled rings
// that step out under the top, and a low tiled cone.
function drumTower(r, h) {
  const g = new THREE.Group(), spots = [];
  g.add(cyl(r, r, h, CREAM, 0, 0, 0, 40), cyl(r + 0.25, r + 0.3, 1.8, LAT, 0, 0, 0, 40));
  for (let k = 0; k < 3; k++) g.add(cyl(r + 0.5 + k * 0.5, r + 0.3 + k * 0.5, 0.7, TRIM, 0, h - 2.4 + k * 0.8, 0, 40));
  g.add(cyl(r + 1.2, r + 1.2, 1.1, CREAM, 0, h, 0, 40), cyl(1, r + 1.6, r * 0.5, TILE, 0, h + 1.1, 0, 40), cyl(0.2, 0.9, 1, TRIM, 0, h + 1.1 + r * 0.5, 0, 12));
  for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; for (const y of [2.6, 7]) spots.push([Math.sin(a) * r, y, Math.cos(a) * r, a]); }
  return new THREE.Group().add(mergeByMaterial(g), framedWindows(spots, 1, 2.6, TRIM, { shape: 'round' }));
}

export function buildGoaAssembly() {
  const g = new THREE.Group(), f = new THREE.Group(), { H, HW, RH, TX, TR, TH, WL, WD, EX } = GA;
  g.add(f);

  /* The assembly block: the hall, its ring of tall columns, the pyramid roof and its glazed ridge. */
  const h = new THREE.Group(), cols = [], P = 1.6, hw = HW / 2;
  h.add(box(HW + 8, P, HW + 8, LAT), box(HW - 6, H, HW - 6, CREAM, 0, P, 0), box(HW - 8, 3, HW - 8, GLASS, 0, P + H, 0));
  for (let k = 0; k < 9; k++) {
    const u = -hw + (k * HW) / 8;
    cols.push([u, P, hw, 1.1, H + 1.4, 1.1], [u, P, -hw, 1.1, H + 1.4, 1.1]);
    if (k > 0 && k < 8) cols.push([hw, P, u, 1.1, H + 1.4, 1.1], [-hw, P, u, 1.1, H + 1.4, 1.1]);
  }
  h.add(part('columns', inst(unitCyl(12), cols, COL), columnTrim(cols, COL)), box(HW + 1.4, 0.8, HW + 1.4, TRIM, 0, P + H + 1.4, 0));
  h.add(part('pyramid-roof', at(taperBlock(HW + 7, HW + 7, 9, 9, RH, TILE), 0, P + H + 2.2, 0)), tagged('ridge', box(8, 1.8, 8, GLASS, 0, P + H + 2.2 + RH, 0), at(hipRoof(10.4, 10.4, 3, TILE), 0, P + H + 4 + RH, 0)));
  h.add(part('steps', at(steps(20, P, 9, TRIM, 0.44), 0, 0, hw + 4)), box(5, 4.4, 0.2, M.recess, 0, P, hw - 2.9));
  f.add(part('hall', mergeByMaterial(h)));

  /* The drum towers beside the hall, the tiled wings, and the drum at each end. */
  for (const s of [-1, 1]) {
    f.add(part('tower', at(drumTower(TR, TH), s * TX, 0, 10)), part('tower', at(drumTower(TR - 1, TH - 2.4), s * EX, 0, 6)));
    const w = storeyBlock(WL, WD, 8.4, CREAM, { trim: TRIM, rows: [[1.6, 2.2, { shape: 'round' }], [5, 2]], pitch: 3.6, ww: 1.3, faces: ['front', 'back'], plinth: 1.6, parapet: 0, cornice: 0.3 });
    w.add(at(hippedRoof(WL + 2, WD + 3, 5, TILE), 0, 8.7, 0));
    f.add(part('wing', at(mergeByMaterial(w), s * (TX + EX) / 2, 0, 0)));
  }

  /* The secretariat range behind: three storeys under a long tiled roof. */
  const b = storeyBlock(96, 16, 11.6, CREAM, { trim: TRIM, rows: [[1.6, 2.2], [5.2, 2.2], [8.8, 2]], pitch: 3.6, ww: 1.3, plinth: 1.6, parapet: 0, cornice: 0.3 });
  b.add(at(hippedRoof(99, 19, 5, TILE), 0, 11.9, 0));
  f.add(part('wing', at(mergeByMaterial(b), 0, 0, -HW / 2 - 16)));

  addDetails(f, g);
  // The home view: the tiled pyramid between its drum towers, from the garden.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.36, 0.14, 1.2], zoom: 0.6 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'hall', kind: 'hall', name: 'Assembly block', note: 'A square hall, two storeys over a basement of laterite, at the head of a flight of steps.', view: { pad: 1.15 } },
  { key: 'pyramid-roof', kind: 'hiproof', name: 'Pyramid roof', note: 'Of Mangalore tiles, over the square hall.', view: { pad: 1.15 } },
  { key: 'ridge', kind: 'skylight', name: 'Glazed ridge', note: 'A band of glass under a small tiled cap, at the top of the pyramid.' },
  { key: 'columns', kind: 'colonnade', name: 'Columns', note: 'Tall round columns the colour of laterite carry the eaves of the roof.', view: { pad: 1.15 } },
  { key: 'tower', kind: 'tower', name: 'Drum towers', note: 'Round and cream, each ringed by stepped corbelled bands under a small tiled cap. Two flank the hall and one stands at each end.' },
  { key: 'wing', kind: 'wing', name: 'Wings', note: 'Lower, under tiled hip roofs, between the drum towers.', view: { pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the garden', pos: [-8, 2.2, 56], target: [0, 12, 8], fov: 60 },
  { id: 'roof', name: 'Tiled pyramid', box: [-24, 10, -24, 24, 34, 24], az: 25, el: 16 },
  { id: 'drum', name: 'Drum tower', box: [20, 0, 2, 35, 22, 18], az: 30, el: 8 },
  { id: 'columns', name: 'Columns', pos: [10, 4, 50], target: [0, 7, 19], fov: 45 },
];
