import * as THREE from 'three';
import { part, tagged } from '../anatomy.js';
import { M, mat, photo, box, cyl, at, hemi, ellipseWall } from '../helpers.js';
import { mergeByMaterial } from '../parts/components.js';
import { steps } from '../parts/doorways.js';
import { framedWindows, rendered } from '../parts/civic.js';
import { addDetails } from '../details/vidhan-bhavan-bhopal.js';

// Vidhan Bhavan, Arera Hills, Bhopal (commissioned 1980, built 1983–96), by Charles Correa; Aga
// Khan Award for Architecture, 1998. After the architect's published plans and model, the
// Assembly's own description and photographs: the plan is a circle 140 m across, a ring of
// offices broken on the two axes by the entrances, holding a mandala of nine squares. The middle
// square is a court; the four corner squares hold the Vidhan Sabha (a round hall 31 m across
// under a hemispherical dome, 25 m from floor to crown, with a small railed crown like the
// harmika of the Great Stupa at Sanchi), the Vidhan Parishad under a lower pointed roof, the
// combined hall and the library; the four squares between them are courts and halls on the axes,
// the public one a kund, a court of steps, entered through a tall gateway in the ring. The walls
// are plastered and painted over a base of red sandstone; the domes are white.
// The public entrance faces +z. Shared with the detail file through BH.
export const BH = { R: 70, T: 12, H: 11, C: 16, Q: 34, DR: 15.5 };
export const RED = photo(mat('#b6694e', 0.85), 'sandstone'), WALL = rendered('#e6d9c3'), WHITE = rendered('#f5f2ea', 0.7), ROOF = mat('#b9ab98', 0.95), BLUE = mat('#3f6e9a', 0.7);

// A shallow dome r in radius, rising 0.42 r, standing on y = 10.
function lowDome(r) { const o = at(hemi(r, WHITE, 48), 0, 10, 0); o.scale.set(1, 0.42, 1); return o; }

