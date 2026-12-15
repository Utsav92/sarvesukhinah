import * as THREE from 'three';
import { part } from '../anatomy.js';
import { mat, surface, box, cyl, at } from '../helpers.js';
import { mergeByMaterial, pilasters } from '../parts/components.js';
import { column, domeShell, classicalDoor } from '../parts/colonial.js';
import { steps } from '../parts/doorways.js';
import { storeyBlock, rendered } from '../parts/civic.js';
import { addDetails } from '../details/west-bengal-assembly.js';

// The West Bengal Assembly House, Kolkata (foundation stone 9 July 1928, opened 9 February 1931),
// by J. Greaves, built by Martin & Company. After the Assembly's own account and photographs of
// the south front: the plan is the letter H. The bar is the chamber block, standing forward in
// the middle behind a portico of giant columns between two plain pylons, at the head of a broad
// flight of steps; behind the portico a low saucer dome, earth-red against the white, covers the
// chamber. Two-storey ranges run out either side to the uprights of the H, long blocks that
// come forward as pavilions with columns of their own. All is white-painted plaster. The front
// is about 150 m across; heights are worked out from the storeys in the photographs.
// The front faces +z. Shared with the detail file through WB.
export const WB = { W: 150, G: 6.2, T: 12.4, WD: 17, CW: 42, CH: 17, CP: 10, CD: 46, EW: 21, EP: 15, ED: 62, P: 2.2 };
export const WHITE = rendered('#f1ede3'), TRIM = mat('#faf7f0', 0.8), DOME = surface(mat('#9a5f47', 0.85), 'carved'), ROOF = mat('#a7a297', 0.95);

