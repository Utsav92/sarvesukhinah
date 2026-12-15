import * as THREE from 'three';
import { part } from '../anatomy.js';
import { mat, surface, box, cyl, at } from '../helpers.js';
import { mergeByMaterial, gableRoof } from '../parts/components.js';
import { porch, classicalDoor, pediment } from '../parts/colonial.js';
import { roofedBlock, framedWindows, rendered } from '../parts/civic.js';
import { addDetails } from '../details/himachal-vidhan-sabha.js';

// The Council Chamber, Shimla (1920–25), built for the Central Legislative Assembly and opened
// by the Viceroy, Lord Reading, in August 1925; the Himachal Pradesh Vidhan Sabha since
// statehood. After photographs: the entrance front is low and plain, cream walls under pitched
// roofs of sheet iron painted green, with a white portico in the middle: paired columns under a
// pediment that carries the Assembly's name. Behind, where the hill falls away, the chamber
// stands as a half-round block of several storeys ringed with galleries of windows. Sizes are
// worked out from the storeys in the photographs.
// The entrance front faces +z. Shared with the detail file through HV.
export const HV = { W: 62, D: 18, G: 4.2, T: 8.4, CW: 22, CH: 11, R: 19, CHH: 13 };
export const CREAM = rendered('#ead9b8'), WHITE = mat('#f6f3ea', 0.8), GREEN = surface(mat('#3d7a5b', 0.6, 0.15), 'none');

export function buildHimachalVidhanSabha() {
  const g = new THREE.Group(), f = new THREE.Group(), { W, D, G, T, CW, CH, R, CHH } = HV;
  g.add(f);
  const rows = [[1.1, 2.3], [G + 1, 2.2]], lw = (W - CW) / 2;

  /* The two ranges either side of the middle block, each under its own green roof. */
  for (const s of [-1, 1]) f.add(part('wing', at(mergeByMaterial(roofedBlock(lw + 0.4, D, T, CREAM, { trim: WHITE, rows, pitch: 3.4, ww: 1.3, courses: [G], faces: ['front', 'back', s > 0 ? 'right' : 'left'], roofM: GREEN, roofH: 3.6, dormers: 3 })), s * (CW / 2 + lw / 2), 0, 0)));

  /* The middle block: a storey higher, with a gable to the front, and the white portico before
     it: six columns in pairs under a pediment. */
  const c = roofedBlock(CW, D + 5, CH, CREAM, { trim: WHITE, rows: [...rows, [T + 0.5, 1.6]], pitch: 3.4, ww: 1.3, courses: [G, T], skip: [[-6.6, 6.6]], faces: ['front', 'left', 'right'], roofM: GREEN, roofH: 4.2 });
  const fz = (D + 5) / 2;
  c.add(at(gableRoof(13, 9, 3.6, GREEN), 0, CH + 0.3, fz - 4.4), at(pediment(13, 3.3, 0.6, CREAM, WHITE), 0, CH + 0.3, fz - 0.5));
  c.add(at(porch(13, 5.4, 5.6, { m: CREAM, trim: WHITE, cols: 6, paired: true, top: 'pediment', door: classicalDoor(2.4, 3.8, { m: CREAM, trim: WHITE }), stepsDown: 0.6 }), 0, 0.6, fz + 0.02), box(13.6, 0.6, 5.9, WHITE, 0, 0, fz + 2.9));
  c.add(framedWindows([[-4.4, G + 1.4, fz, 0], [0, G + 1.4, fz, 0], [4.4, G + 1.4, fz, 0]], 1.4, 2.2, WHITE));
  f.add(part('portico', at(mergeByMaterial(c), 0, 0, 2.5)));

  /* The chamber: a half-round block behind, three storeys of windows between white bands, under a
     low green cone. */
  const h = new THREE.Group(), hz = -D / 2 - 1, spots = [];
  h.add(cyl(R, R, CHH, CREAM, 0, 0, hz, 56), cyl(R + 0.5, R + 0.5, 0.3, WHITE, 0, CHH, hz, 56), cyl(2.4, R + 1.2, 4.4, GREEN, 0, CHH + 0.3, hz, 56), cyl(0.5, 2.4, 1.6, GREEN, 0, CHH + 4.7, hz, 16));
  for (const y of [4.2, 8.4]) h.add(cyl(R + 0.2, R + 0.2, 0.3, WHITE, 0, y, hz, 56));
  for (let k = 0; k < 20; k++) { const a = Math.PI / 2 + ((k + 0.5) / 20) * Math.PI; for (const y of [1.2, 5.4, 9.6]) spots.push([Math.sin(a) * R, y, hz + Math.cos(a) * R, a]); }
  f.add(part('chamber', mergeByMaterial(h), framedWindows(spots, 1.5, 2.3, WHITE)));

  addDetails(f, g);
  // The home view: the white portico and the green roofs, from the forecourt.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.36, 0.16, 1.2], zoom: 0.72 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'portico', kind: 'portico', name: 'Portico', note: 'Paired white columns under a pediment that carries the name of the Assembly.', view: { pad: 1.15 } },
  { key: 'chamber', kind: 'hall', name: 'Council Chamber', note: 'A half-round block of several storeys ringed with galleries of windows, where the hill falls away behind. The Central Legislative Assembly sat here from 1925.', view: { az: 180, el: 28, pad: 1.2 } },
  { key: 'wing', kind: 'wing', name: 'Entrance ranges', note: 'Low cream walls under pitched roofs of sheet iron painted green.', view: { pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the forecourt', pos: [6, 1.9, 36], target: [0, 6, 10], fov: 58 },
  { id: 'portico', name: 'Portico', box: [-8, 0, 10, 8, 12, 20], az: 20, el: 8 },
  { id: 'chamber', name: 'The chamber', box: [-21, 0, -32, 21, 20, -8], az: 180, el: 26 },
  { id: 'roofs', name: 'Green roofs', box: [-34, 6, -30, 34, 20, 14], az: 30, el: 40 },
];
