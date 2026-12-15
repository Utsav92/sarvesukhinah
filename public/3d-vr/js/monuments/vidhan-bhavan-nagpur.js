import * as THREE from 'three';
import { part } from '../anatomy.js';
import { mat, photo, surface, box, cyl, at, hipRoof } from '../helpers.js';
import { mergeByMaterial, beltCourse, railing } from '../parts/components.js';
import { arcadeSkin, cellRow } from '../parts/mughal.js';
import { steps } from '../parts/doorways.js';
import { storeyBlock, framedWindows, faceSpots, hippedRoof } from '../parts/civic.js';
import { addDetails } from '../details/vidhan-bhavan-nagpur.js';
import { detail } from '../detail.js';

// Vidhan Bhavan, Civil Lines, Nagpur (foundation stone 1912), where the Maharashtra legislature
// holds its winter session. After photographs of the front: a long building of two storeys in
// red brick banded with buff stone. The ranges have square-headed openings below and a verandah
// of wide round arches above, behind iron railings, under green hipped roofs with deep eaves;
// the pavilions at the middle and the two ends stand forward and a little higher, faced in buff
// stone with bands of red, under green pyramid roofs. No measured drawings were found: the front
// is taken as 116 m and the heights follow the storeys in the photographs.
// The front faces +z. Shared with the detail file through NG.
export const NG = { W: 116, D: 18, G: 5.6, T: 11.2, vd: 2.6, PW: 15, PH: 13, PO: 3.5, RD: 34 };
export const BRICK = surface(mat('#a8412f', 0.88), 'brick'), BUFF = photo(mat('#d9c39c', 0.85), 'sandstone'), LIGHT = mat('#e7d8b6', 0.8), GREEN = surface(mat('#3f7d62', 0.6, 0.15), 'none'), IRON = mat('#2e3230', 0.6, 0.5);

// Bands of the other stone round a block w by d and h high: one every `step` metres.
function bands(w, d, h, m, step = 1.5, from = 1.2) {
  const g = new THREE.Group();
  for (let y = from; y < h - 0.4; y += step) g.add(beltCourse(w, d, y, 0.32, 0.03, m));
  return g;
}

// A pavilion: buff stone banded in red, tall round-headed windows above square ones, a green
// pyramid roof with a finial.
function pavilion(w) {
  const { D, G, PH, PO } = NG, g = new THREE.Group(), d = D + 2 * PO;
  g.add(storeyBlock(w, d, PH, BUFF, { trim: LIGHT, rows: [[1.3, 2.8], [G + 1.2, 4, { shape: 'round', ww: 1.9 }]], pitch: 4.2, ww: 1.5, courses: [G], parapet: 0, cornice: 0.9, margin: 3.2, out: 0.06 }), bands(w, d, PH, BRICK));
  g.add(at(hipRoof(w + 2.4, d + 2.4, 5.6, GREEN), 0, PH + 0.32, 0), cyl(0.12, 0.3, 1.6, LIGHT, 0, PH + 5.9, 0, 8));
  return mergeByMaterial(g);
}

