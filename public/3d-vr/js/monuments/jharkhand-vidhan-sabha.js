import * as THREE from 'three';
import { part, tagged } from '../anatomy.js';
import { mat, photo, box, cyl, at, ellipseWall, inst, unitCyl } from '../helpers.js';
import { mergeByMaterial, columnTrim } from '../parts/components.js';
import { steps } from '../parts/doorways.js';
import { framedWindows, domeOnDrum, rendered } from '../parts/civic.js';
import { addDetails } from '../details/jharkhand-vidhan-sabha.js';

// The Jharkhand Vidhan Sabha, Kute, Ranchi (foundation stone 12 June 2015, opened 12 September
// 2019). After the published figures (three storeys, 57,220 m² of floor on 39 acres, a dome 37 m
// high) and photographs from the air and from the approach: a round white hall stands in the
// middle under the dome, ringed by a colonnade and entered up a broad flight of steps; from it
// four curved wings sweep out in pairs, to the front and to the back, faced in earth-red with
// white bands and long rows of windows, each ending in a round white pavilion under a small
// dome. Plan sizes are estimated from the photographs.
// The front faces +z. Shared with the detail file through JH.
export const JH = { R: 25, T: 15, F: 4.6, DR: 15, AR: 64, AT: 14, AH: 13.6, A0: 0.2, A1: 1.05, PR: 9 };
export const RED = photo(mat('#b2553c', 0.88), 'sandstone'), WHITE = rendered('#f4f2ec'), TRIM = mat('#fbfaf5', 0.8), SHELL = mat('#f3f1ea', 0.6), ROOF = mat('#b0aa9e', 0.95);

