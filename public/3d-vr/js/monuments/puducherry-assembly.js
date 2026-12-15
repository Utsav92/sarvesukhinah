import * as THREE from 'three';
import { part } from '../anatomy.js';
import { mat, surface, box, at } from '../helpers.js';
import { mergeByMaterial } from '../parts/components.js';
import { arcadeSkin, cellRow } from '../parts/mughal.js';
import { column, classicalDoor, balustrade } from '../parts/colonial.js';
import { steps } from '../parts/doorways.js';
import { storeyBlock, framedWindows, faceSpots, hippedRoof, rendered } from '../parts/civic.js';
import { addDetails } from '../details/puducherry-assembly.js';

// The Puducherry Legislative Assembly, Rue Victor Simonel, in the French quarter beside Bharathi
// Park: a building of the colonial town that was a medical college before the Assembly moved in
// in 1969, and is on the list of heritage buildings (Grade II B). After photographs of the
// garden front: all white, a single tall storey on a high basement. In the middle a portico of
// four columns under a plain entablature stands at the head of a broad flight of steps, the
// Assembly's name on a board above it; either side run wings of round-arched openings under a
// balustraded parapet, and the flag flies over the middle. The chamber is a larger hall behind.
// No measured drawings were found: the front is taken as 54 m.
// The front faces +z. Shared with the detail file through PY.
export const PY = { P: 2.2, W: 54, D: 22, H: 7.2, CW: 17, CP: 5, CH: 9.6 };
export const WHITE = rendered('#f6f5f1'), TRIM = mat('#fdfdfa', 0.8), GREY = mat('#c9ccce', 0.8), BLUE = surface(mat('#6d8fa8', 0.5, 0.3), 'none');

export function buildPuducherryAssembly() {
  const g = new THREE.Group(), f = new THREE.Group(), { P, W, D, H, CW, CP, CH } = PY;
  g.add(f);
  const lw = (W - CW) / 2, fz = D / 2;

  /* The basement, and the two wings: three round arches each onto a verandah, a balustrade above. */
  f.add(part('plinth', box(W + 1.2, P, D + 1.2, WHITE), box(W + 1.5, 0.3, D + 1.5, GREY, 0, P - 0.3, 0)));
  for (const s of [-1, 1]) {
    const w = new THREE.Group(), n = 3, p = lw / n;
    w.add(box(lw, H, D - 2.4, WHITE, 0, 0, -1.2), at(arcadeSkin(lw, H, cellRow(n, p, 0.2, p - 1.9, 5.4).map((q) => [...q, 'shutters']), 2.4, WHITE, { trim: GREY, pointed: false }), 0, 0, fz - 2.4));
    w.add(box(lw + 0.4, 0.35, D + 0.6, TRIM, 0, H, 0), at(balustrade(lw - 0.4, 0.9, TRIM), 0, H + 0.35, fz - 0.3), box(lw - 0.6, 0.12, D - 0.8, GREY, 0, H + 0.35, 0));
    w.add(framedWindows(faceSpots(lw, D, [1.2], { pitch: 3.6, faces: ['back', s > 0 ? 'right' : 'left'] }), 1.4, 3.4, GREY, { shape: 'round' }));
    f.add(part('wing', at(mergeByMaterial(w), s * (CW / 2 + lw / 2), P, 0)));
  }

  /* The middle: a higher block, the portico of four columns before it, the name board, the steps. */
  const c = new THREE.Group(), pz = fz + CP;
  c.add(at(storeyBlock(CW, D, CH, WHITE, { trim: TRIM, rows: [[1.2, 3.4, { shape: 'round' }]], pitch: 3.6, ww: 1.4, faces: ['back'], plinth: 0, parapet: 0.9, roof: GREY }), 0, 0, 0));
  c.add(box(CW, 0.3, CP, GREY, 0, -0.02, fz + CP / 2));
  for (const x of [-6.4, -2.2, 2.2, 6.4]) c.add(at(column(0.52, H, TRIM), x, 0.28, pz - 0.9));
  c.add(box(CW - 2, 1.2, 1.8, TRIM, 0, H + 0.28, pz - 0.9), box(CW - 1.4, 0.3, CP + 0.5, TRIM, 0, H + 1.48, fz + CP / 2 + 0.2), box(CW - 2, 0.4, CP - 0.9, WHITE, 0, H + 0.9, fz + CP / 2 - 0.5));
  for (const x of [-4.4, 0, 4.4]) c.add(at(classicalDoor(1.9, 4.2, { m: WHITE, trim: GREY, top: null }), x, 0.28, fz + 0.02));
  // The name board over the portico: red letters on white in a green frame, as it is painted.
  c.add(box(9, 1.5, 0.3, mat('#2f7a4d', 0.7), 0, H + 1.8, pz - 0.9), box(8.4, 1, 0.06, TRIM, 0, H + 2.05, pz - 0.72), box(7.4, 0.36, 0.04, mat('#c0392b', 0.7), 0, H + 2.36, pz - 0.68));
  c.add(part('steps', at(steps(13, P, 12, GREY, 0.42), 0, -P, pz)));
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) c.add(box(1.4, P - k * 0.7 + 0.4, 1.7, WHITE, s * 7.4, -P, pz + 0.85 + k * 1.7));
  f.add(part('portico', at(mergeByMaterial(c), 0, P, 0)));

  /* The chamber behind: a wider hall under a low metal roof. */
  const h = storeyBlock(34, 24, H + 3.4, WHITE, { trim: TRIM, rows: [[1.4, 3.2, { shape: 'round' }], [6, 1.8]], pitch: 3.6, ww: 1.4, faces: ['back', 'left', 'right'], plinth: 0, parapet: 0, cornice: 0.3 });
  h.add(at(hippedRoof(36, 26, 3.2, BLUE), 0, H + 3.72, 0));
  f.add(part('chamber', at(mergeByMaterial(h), 0, P, -D / 2 - 12 + 0.4)));

  addDetails(f, g);
  // The home view: the white portico and its steps from the garden gate.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.36, 0.16, 1.2], zoom: 0.74 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'portico', kind: 'portico', name: 'Portico', note: 'Four columns under a plain entablature at the head of a broad flight of steps, with the name of the Assembly on a board above.', view: { pad: 1.15 } },
  { key: 'wing', kind: 'wing', name: 'Arched wings', note: 'Round-arched openings under a balustraded parapet, either side of the portico.', view: { pad: 1.15 } },
  { key: 'chamber', kind: 'hall', name: 'Chamber', note: 'A larger hall behind the front.', view: { az: 180, el: 28, pad: 1.2 } },
  { key: 'plinth', kind: 'plinth', name: 'Basement', note: 'The single tall storey stands on a high basement.', view: { pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the gate', pos: [4, 1.8, 34], target: [0, 6, 10], fov: 56 },
  { id: 'portico', name: 'Portico', pos: [7, 4, 36], target: [0, 6.5, 14], fov: 42 },
  { id: 'wing', name: 'Arched wing', pos: [24, 4, 32], target: [18, 6.5, 11], fov: 40 },
  { id: 'above', name: 'From above', box: [-30, 0, -38, 30, 16, 24], az: 25, el: 48 },
];