export function buildVidhanBhavanBhopal() {
  const g = new THREE.Group(), f = new THREE.Group(), { R, T, H, C, Q, DR } = BH;
  g.add(f);

  /* The ring of offices: four arcs between the entrances, a red sandstone base, plastered walls
     with two rows of windows, a flat roof behind a parapet. */
  const ring = new THREE.Group(), gap = 0.2, spots = [];
  for (let q = 0; q < 4; q++) {
    const a0 = q * Math.PI / 2 + gap, a1 = (q + 1) * Math.PI / 2 - gap;
    ring.add(ellipseWall(R - T / 2, R - T / 2, a0, a1, T, 0, 3.2, RED), ellipseWall(R - T / 2, R - T / 2, a0, a1, T - 0.5, 3.2, H, WALL));
    ring.add(ellipseWall(R - 0.5, R - 0.5, a0, a1, 0.7, H, H + 1, WALL), ellipseWall(R - T + 0.5, R - T + 0.5, a0, a1, 0.7, H, H + 1, WALL), ellipseWall(R - T / 2, R - T / 2, a0, a1, T - 1.6, H, H + 0.15, ROOF));
    for (let k = 0; k < 22; k++) { const a = a0 + ((k + 0.5) / 22) * (a1 - a0); for (const y of [4.4, 7.9]) spots.push([Math.cos(a) * (R - 0.25), y, Math.sin(a) * (R - 0.25), Math.PI / 2 - a]); }
  }
  f.add(part('enclosure', mergeByMaterial(ring), framedWindows(spots, 1.3, 2, WHITE)));

  /* The ranges along the two axes that divide the circle into nine squares, and the open court
     at the middle with its pool. */
  const x = new THREE.Group(), L = R - T - 1;
  for (const s of [-1, 1]) {
    x.add(box(2 * L - 2 * C - 0.2, 8, 7, WALL, 0, 0, s * (C + 3.5)), box(7, 8, 2 * L - 2 * C - 0.2, WALL, s * (C + 3.5), 0, 0));
    x.add(box(2 * L - 2 * C - 1, 0.15, 6, ROOF, 0, 8, s * (C + 3.5)), box(6, 0.15, 2 * L - 2 * C - 1, ROOF, s * (C + 3.5), 8.02, 0));
  }
  f.add(part('wing', mergeByMaterial(x)), part('courtyard', box(2 * C, 0.3, 2 * C, M.path), box(12, 0.5, 12, RED, 0, 0.3, 0), box(11, 0.56, 11, M.water, 0, 0.3, 0)));

  /* The Vidhan Sabha: a round hall under the white hemispherical dome and its railed crown. */
  const vs = new THREE.Group();
  vs.add(cyl(DR + 1.4, DR + 1.4, 9, WALL, 0, 0, 0, 56), cyl(DR + 1.9, DR + 1.9, 0.5, RED, 0, 9, 0, 56), cyl(DR + 1.5, DR + 1.6, 3.2, RED, 0, 0, 0, 56));
  vs.add(at(hemi(DR, WHITE, 56), 0, 9.5, 0), box(4.4, 1.5, 4.4, WHITE, 0, 9.5 + DR - 0.3, 0), box(5, 0.3, 5, WHITE, 0, 9.5 + DR + 1.2, 0), cyl(0.18, 0.18, 3, WHITE, 0, 9.5 + DR + 1.5, 0, 8), cyl(1.3, 1.3, 0.14, WHITE, 0, 9.5 + DR + 3.2, 0, 16), cyl(0.9, 0.9, 0.14, WHITE, 0, 9.5 + DR + 3.9, 0, 16));
  f.add(tagged('vidhan-sabha', at(mergeByMaterial(vs), -Q, 0, Q - 2)));

  /* The Vidhan Parishad: a smaller round hall under a low pointed roof, banded in colour. */
  const vp = new THREE.Group();
  vp.add(cyl(11.5, 11.5, 8.5, WALL, 0, 0, 0, 48), cyl(11.6, 11.7, 3.2, RED, 0, 0, 0, 48), cyl(12, 12, 0.5, BLUE, 0, 8.5, 0, 48), cyl(3, 11.2, 5, WHITE, 0, 9, 0, 48), cyl(0.6, 3, 3.2, WHITE, 0, 14, 0, 24));
  f.add(part('chamber', at(mergeByMaterial(vp), Q, 0, Q - 2)));

  /* The combined hall, a drum under a shallow white dome; and the library, a stepped block. */
  const ch = new THREE.Group();
  ch.add(cyl(13, 13, 9.5, WALL, 0, 0, 0, 48), cyl(13.1, 13.2, 3.2, RED, 0, 0, 0, 48), cyl(13.5, 13.5, 0.5, RED, 0, 9.5, 0, 48), lowDome(12));
  f.add(tagged('combined-hall', at(mergeByMaterial(ch), -Q, 0, -Q + 2)));
  const lib = new THREE.Group();
  lib.add(box(26, 3.2, 26, RED), box(25.4, 5, 25.4, WALL, 0, 3.2, 0), box(18, 4, 18, WALL, 0, 8.2, 0), box(10, 3.4, 10, WHITE, 0, 12.2, 0), box(26, 0.15, 26, ROOF, 0, 8.2, 0), box(18.6, 0.3, 18.6, RED, 0, 12.2, 0), box(10.6, 0.3, 10.6, RED, 0, 15.6, 0));
  f.add(part('library', at(mergeByMaterial(lib), Q, 0, -Q + 2)));

  /* The kund and the public gateway: a court of steps inside the ring on the axis, entered
     between two tall slabs of red sandstone with a beam across them. */
  const k = new THREE.Group(), kund = new THREE.Group(), kz = C + 7 + (L - C - 7) / 2;
  for (let i = 0; i < 5; i++) kund.add(box(26 - i * 4.4, 0.5, L - C - 9 - i * 4, i % 2 ? WALL : RED, 0, i * 0.5, kz));
  kund.add(box(4, 0.5, 4, M.water, 0, 2.5, kz));
  f.add(part('kund', mergeByMaterial(kund)));
  for (const s of [-1, 1]) k.add(box(3.4, 17, 7, RED, s * 6.2, 0, R - 5));
  k.add(box(15.8, 2.6, 7, RED, 0, 14.4, R - 5), box(9, 0.6, 0.3, WHITE, 0, 15.4, R - 1.46), at(steps(9, 1.2, 6, WALL, 0.45), 0, 0, R - 1.4));
  f.add(part('gateway', mergeByMaterial(k)));
  // Lower gate blocks on the other three axes.
  for (const a of [0, Math.PI, -Math.PI / 2]) { const o = box(11, 9, 5, RED, Math.cos(a) * (R - 5), 0, Math.sin(a) * (R - 5)); o.rotation.y = Math.PI / 2 - a; f.add(o); }

  addDetails(f, g);
  // The home view: from above the public gateway, the ring and the domes inside it.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.5, 0.62, 1.2], zoom: 0.7 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'vidhan-sabha', kind: 'dome', name: 'Vidhan Sabha', note: 'The lower house: a round hall 31 m across under a hemispherical dome, with a small railed crown like the harmika of the Great Stupa at Sanchi.' },
  { key: 'chamber', kind: 'hall', name: 'Vidhan Parishad', note: 'A smaller round hall under a low pointed roof, banded in colour.', view: { pad: 1.15 } },
  { key: 'kund', kind: 'courtyard', name: 'The kund', note: 'The public court: a court of steps down to water, of the kind dedicated to Surya, on the axis inside the gateway.', view: { pad: 1.15 } },
  { key: 'gateway', kind: 'gateway', name: 'Public gateway', note: 'Two tall slabs of red sandstone with a beam across them, in a break of the ring.' },
  { key: 'courtyard', kind: 'courtyard', name: 'Central court', note: 'The middle square of the nine, open to the sky, with a pool.', view: { pad: 1.15 } },
  { key: 'combined-hall', kind: 'hall', name: 'Combined hall', note: 'A drum under a shallow white dome, in the third corner square.', view: { pad: 1.15 } },
  { key: 'library', kind: 'hall', name: 'Library', note: 'A stepped block in the fourth corner square.', view: { pad: 1.15 } },
  { key: 'enclosure', kind: 'wing', name: 'Ring of offices', note: 'A circle 140 m across, broken on the two axes by the entrances.', view: { pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'At the gateway', pos: [14, 3, 112], target: [0, 9, 60], fov: 52 },
  { id: 'dome', name: 'Vidhan Sabha dome', box: [-52, 0, 14, -16, 30, 50], az: -30, el: 24 },
  { id: 'kund', name: 'The kund', box: [-16, 0, 22, 16, 18, 70], az: 180, el: 38 },
  { id: 'mandala', name: 'Nine squares', box: [-72, 0, -72, 72, 30, 72], az: 0, el: 78 },
];
