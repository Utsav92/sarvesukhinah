import * as THREE from 'three';
import { part } from '../anatomy.js';
import { mat, photo, surface, box, cyl, at, lathe, ribbed, inst, unitBox } from '../helpers.js';
import { mergeByMaterial } from '../parts/components.js';
import { steps } from '../parts/doorways.js';
import { framedWindows, faceSpots } from '../parts/civic.js';
import { addDetails } from '../details/vidhan-bhavan-mumbai.js';
import { detail } from '../detail.js';

// Vidhan Bhavan, Nariman Point, Mumbai (begun 27 May 1974, opened 19 April 1981), the seat of
// the Maharashtra legislature. After photographs from Madame Cama Road and the published height
// (71.3 m, 21 floors): two parts on a low podium. In front stands the round chamber block, a
// drum of pleated concrete fins that spread like a skirt at the foot, under a roof that steps up
// in two fluted tiers to a small crown; behind it rises the office tower, a thin slab whose
// broad faces are a honeycomb of deep concrete window boxes, flaring a little at the top, with
// plain end walls. All is off-white concrete. Plan sizes are estimated from the photographs.
// The front faces +z. Shared with the detail file through MB.
export const MB = { PW: 86, PD: 92, PH: 6.4, TW: 50, TD: 17, TH: 71.3, TZ: -24, R: 21, CZ: 16, CH: 15 };
export const CONC = photo(mat('#d8d5cb', 0.9), 'concrete'), LIGHT = mat('#e9e7df', 0.85), GLASS = surface(mat('#27333c', 0.15, 0.6), 'none'), ROOF = mat('#a5a299', 0.95);

export function buildVidhanBhavanMumbai() {
  const g = new THREE.Group(), f = new THREE.Group(), { PW, PD, PH, TW, TD, TH, TZ, R, CZ, CH } = MB;
  g.add(f);

  /* The podium: two low floors under both parts, with a band of windows and the steps up to it. */
  const p = new THREE.Group();
  p.add(box(PW, PH, PD, CONC, 0, 0, -6), box(PW + 1.2, 0.5, PD + 1.2, LIGHT, 0, PH, -6));
  p.add(framedWindows(faceSpots(PW, PD, [1.2, 3.8], { z: -6, pitch: 3.4, skip: [[-9, 9]], faces: ['front', 'left', 'right', 'back'] }), 1.8, 1.7, LIGHT, { sill: false }));
  f.add(part('plinth', p), part('steps', at(steps(16, PH, 16, LIGHT, 0.44), 0, 0, PD / 2 - 6)));

  /* The tower: the slab, its glass set back behind the grid of fins and floor slabs on the two
     broad faces, the flared head, the plain ends with their slit of windows. */
  const t = new THREE.Group(), fl = 21, fh = (TH - PH - 4) / fl, cols = 15, grid = [];
  t.add(box(TW - 2, TH - PH, TD - 2.4, GLASS, 0, 0, 0));
  for (const s of [-1, 1]) {
    t.add(box(1.4, TH - PH, TD, CONC, s * (TW / 2 - 0.7), 0, 0), box(0.8, TH - PH - 10, 0.1, GLASS, s * (TW / 2 + 0.03), 5, 0).rotateY(Math.PI / 2));
    for (let k = 0; k <= cols; k++) grid.push([-TW / 2 + 0.7 + (k * (TW - 1.4)) / cols, 0, s * (TD / 2 - 0.6), 0.34, TH - PH, 1.2]);
    for (let k = 0; k <= fl; k++) grid.push([0, k * fh, s * (TD / 2 - 0.6), TW - 1.4, 0.3, 1.2]);
    // The head flares out over the top three floors.
    for (let k = 0; k < 3; k++) t.add(box(TW + 0.6 + k * 0.9, fh, 1 + k * 0.5, CONC, 0, TH - PH - 4 + (k - 2) * fh + fh * 0.0, s * (TD / 2 + k * 0.25)));
  }
  t.add(part('honeycomb', inst(unitBox(), detail.low ? grid.filter((q, i) => i % 2 === 0 || q[3] > 1) : grid, CONC)), box(TW + 2.4, 4, TD + 2.2, CONC, 0, TH - PH - 4, 0), box(TW - 6, 0.3, TD - 4, ROOF, 0, TH - PH, 0));
  f.add(part('tower', at(t, 0, PH, TZ)));

  /* The chamber block: the pleated drum, its eave, and the roof stepping up in two fluted tiers. */
  const n = detail.low ? 36 : 48, d = new THREE.Group();
  d.add(ribbed(lathe([[R + 3.4, 0], [R + 1.2, 1.6], [R + 0.2, 4.4], [R, CH - 2.2], [R + 1.6, CH - 0.6], [R + 1.6, CH]], CONC, n * 4), n * 2, 0.045));
  d.add(cyl(R + 2, R + 2, 0.5, LIGHT, 0, CH, 0, 64));
  d.add(ribbed(lathe([[R + 0.4, 0], [R - 5.4, 2.6], [R - 5.8, 4.2]], CONC, n * 4), n * 2, 0.03).translateY(CH + 0.5));
  d.add(cyl(R - 5.2, R - 5.2, 0.4, LIGHT, 0, CH + 4.7, 0, 48));
  d.add(ribbed(lathe([[R - 5.8, 0], [R - 12.6, 2.4], [R - 13.4, 3.2], [R - 17.6, 4.4], [0, 4.8]], CONC, n * 4), n, 0.04).translateY(CH + 5.1));
  f.add(part('chamber', at(mergeByMaterial(d), 0, PH, CZ)));

  addDetails(f, g);
  // The home view: the pleated chamber before the honeycomb tower, from the corner of the road.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.5, 0.16, 1.2], zoom: 0.72 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'chamber', kind: 'hall', name: 'Chamber block', note: 'A drum of pleated concrete fins that spread like a skirt at the foot, under a roof that steps up in two fluted tiers to a small crown.', view: { pad: 1.15 } },
  { key: 'tower', kind: 'tower', name: 'Office tower', note: '21 floors and 71.3 m high: a thin slab whose broad faces are a honeycomb of deep concrete window boxes, with plain end walls.' },
  { key: 'honeycomb', kind: 'brisesoleil', name: 'Honeycomb fronts', note: 'A grid of deep concrete fins and floor slabs on each broad face of the tower, the glass set back behind it in shade.', view: { pad: 1.15 } },
  { key: 'plinth', kind: 'plinth', name: 'Podium', note: 'The low podium that both parts stand on.', view: { pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the gate', pos: [20, 2.4, 90], target: [0, 30, 0], fov: 60 },
  { id: 'chamber', name: 'Chamber block', box: [-24, 6, -6, 24, 32, 40], az: 25, el: 14 },
  { id: 'honeycomb', name: 'Honeycomb front', box: [-26, 30, -34, 26, 72, -14], az: 18, el: 4 },
  { id: 'above', name: 'From above', box: [-46, 0, -54, 46, 72, 42], az: 30, el: 52 },
];
