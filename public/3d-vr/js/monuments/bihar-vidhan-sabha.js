import * as THREE from 'three';
import { part } from '../anatomy.js';
import { mat, mesh, box, cyl, at } from '../helpers.js';
import { mergeByMaterial } from '../parts/components.js';
import { porch, classicalDoor, balustrade, domeShell } from '../parts/colonial.js';
import { urn } from '../parts/sculpture.js';
import { storeyBlock, framedWindows } from '../parts/civic.js';
import { addDetails } from '../details/bihar-vidhan-sabha.js';

// The Bihar Vidhan Sabha, Patna (completed March 1920), designed by A. M. Millwood for the
// Legislative Council of Bihar and Orissa in a free Renaissance manner. After photographs of its
// north front and the state's own account of it: the front is 230 ft (70 m) long and two storeys
// high, cream-washed, with round-arched openings below and square-headed windows above. The
// middle bay and the two ends stand forward as pavilions, each crowned by a shaped gable between
// corner piers; a porch of columns stands before the middle one. The chamber is a semicircle at
// the back. Heights are taken from the storeys in the photographs.
// The front faces +z. Shared with the detail file through BV.
export const BV = { W: 70, D: 20, G: 5.8, T: 11.6, CW: 17, EW: 11.5, CP: 3, EP: 2 };
export const CREAM = mat('#ead9b4', 0.85), WHITE = mat('#f4efe3', 0.8), ROOF = mat('#a59c8c', 0.95);

// A shaped gable w wide and h high, `depth` thick, on y = 0: shoulders curving in to a round head.
export function shapedGable(w, h, depth, m, trim) {
  const g = new THREE.Group(), s = new THREE.Shape(), r = w * 0.22;
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h * 0.18);
  s.quadraticCurveTo(w * 0.3, h * 0.2, r, h - r);
  s.absarc(0, h - r, r, 0, Math.PI, false);
  s.quadraticCurveTo(-w * 0.3, h * 0.2, -w / 2, h * 0.18); s.closePath();
  g.add(mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 16 }).translate(0, 0, -depth / 2), m));
  g.add(box(w + 0.5, 0.25, depth + 0.3, trim, 0, -0.02, 0), cyl(r * 0.45, r * 0.45, 0.12, trim, 0, 0, 0, 20).rotateX(Math.PI / 2).translateY(depth / 2 + 0.03).translateZ(-(h - r)));
  return g;
}

// A pavilion w wide standing `out` forward of the front: two storeys of three bays between
// corner piers topped with urns, under a shaped gable.
function pavilion(w, out, gable) {
  const { G, T, D } = BV, g = new THREE.Group(), h = T + 1.2;
  g.add(storeyBlock(w, D + out, h, CREAM, { trim: WHITE, rows: [[1.3, 3.1, { shape: 'round' }], [G + 1.3, 2.9]], pitch: 3.4, ww: 1.5, hood: true, courses: [G], faces: ['front', 'left', 'right'], margin: 2.4, parapet: 1 }));
  for (const s of [-1, 1]) g.add(box(1.5, h + 2.6, 1.5, CREAM, s * (w / 2 - 0.6), 0, (D + out) / 2 - 0.6), box(1.9, 0.3, 1.9, WHITE, s * (w / 2 - 0.6), h + 2.6, (D + out) / 2 - 0.6), at(urn(1.3, WHITE), s * (w / 2 - 0.6), h + 2.9, (D + out) / 2 - 0.6));
  g.add(at(shapedGable(w - 3.4, gable, 0.7, CREAM, WHITE), 0, h + 0.32, (D + out) / 2 - 0.5));
  return g;
}

