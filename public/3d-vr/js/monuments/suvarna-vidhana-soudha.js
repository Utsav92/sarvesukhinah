import * as THREE from 'three';
import { part, tagged } from '../anatomy.js';
import { mat, photo, box, cyl, at, onFace, FACES, kalash } from '../helpers.js';
import { mergeByMaterial, chhajja, jali } from '../parts/components.js';
import { column, classicalDoor } from '../parts/colonial.js';
import { steps } from '../parts/doorways.js';
import { lionCapital } from '../parts/animals.js';
import { storeyBlock, framedWindows, faceSpots, domeOnDrum } from '../parts/civic.js';
import { addDetails } from '../details/suvarna-vidhana-soudha.js';
import { detail } from '../detail.js';

// Suvarna Vidhana Soudha, Belagavi (work at this site from August 2009; opened 11 October 2012),
// built so that the Karnataka legislature can sit in the north of the state. After photographs
// of the front and the published figures (46 m high, four floors over a basement): it follows the
// Vidhana Soudha in Bengaluru in a plainer hand. A long block of four floors with a square tower
// under a dome at each corner; in the middle a higher block stands forward, a porch of twelve
// tall columns at the head of a grand flight of steps, and over it the great dome on an
// eight-sided drum, four lesser domes about it, carrying the national emblem. The plan as
// modelled is 180 m by 96 m (estimated from the photographs and the floor area).
// The front faces +z. Shared with the detail file through SV.
export const SV = { W: 180, D: 96, F: 4.6, T: 18.4, G: 5.4, TW: 15, TH: 22, CW: 54, CD: 46, CP: 11, CH: 22.6 };
export const STONE = photo(mat('#d7d4ca', 0.85), 'granite'), LT = mat('#ecebe3', 0.8), SHELL = mat('#e4e2d8', 0.72), ROOF = mat('#aaa79e', 0.95);
const ROWS = [[1.3, 2.4], [SV.F + 1.2, 2.4], [2 * SV.F + 1.2, 2.4], [3 * SV.F + 1.1, 2.6, { shape: 'round' }]];

// A corner tower: four floors of windows, an eave, and a dome on an eight-sided drum.
function tower() {
  const { TW, TH } = SV, g = new THREE.Group();
  g.add(storeyBlock(TW, TW, TH, STONE, { trim: LT, rows: ROWS, pitch: 3.6, ww: 1.4, courses: [SV.F, SV.T], parapet: 0.9, margin: 3.2 }));
  for (const a of FACES) g.add(onFace(at(chhajja(TW + 0.6, 1.3, 0.42, 0.14, LT), 0, TH + 0.3, 0), a, TW / 2 + 0.02));
  g.add(at(domeOnDrum(4.3, STONE, { trim: LT, shell: SHELL, sides: 8, drumH: 2.8, win: { w: 1.1, h: 1.8, y: 0.5 } }), 0, TH + 1.3, 0), at(kalash(1.8, STONE), 0, TH + 9, 0));
  return g;
}

