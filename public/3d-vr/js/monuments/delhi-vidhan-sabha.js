import * as THREE from 'three';
import { part } from '../anatomy.js';
import { mat, mesh, box, cyl, at, onFace, FACES } from '../helpers.js';
import { mergeByMaterial, chhajja } from '../parts/components.js';
import { arcadeSkin, cellRow } from '../parts/mughal.js';
import { porch, classicalDoor, balustrade } from '../parts/colonial.js';
import { storeyBlock, framedWindows, domeOnDrum, rendered } from '../parts/civic.js';
import { addDetails } from '../details/delhi-vidhan-sabha.js';
import { detail } from '../detail.js';

// The Old Secretariat, Civil Lines, Delhi (1912), by E. Montague Thomas: built in a year for the
// Secretariat and the Imperial Legislative Council when the capital moved from Calcutta, and now
// the Delhi Vidhan Sabha. After photographs of its east front: a long, low, white range of
// arcaded verandahs, a single storey for most of its length, with a taller pavilion in the
// middle that ends in a curved gable over three storeys of round-headed windows, a porch of
// columns before it; and standing clear above the roofs, two slender square towers with an open
// arcaded stage and a little dome each. The chamber is a half-round hall at the back. The front
// is some 230 m long; sizes are worked out from the storeys in the photographs.
// The front faces +z. Shared with the detail file through DV.
export const DV = { W: 230, D: 15, T: 6.8, vd: 3, CW: 36, CH: 12.4, FW: 13, FH: 17, TX: 46, TH: 27, EW: 18 };
export const WHITE = rendered('#f3f0e8'), TRIM = mat('#fbf9f3', 0.8), ROOF = mat('#a9a498', 0.95), CAP = mat('#c9c2b2', 0.7);

// One of the two towers, th high on y = 0: a plain square shaft with slit windows, a moulded
// band, an open stage of one arch a face under an eave, and a small dome on an eight-sided drum.
function tower(th) {
  const g = new THREE.Group(), w = 5, sh = th - 9.5;
  g.add(box(w + 0.8, 1.2, w + 0.8, TRIM), box(w, sh, w, WHITE), box(w + 0.5, 0.4, w + 0.5, TRIM, 0, sh, 0), box(w - 1.4, 5.2, w - 1.4, WHITE, 0, sh + 0.4, 0));
  for (const a of FACES) {
    g.add(onFace(arcadeSkin(w, 5.2, [[0, 0.5, 2.4, 4.2, 'room']], 0.7, WHITE, { trim: TRIM, pointed: false }), a, w / 2 - 0.7).translateY(sh + 0.4));
    g.add(onFace(at(chhajja(w + 0.5, 0.9, 0.3, 0.12, TRIM), 0, sh + 5.9, 0), a, w / 2 + 0.02));
    for (const y of [4, 9, 14]) if (y < sh - 3) g.add(onFace(box(0.5, 2.2, 0.06, mat('#4a3f38', 0.9), 0, y, 0.03), a, w / 2));
  }
  g.add(box(w - 0.4, 0.8, w - 0.4, WHITE, 0, sh + 5.9, 0), at(domeOnDrum(1.7, WHITE, { trim: TRIM, shell: CAP, sides: 8, drumH: 1.1, windows: 0, profile: 'tall', finialH: 1.6 }), 0, sh + 6.7, 0));
  return mergeByMaterial(g);
}

// The curved gable over the middle pavilion: w wide, h high, on y = 0.
function gable(w, h) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h * 0.25); s.quadraticCurveTo(w * 0.36, h * 0.3, w * 0.22, h * 0.7);
  s.absarc(0, h * 0.7, w * 0.22, 0, Math.PI, false);
  s.quadraticCurveTo(-w * 0.36, h * 0.3, -w / 2, h * 0.25); s.closePath();
  return mesh(new THREE.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: false, curveSegments: 16 }).translate(0, 0, -0.4), WHITE);
}