export function buildBiharVidhanSabha() {
  const g = new THREE.Group(), f = new THREE.Group(), { W, D, G, T, CW, EW, CP, EP } = BV;
  g.add(f);
  const lw = (W - CW - 2 * EW) / 2, lx = CW / 2 + lw / 2;

  /* The two links between the pavilions: arches below, windows under hoods above, a balustrade. */
  for (const s of [-1, 1]) {
    const l = storeyBlock(lw + 0.4, D, T, CREAM, { trim: WHITE, rows: [[1.3, 3.1, { shape: 'round' }], [G + 1.3, 2.9]], pitch: 3.3, ww: 1.5, hood: true, courses: [G], faces: ['front', 'back'], parapet: 0 });
    l.add(at(balustrade(lw, 1, WHITE), 0, T + 0.32, D / 2 - 0.3), at(balustrade(lw, 1, WHITE), 0, T + 0.32, -D / 2 + 0.3), box(lw, 0.12, D - 0.6, ROOF, 0, T + 0.32, 0));
    f.add(part('wing', at(mergeByMaterial(l), s * lx, 0, 0)));
    f.add(part('pavilion', at(mergeByMaterial(pavilion(EW, EP, 3.4)), s * (W / 2 - EW / 2), 0, EP / 2)));
  }

  /* The middle pavilion, with the porch of columns and the balcony over it. */
  const c = pavilion(CW, CP, 4.6);
  c.add(at(porch(11, 5, 5.2, { m: CREAM, trim: WHITE, cols: 4, top: 'balustrade', door: classicalDoor(2.6, 4.2, { m: CREAM, trim: WHITE }), stepsDown: 0.6 }), 0, 0.5, D / 2 + CP / 2 + 0.02));
  c.add(box(11.6, 0.5, 5.6, WHITE, 0, 0, D / 2 + CP / 2 + 2.6));
  f.add(part('facade', at(mergeByMaterial(c), 0, 0, CP / 2)));

  /* The chamber: a half-round hall behind the middle, two storeys of windows under a low dome. */
  const h = new THREE.Group(), R = 15, hz = -D / 2 - 1;
  h.add(cyl(R, R, T + 0.6, CREAM, 0, 0, hz, 48), cyl(R + 0.4, R + 0.4, 0.32, WHITE, 0, T + 0.6, hz, 48), cyl(R - 0.3, R - 0.3, 1, CREAM, 0, T + 0.92, hz, 48), cyl(R + 0.14, R + 0.14, 0.9, WHITE, 0, 0, hz, 48));
  h.add(at(domeShell(R - 2.5, ROOF, { profile: 'shallow' }), 0, T + 1.9, hz));
  const spots = [];
  for (let k = 0; k < 13; k++) { const a = Math.PI / 2 + ((k + 0.5) / 13) * Math.PI; for (const y of [1.3, G + 1.3]) spots.push([Math.sin(a) * R, y, hz + Math.cos(a) * R, a]); }
  f.add(part('hall', mergeByMaterial(h), framedWindows(spots, 1.4, 2.9, WHITE, { shape: 'round' })));

  addDetails(f, g);
  // The home view: the north front across its round lawn, the centenary pillar to one side.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.28, 0.12, 1.2], zoom: 0.7 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'facade', kind: 'facade', name: 'Middle pavilion', note: 'The middle bay stands forward under a shaped gable between corner piers, a porch of columns before it.', view: { pad: 1.15 } },
  { key: 'pavilion', kind: 'pavilion', name: 'End pavilions', note: 'The two ends of the 70 m front stand forward like the middle, each under a shaped gable.', view: { pad: 1.15 } },
  { key: 'wing', kind: 'wing', name: 'Ranges', note: 'Two storeys, cream-washed: round-arched openings below and square-headed windows above.', view: { pad: 1.15 } },
  { key: 'hall', kind: 'hall', name: 'Chamber', note: 'A semicircle at the back of the building.', view: { az: 180, el: 28, pad: 1.2 } },
  { key: 'centenary-pillar', kind: 'pillar', name: 'Centenary pillar', note: 'The Shatabdi Smriti Stambh, set up for the building’s hundredth year: a tapering shaft carrying a bronze Bodhi tree, the emblem of the state.' },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the drive', pos: [-9, 2.2, 60], target: [0, 8, 10], fov: 52 },
  { id: 'porch', name: 'Porch and gable', box: [-10, 0, 8, 10, 19, 20], az: 20, el: 8 },
  { id: 'chamber', name: 'The chamber', box: [-17, 0, -28, 17, 18, -8], az: 180, el: 28 },
  { id: 'pillar', name: 'Centenary pillar', box: [14, 0, 30, 26, 14, 42], az: 20, el: 8 },
];