export function buildSuvarnaVidhanaSoudha() {
  const g = new THREE.Group(), f = new THREE.Group(), { W, D, T, G, TW, CW, CD, CP, CH } = SV;
  g.add(f);
  const hx = W / 2, hz = D / 2;

  /* The long block and its corner towers. */
  const b = storeyBlock(W - TW, D - TW, T, STONE, { trim: LT, rows: ROWS, pitch: 3.7, ww: 1.4, courses: [SV.F, 2 * SV.F, 3 * SV.F], faces: ['back', 'left', 'right'], parapet: 1, roof: ROOF });
  for (const [sill, wh, own = {}] of ROWS) b.add(framedWindows(faceSpots(W - TW, D - TW, [sill], { pitch: 3.7, faces: ['front'], skip: [[-CW / 2 - 1, CW / 2 + 1]] }), 1.4, wh, LT, own));
  for (const a of FACES) { const side = Math.abs(Math.sin(a)) > 0.5; b.add(onFace(at(chhajja((side ? D : W) - 2 * TW, 1.3, 0.42, 0.14, LT), 0, T + 0.3, 0), a, (side ? W : D) / 2 - TW / 2 + 0.02)); }
  f.add(part('wing', mergeByMaterial(b)));
  for (const x of [-1, 1]) for (const z of [-1, 1]) f.add(part('tower', at(mergeByMaterial(tower()), x * (hx - TW / 2), 0, z * (hz - TW / 2))));

  /* The middle block: higher and forward of the rest, the porch of twelve columns on its podium
     at the head of the steps, three doors in the wall behind and windows over them. */
  const c = new THREE.Group(), z0 = hz - TW / 2, fz = z0 + CP, cy = G + 12.6;
  c.add(at(storeyBlock(CW, CD, CH, STONE, { trim: LT, rows: ROWS, pitch: 3.7, ww: 1.4, faces: ['left', 'right', 'back'], courses: [SV.T], parapet: 1.1, roof: ROOF }), 0, 0, fz - 4 - CD / 2));
  c.add(box(46, G, 5, STONE, 0, 0, fz - 1.5), box(46.6, 0.3, 5.4, LT, 0, G, fz - 1.5));
  for (let k = 0; k < 12; k++) c.add(at(column(0.85, 12.3, STONE), -20.9 + k * 3.8, G + 0.3, fz - 0.4));
  c.add(box(46, 1.4, 2.2, STONE, 0, cy, fz - 0.4), box(46.4, 0.4, 5.2, LT, 0, cy + 1.4, fz - 1.6), at(chhajja(46.6, 1.5, 0.5, 0.16, LT), 0, cy + 2.1, fz + 0.72), box(46, CH - cy - 1.8, 1.2, STONE, 0, cy + 1.8, fz - 0.2));
  for (const x of [-12, 0, 12]) c.add(at(classicalDoor(x ? 2.6 : 3.2, x ? 5.2 : 6, { m: STONE, trim: LT, top: null }), x, G + 0.3, fz - 4 + 0.02));
  const pw = [];
  for (let k = -5; k <= 5; k++) pw.push([k * 3.8, G + 8.6, fz - 4, 0]);
  c.add(framedWindows(pw, 1.4, 2.6, LT, { shape: 'round' }));
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) c.add(box(1.5, G - k * 1.35 + 0.5, 3.15, STONE, s * 24.8, 0, fz + 1 + 1.6 + k * 3.15));
  c.add(part('steps', at(steps(48, G, 30, LT, 0.42), 0, 0, fz + 1)));
  f.add(part('portico', mergeByMaterial(c)));

  /* The great dome and the four lesser ones, and the national emblem at its crown. */
  const d = new THREE.Group(), dz = fz - 4 - CD / 2 + 4, dy = CH + 0.3;
  const dome = domeOnDrum(9.4, STONE, { trim: LT, shell: SHELL, sides: 8, drumH: 5.6, base: 25, baseH: 2.8, win: { w: 2.3, h: 3.5, y: 1, frame: 0.3, screen: jali(LT) }, pilasters: { w: 0.7, d: 0.3, pair: 1.3 } });
  d.add(tagged('great-dome', dome));
  for (const x of [-1, 1]) for (const z of [-1, 1]) d.add(at(domeOnDrum(3.2, STONE, { trim: LT, shell: SHELL, sides: 8, drumH: 2.2, windows: 0, finialH: 1.4 }), x * (CW / 2 - 6), 0.8, z * (CD / 2 - 6)));
  const top = dome.userData.top;
  d.add(cyl(1.1, 1.5, 1.1, STONE, 0, top - 0.1, 0, 16));
  if (detail.low) d.add(cyl(0.9, 1, 0.5, STONE, 0, top + 1, 0, 12), box(1.3, 2.4, 1.3, STONE, 0, top + 1.5, 0));
  else f.add(at(lionCapital(STONE, 1.5), 0, dy + top + 1, dz));
  f.add(at(mergeByMaterial(d), 0, dy, dz));

  addDetails(f, g);
  // The home view: the steps, the porch and the domes, from the lawns before the front.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.3, 0.1, 1.2], zoom: 0.55 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'great-dome', kind: 'dome', name: 'Great dome', note: 'On an eight-sided drum over the middle block, four lesser domes about it. The building is 46 m high.' },
  { key: 'capital', kind: 'sculpture', name: 'National emblem', note: 'The lion capital of Ashoka, at the crown of the great dome.' },
  { key: 'portico', kind: 'portico', name: 'Porch', note: 'Twelve tall columns at the head of a grand flight of steps.', view: { pad: 1.15 } },
  { key: 'tower', kind: 'tower', name: 'Corner towers', note: 'A square tower under a dome at each corner of the block.' },
  { key: 'wing', kind: 'wing', name: 'Main block', note: 'Four floors over a basement, after the Vidhana Soudha in Bengaluru in a plainer hand.', view: { pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the lawns', pos: [18, 3, 150], target: [0, 20, 44], fov: 52 },
  { id: 'porch', name: 'Steps and porch', box: [-28, 0, 44, 28, 26, 68], az: 20, el: 8 },
  { id: 'dome', name: 'Great dome', box: [-13, 22, 12, 13, 47, 38], az: 28, el: 12 },
  { id: 'tower', name: 'Corner tower', box: [74, 0, 32, 92, 32, 50], az: 40, el: 10 },
];