export function buildVidhanBhavanNagpur() {
  const g = new THREE.Group(), f = new THREE.Group(), { W, D, G, T, vd, PW, PO, RD } = NG;
  g.add(f);
  const CW = PW + 4, lw = (W - CW) / 2 - PW, lx = CW / 2 + lw / 2, n = Math.round(lw / 4.4);

  /* The two ranges: square openings below, the arched verandah above, the green roof. */
  for (const s of [-1, 1]) {
    const r = new THREE.Group();
    r.add(box(lw + 0.4, T, D - vd, BRICK, 0, 0, -vd / 2), at(bands(lw + 0.4, D - vd, T, BUFF), 0, 0, -vd / 2));
    r.add(at(arcadeSkin(lw + 0.4, T - G, cellRow(n, lw / n, 0.2, lw / n - 1.3, 4.8), vd, BRICK, { trim: BUFF, pointed: false, fill: 'room', ring: !detail.low }), 0, G, D / 2 - vd));
    r.add(box(lw + 0.4, G, vd, BRICK, 0, 0, D / 2 - vd / 2), box(lw + 0.6, 0.35, vd + 0.4, BUFF, 0, G - 0.15, D / 2 - vd / 2 + 0.1), box(lw + 0.5, 0.32, 0.1, BUFF, 0, 1.2, D / 2 + 0.03), box(lw + 0.5, 0.32, 0.1, BUFF, 0, 2.7, D / 2 + 0.03), box(lw + 0.5, 0.32, 0.1, BUFF, 0, 4.2, D / 2 + 0.03));
    r.add(at(railing(lw, 1, 0.08, IRON, 1.1), 0, G + 0.2, D / 2 - 0.3));
    r.add(framedWindows([...Array.from({ length: n }, (_, k) => [-lw / 2 + (k + 0.5) * (lw / n), 1.3, D / 2 + 0.08, 0]), ...faceSpots(lw, D - 2 * vd, [1.3, G + 1.3], { z: -vd, pitch: 4.4, faces: ['back'], out: 0.06 })], 1.5, 2.9, BUFF));
    r.add(at(hippedRoof(lw + 0.4, D + 3, 4.2, GREEN), 0, T + 0.1, 0), box(lw + 0.4, 0.3, D + 0.6, BUFF, 0, T - 0.2, 0));
    f.add(part('wing', at(mergeByMaterial(r), s * lx, 0, 0)));
    f.add(part('pavilion', at(pavilion(PW), s * (W / 2 - PW / 2), 0, 0)));
    // A rear wing behind each end, making the plan a shallow U.
    const b = storeyBlock(PW - 1, RD, T, BRICK, { trim: BUFF, rows: [[1.3, 2.9], [G + 1.3, 2.9]], pitch: 4.2, ww: 1.4, courses: [G], faces: ['left', 'right', 'back'], parapet: 0, cornice: 0.3, out: 0.06 });
    b.add(bands(PW - 1, RD, T, BUFF), at(hippedRoof(PW + 1.6, RD + 2, 4.2, GREEN), 0, T + 0.32, 0));
    f.add(at(mergeByMaterial(b), s * (W / 2 - PW / 2), 0, -D / 2 - PO - RD / 2 + 0.4));
  }

  /* The middle pavilion, with its porch: three arches at the head of a few steps, a balcony over. */
  const c = new THREE.Group(), pz = D / 2 + PO;
  c.add(pavilion(CW));
  c.add(box(11.6, 5.2, 4.4, BUFF, 0, 0, pz + 2.2 - 1.2), at(arcadeSkin(11.6, 5.2, cellRow(3, 3.6, 0.5, 2.4, 4.2).map((q) => [...q, 'room']), 1.2, BUFF, { trim: LIGHT, pointed: false }), 0, 0, pz + 3.2));
  c.add(box(12.2, 0.35, 5, LIGHT, 0, 5.2, pz + 2.1), at(railing(11.6, 1, 0.08, IRON, 1.1), 0, 5.55, pz + 4.3), at(steps(9, 0.5, 3, LIGHT, 0.4), 0, 0, pz + 4.4));
  for (let y = 1.2; y < 5; y += 1.5) c.add(box(11.7, 0.32, 0.06, BRICK, 0, y, pz + 4.42));
  f.add(part('facade', mergeByMaterial(c)));

  addDetails(f, g);
  // The home view: the banded front and its green roofs from the lawn, off the axis.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.34, 0.14, 1.2], zoom: 0.62 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'facade', kind: 'facade', name: 'Middle pavilion', note: 'Faced in buff stone with bands of red, a little higher than the ranges, under a green pyramid roof.', view: { az: 25, el: 10, pad: 1.2 } },
  { key: 'pavilion', kind: 'pavilion', name: 'End pavilions', note: 'Like the middle one, they stand forward of the ranges.', view: { pad: 1.15 } },
  { key: 'wing', kind: 'wing', name: 'Ranges', note: 'Red brick banded with buff stone: square-headed openings below and a verandah of wide round arches above, behind iron railings.', view: { pad: 1.15 } },
  { key: 'hiproof', kind: 'hiproof', name: 'Green roofs', note: 'Hipped, with deep eaves, over the ranges and the pavilions.', view: { pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the lawn', pos: [12, 2.2, 66], target: [0, 8, 10], fov: 52 },
  { id: 'centre', name: 'Middle pavilion', box: [-11, 0, 6, 11, 21, 20], az: 20, el: 8 },
  { id: 'verandah', name: 'Arched verandah', box: [12, 4, 6, 42, 16, 12], az: 15, el: 4 },
  { id: 'end', name: 'End pavilion', box: [42, 0, -10, 60, 21, 14], az: 40, el: 10 },
];