export function buildJharkhandVidhanSabha() {
  const g = new THREE.Group(), f = new THREE.Group(), { R, T, F, DR, AR, AT, AH, A0, A1, PR } = JH;
  g.add(f);

  /* The round hall: three storeys of windows inside a ring of columns, a white band at each floor. */
  const h = new THREE.Group(), spots = [], cols = [];
  h.add(cyl(R, R, T, WHITE, 0, 0, 0, 72), cyl(R + 4.6, R + 4.6, 0.7, TRIM, 0, 0, 0, 72), cyl(R + 4.9, R + 4.9, 1.1, TRIM, 0, T - 1.1, 0, 72), cyl(R + 3.6, R + 3.6, 0.9, WHITE, 0, T, 0, 72), cyl(R + 3, R + 3, 0.14, ROOF, 0, T + 0.9, 0, 72));
  for (const y of [F, 2 * F]) h.add(cyl(R + 0.25, R + 0.25, 0.4, RED, 0, y - 0.2, 0, 72));
  for (let k = 0; k < 40; k++) {
    const a = ((k + 0.5) / 40) * Math.PI * 2, ry = a;
    if (Math.abs(Math.sin(a)) < 0.12 && Math.cos(a) > 0) continue;
    for (const y of [1.6, F + 1.4, 2 * F + 1.4]) spots.push([Math.sin(a) * R, y, Math.cos(a) * R, ry]);
  }
  for (let k = 0; k < 36; k++) { const a = (k / 36) * Math.PI * 2; cols.push([Math.sin(a) * (R + 3.9), 0.7, Math.cos(a) * (R + 3.9), 1.1, T - 1.8, 1.1]); }
  h.add(inst(unitCyl(12), cols, TRIM), columnTrim(cols, TRIM));
  f.add(part('hall', mergeByMaterial(h), framedWindows(spots, 1.5, 2.3, TRIM)));
  f.add(part('steps', at(steps(22, 0.7, 5, TRIM, 0.5), 0, 0, R + 4.6), box(8, 5.4, 0.3, mat('#2f3a40', 0.3, 0.4), 0, 0.7, R + 0.1)));

  /* The dome: a drum with a ring of windows, the white shell, a finial; 37 m to the top. */
  f.add(at(tagged('great-dome', domeOnDrum(DR, WHITE, { trim: TRIM, shell: SHELL, drumH: 4.6, windows: 24, win: { w: 1.5, h: 2.6, y: 1 }, profile: 'round', ribs: 24, finialH: 1.6 })), 0, T + 0.9, 0));

  /* The four curved wings and the round pavilions at their ends. */
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const w = new THREE.Group(), ws = [], q = (a) => (sx > 0 ? a : Math.PI - a) * sz, a0 = q(A0), a1 = q(A1);
    w.add(ellipseWall(AR, AR, a0, a1, AT, 0, AH, RED), ellipseWall(AR, AR, a0, a1, AT + 0.5, AH, AH + 0.5, TRIM), ellipseWall(AR, AR, a0, a1, AT - 1.4, AH + 0.5, AH + 0.64, ROOF));
    for (const y of [F - 0.1, 2 * F - 0.1]) w.add(ellipseWall(AR, AR, a0, a1, AT + 0.24, y, y + 0.4, TRIM));
    w.add(ellipseWall(AR, AR, a0, a1, AT + 0.3, 0, 0.8, TRIM));
    for (let k = 0; k < 20; k++) {
      const a = a0 + ((k + 0.5) / 20) * (a1 - a0);
      for (const y of [1.6, F + 1.4, 2 * F + 1.4]) for (const s of [-1, 1]) ws.push([Math.cos(a) * (AR + s * AT / 2), y, Math.sin(a) * (AR + s * AT / 2), s > 0 ? Math.PI / 2 - a : -Math.PI / 2 - a]);
    }
    f.add(part('wing', mergeByMaterial(w), framedWindows(ws, 1.4, 2.2, TRIM)));
    // The pavilion at the far end, and the link from the near end to the hall.
    const p = new THREE.Group(), ps = [];
    p.add(cyl(PR, PR, AH + 2, WHITE, 0, 0, 0, 40), cyl(PR + 0.5, PR + 0.5, 0.4, TRIM, 0, AH + 2, 0, 40), at(domeOnDrum(PR - 3.4, WHITE, { trim: TRIM, shell: SHELL, drumH: 2, windows: 0, finialH: 1.2 }), 0, AH + 2.4, 0));
    for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; for (const y of [1.6, F + 1.4, 2 * F + 1.4]) ps.push([Math.sin(a) * PR, y, Math.cos(a) * PR, a]); }
    f.add(part('pavilion', at(mergeByMaterial(p), Math.cos(a1) * AR, 0, Math.sin(a1) * AR), at(framedWindows(ps, 1.3, 2.2, TRIM), Math.cos(a1) * AR, 0, Math.sin(a1) * AR)));
    const lx = Math.cos(a0) * (AR - AT / 2 - 12), lz = Math.sin(a0) * (AR - AT / 2 - 12), link = box(27, AH - 1, 10, WHITE, 0, 0, 0);
    link.position.set((lx + Math.cos(a0) * 24) / 2 + Math.cos(a0) * 6, (AH - 1) / 2, (lz + Math.sin(a0) * 24) / 2 + Math.sin(a0) * 6); link.rotation.y = -a0;
    f.add(link);
  }

  addDetails(f, g);
  // The home view: the domed hall between its red wings, from above the approach.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.42, 0.3, 1.2], zoom: 0.66 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'great-dome', kind: 'dome', name: 'Dome', note: '37 m high. Its ceiling is painted in the Sohrai manner of the state’s villages.' },
  { key: 'hall', kind: 'hall', name: 'Central hall', note: 'Round and white, ringed by a colonnade and entered up a broad flight of steps.', view: { pad: 1.15 } },
  { key: 'wing', kind: 'wing', name: 'Curved wings', note: 'Four, sweeping out in pairs to the front and to the back, faced in earth-red with white bands.', view: { pad: 1.15 } },
  { key: 'pavilion', kind: 'pavilion', name: 'End pavilions', note: 'A round white pavilion under a small dome ends each wing.', view: { pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the approach', pos: [16, 3, 104], target: [0, 16, 0], fov: 52 },
  { id: 'dome', name: 'Dome', box: [-17, 15, -17, 17, 38, 17], az: 20, el: 14 },
  { id: 'hall', name: 'Colonnade', box: [-31, 0, 0, 31, 17, 32], az: 0, el: 10 },
  { id: 'wings', name: 'The four wings', box: [-76, 0, -70, 76, 38, 70], az: 0, el: 62 },
];