export function buildDelhiVidhanSabha() {
  const g = new THREE.Group(), f = new THREE.Group(), { W, D, T, vd, CW, CH, FW, FH, TX, TH, EW } = DV;
  g.add(f);

  /* The long single-storey ranges: an arcaded verandah to the front, windows behind. */
  const lw = W / 2 - CW / 2 - EW, lx = CW / 2 + lw / 2, n = Math.round(lw / 3.7);
  for (const s of [-1, 1]) {
    const r = new THREE.Group();
    r.add(box(lw + 0.4, T, D - vd, WHITE, 0, 0, -vd / 2), box(lw, 0.12, D - 0.8, ROOF, 0, T + 0.3, 0));
    r.add(at(arcadeSkin(lw + 0.4, T, cellRow(n, lw / n, 0.4, lw / n - 1.3, 5.2), vd, WHITE, { trim: TRIM, pointed: false, fill: 'room', ring: !detail.low }), 0, 0, D / 2 - vd));
    r.add(box(lw + 0.8, 0.3, D + 0.8, TRIM, 0, T, 0), at(balustrade(lw, 0.9, TRIM), 0, T + 0.3, D / 2 - 0.3), box(lw + 0.4, 0.9, 0.3, WHITE, 0, T + 0.3, -D / 2 + 0.2));
    r.add(framedWindows(Array.from({ length: n }, (_, k) => [-lw / 2 + (k + 0.5) * (lw / n), 1.4, -D / 2, Math.PI]), 1.4, 3.4, TRIM, { shape: 'round' }));
    f.add(part('wing', at(mergeByMaterial(r), s * lx, 0, 0)));
    // The end pavilion: two storeys under a small pediment-like gable.
    const e = storeyBlock(EW, D + 6, CH - 1, WHITE, { trim: TRIM, rows: [[1.4, 3.4, { shape: 'round' }], [T + 0.8, 2.6]], pitch: 3.6, ww: 1.4, courses: [T], roof: ROOF });
    e.add(at(gable(8, 3.2), 0, CH - 0.68, (D + 6) / 2 - 0.5));
    f.add(part('pavilion', at(mergeByMaterial(e), s * (W / 2 - EW / 2), 0, 1.5)));
    f.add(part('tower', at(tower(TH), s * TX, 0, -1)));
  }

  /* The middle pavilion: two storeys, and before them the gabled frontispiece and its porch. */
  const c = new THREE.Group(), fz = D / 2 + 5;
  c.add(at(storeyBlock(CW, D + 6, CH, WHITE, { trim: TRIM, rows: [[1.4, 3.4, { shape: 'round' }], [T + 0.8, 3]], pitch: 3.6, ww: 1.4, courses: [T], skip: [[-FW / 2 - 1, FW / 2 + 1]], faces: ['front', 'left', 'right'], roof: ROOF }), 0, 0, 3));
  c.add(box(FW, FH, 6, WHITE, 0, 0, fz - 1), box(FW + 0.6, 0.35, 6.6, TRIM, 0, FH, fz - 1), box(FW + 0.5, 0.3, 6.5, TRIM, 0, T, fz - 1), box(FW + 0.5, 0.3, 6.5, TRIM, 0, CH, fz - 1));
  c.add(at(gable(FW - 1, 5), 0, FH + 0.35, fz + 1.5), cyl(1, 1, 0.14, TRIM, 0, 0, 0, 20).rotateX(Math.PI / 2).translateY(fz + 1.95).translateZ(-(FH + 3.6)));
  const wins = [];
  for (const x of [-4, 0, 4]) wins.push([x, T + 0.9, fz + 2, 0], [x, CH + 0.8, fz + 2, 0]);
  c.add(framedWindows(wins, 1.7, 3.6, TRIM, { shape: 'round' }));
  c.add(at(porch(12, 5.5, 5.6, { m: WHITE, trim: TRIM, cols: 4, paired: true, top: 'balustrade', door: classicalDoor(2.6, 4.4, { m: WHITE, trim: TRIM }), stepsDown: 0.5 }), 0, 0.5, fz + 2.02), box(12.6, 0.5, 6, TRIM, 0, 0, fz + 4.9));
  f.add(part('facade', mergeByMaterial(c)));

  /* The chamber: a half-round hall behind the middle, under a low cone of a roof. */
  const h = new THREE.Group(), R = 17, hz = -D / 2 - 2, spots = [];
  h.add(cyl(R, R, CH, WHITE, 0, 0, hz, 48), cyl(R + 0.4, R + 0.4, 0.32, TRIM, 0, CH, hz, 48), cyl(2, R - 0.6, 3.4, ROOF, 0, CH + 0.32, hz, 48), cyl(R + 0.14, R + 0.14, 0.9, TRIM, 0, 0, hz, 48));
  for (let k = 0; k < 15; k++) { const a = Math.PI / 2 + ((k + 0.5) / 15) * Math.PI; for (const y of [1.4, T + 0.8]) spots.push([Math.sin(a) * R, y, hz + Math.cos(a) * R, a]); }
  f.add(part('hall', mergeByMaterial(h), framedWindows(spots, 1.4, 3, TRIM, { shape: 'round' })));

  addDetails(f, g);
  // The home view: the gabled middle between its two towers, from across the forecourt.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.3, 0.1, 1.2], zoom: 0.42 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'facade', kind: 'facade', name: 'Gabled pavilion', note: 'The middle pavilion ends in a curved gable over three storeys of round-headed windows, a porch of columns before it.', view: { pad: 1.15 } },
  { key: 'tower', kind: 'tower', name: 'Towers', note: 'Two slender square towers standing clear above the roofs, each with an open arcaded stage and a little dome.' },
  { key: 'wing', kind: 'wing', name: 'Arcaded verandahs', note: 'A long, low white range, a single storey for most of its 230 m.', view: { pad: 1.15 } },
  { key: 'pavilion', kind: 'pavilion', name: 'End pavilions', note: 'A pavilion closes each end of the range.', view: { pad: 1.15 } },
  { key: 'hall', kind: 'hall', name: 'Chamber', note: 'A half-round hall at the back.', view: { az: 180, el: 28, pad: 1.2 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the forecourt', pos: [12, 2.2, 78], target: [0, 9, 12], fov: 52 },
  { id: 'gable', name: 'Gabled pavilion', box: [-9, 0, 8, 9, 23, 20], az: 20, el: 7 },
  { id: 'tower', name: 'A tower', box: [42, 0, -5, 50, 30, 3], az: 25, el: 6 },
  { id: 'chamber', name: 'The chamber', box: [-19, 0, -28, 19, 17, -8], az: 180, el: 28 },
];