export function buildWestBengalAssembly() {
  const g = new THREE.Group(), f = new THREE.Group(), { W, G, T, WD, CW, CH, CP, CD, EW, EP, ED, P } = WB;
  g.add(f);
  const rows = [[1.5, 3.3], [G + 1.4, 3.1]], lw = (W - CW) / 2 - EW, lx = CW / 2 + lw / 2;

  /* The two ranges of the bar, and the uprights of the H at their ends. */
  for (const s of [-1, 1]) {
    const r = storeyBlock(lw + 0.4, WD, T, WHITE, { trim: TRIM, rows, pitch: 3.9, ww: 1.5, hood: true, courses: [G], faces: ['front', 'back'], roof: ROOF });
    r.add(at(pilasters(lw - 1, Math.round(lw / 3.9) + 1, 0.7, T - 0.9, 0.16, TRIM), 0, 0.9, WD / 2 + 0.02));
    f.add(part('wing', at(mergeByMaterial(r), s * lx, 0, 0)));
    // The upright: a long block, its south end a pavilion with four columns before three doors.
    const e = storeyBlock(EW, ED, T + 1.6, WHITE, { trim: TRIM, rows, pitch: 3.9, ww: 1.5, hood: true, courses: [G], faces: ['back', 'left', 'right'], roof: ROOF });
    const ez = ED / 2;
    e.add(box(EW - 4, 0.6, 3.4, TRIM, 0, 0, ez + 1.7), at(steps(EW - 6, 0.6, 3, TRIM, 0.4), 0, 0, ez + 3.4));
    for (let k = 0; k < 4; k++) e.add(at(column(0.62, T - 1.2, TRIM), -6 + k * 4, 0.6, ez + 2.4));
    e.add(box(EW - 3, 1.5, 3.6, TRIM, 0, T - 0.6, ez + 1.7), box(EW - 2.4, 0.3, 4.1, TRIM, 0, T + 0.9, ez + 1.9));
    for (const x of [-4, 0, 4]) e.add(at(classicalDoor(1.9, 4, { m: WHITE, trim: TRIM, top: null }), x, 0.6, ez + 0.02), at(classicalDoor(1.6, 3.1, { m: WHITE, trim: TRIM, fill: 'glass', top: null, shape: 'flat' }), x, G + 1.4, ez + 0.02));
    f.add(part('pavilion', at(mergeByMaterial(e), s * (W / 2 - EW / 2), 0, EP - ED / 2)));
  }

  /* The chamber block and its portico: eight giant columns between two pylons, an attic over. */
  const c = new THREE.Group(), cz = CP - CD / 2, fz = CP;
  c.add(at(storeyBlock(CW, CD, CH, WHITE, { trim: TRIM, rows: [[P + 1.4, 3.3], [P + G + 1.2, 3.1]], pitch: 3.9, ww: 1.5, hood: true, faces: ['back', 'left', 'right'], courses: [P + G], parapet: 1.2, roof: ROOF }), 0, 0, cz));
  c.add(box(34, P, 7, TRIM, 0, 0, fz + 3.5));
  for (let k = 0; k < 8; k++) c.add(at(column(0.8, 11.4, TRIM), -11.2 + k * 3.2, P, fz + 5.2));
  for (const s of [-1, 1]) c.add(box(5.4, CH + 1.6, 7.4, WHITE, s * 17.2, 0, fz + 3.5), box(5.9, 0.35, 7.9, TRIM, s * 17.2, CH + 1.6, fz + 3.5), box(5.9, 0.9, 7.9, TRIM, s * 17.2, 0, fz + 3.5));
  c.add(box(29, 1.7, 3.2, TRIM, 0, P + 11.4, fz + 5.2), box(29.6, 0.35, 7, TRIM, 0, P + 13.1, fz + 3.6), box(29, CH + 1.6 - P - 13.45, 6.6, WHITE, 0, P + 13.45, fz + 3.5));
  for (const x of [-9.6, -3.2, 3.2, 9.6]) c.add(at(classicalDoor(2, 4.6, { m: WHITE, trim: TRIM, top: null }), x, P, fz + 0.02), at(classicalDoor(1.7, 3, { m: WHITE, trim: TRIM, fill: 'glass', top: null, shape: 'flat' }), x, P + G + 1, fz + 0.02));
  c.add(part('steps', at(steps(28, P, 11, TRIM, 0.42), 0, 0, fz + 7)));
  f.add(part('portico', mergeByMaterial(c)));

  /* The saucer dome over the chamber, on a low drum. */
  const d = new THREE.Group(), dy = CH + 0.3;
  d.add(cyl(11, 11.3, 2, WHITE, 0, dy, 0, 48), cyl(11.5, 11.5, 0.35, TRIM, 0, dy + 2, 0, 48));
  const shell = domeShell(10.6, DOME, { profile: 'shallow' });
  d.add(at(shell, 0, dy + 2.35, 0), cyl(0.9, 1.3, 0.6, TRIM, 0, dy + 2.3 + shell.userData.top, 0, 16));
  f.add(at(mergeByMaterial(d), 0, 0, cz + 2));

  addDetails(f, g);
  // The home view: the portico and the dome across the lawns, from a little west of the axis.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.3, 0.13, 1.2], zoom: 0.55 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'portico', kind: 'portico', name: 'Portico', note: 'Giant columns between two plain pylons, at the head of a broad flight of steps: the front of the chamber block, the bar of the H.', view: { pad: 1.15 } },
  { key: 'dome', kind: 'dome', name: 'Saucer dome', note: 'Low, and earth-red against the white, over the chamber behind the portico.' },
  { key: 'wing', kind: 'wing', name: 'Ranges', note: 'Two storeys, running out either side of the chamber block to the uprights of the H.', view: { pad: 1.15 } },
  { key: 'pavilion', kind: 'pavilion', name: 'End blocks', note: 'The uprights of the H: long blocks that come forward as pavilions with columns of their own.', view: { pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the lawn', pos: [14, 2.4, 92], target: [0, 10, 12], fov: 52 },
  { id: 'portico', name: 'Portico', box: [-21, 0, 8, 21, 20, 24], az: 18, el: 7 },
  { id: 'dome', name: 'Saucer dome', box: [-14, 16, -26, 14, 30, 2], az: 25, el: 22 },
  { id: 'plan', name: 'The H plan', box: [-78, 0, -50, 78, 30, 30], az: 0, el: 55 },
];
