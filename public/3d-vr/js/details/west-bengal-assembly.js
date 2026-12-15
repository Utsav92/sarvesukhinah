import * as THREE from 'three';
import { M, mat, box, cyl, at, mown } from '../helpers.js';
import { mergeByMaterial } from '../parts/components.js';
import { balustrade } from '../parts/colonial.js';
import { urn } from '../parts/sculpture.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, benches, along, around } from '../parts/realism.js';
import { estate, flagMast } from '../parts/civic.js';
import { WB, WHITE, TRIM } from '../monuments/west-bengal-assembly.js';

// The West Bengal Assembly House, finer detail: balustrades on the roofs of the ranges, urns on
// the pylons of the portico, and the flag over the attic. Dimensions follow
// js/monuments/west-bengal-assembly.js (WB).
function architecture(f) {
  const d = new THREE.Group(), { W, T, WD, CW, CH, CP, EW } = WB, lw = (W - CW) / 2 - EW, lx = CW / 2 + lw / 2;
  if (!detail.low) for (const s of [-1, 1]) d.add(at(balustrade(lw - 1, 0.9, TRIM), s * lx, T + 1.36, WD / 2 - 0.3));
  for (const s of [-1, 1]) d.add(at(urn(1.6, TRIM), s * 17.2, CH + 1.95, CP + 6));
  f.add(mergeByMaterial(d), at(flagMast(9, TRIM), 0, CH + 1.6, CP + 3.5));
}

// The setting: the formal garden before the south front (a long lawn cut by paths, clipped
// hedges and flower beds, a round basin on the axis), the drive in from the gates, the railing,
// and the old rain trees and palms of the Maidan's edge.
export function addDetails(f, g) {
  architecture(f);
  const { W, CP } = WB, KERB = mat('#d8d2c4', 0.85), z0 = CP + 20;
  estate(g, { w: 250, back: -85, road: 128, gates: [-70, 70], court: [W - 30, 9, z0], pier: WHITE, cap: TRIM, kinds: ['banyan', 'mango', 'banyan'], seed: 44, clear: [[-W / 2 - 6, W / 2 + 6, -62, CP + 16], [-52, 52, z0, 118]] });
  g.add(box(6, 0.2, 80, M.path, 0, 0, z0 + 44), box(96, 0.2, 5, M.path, 0, 0, z0 + 40));
  g.add(cyl(7.5, 7.5, 0.5, KERB, 0, 0, z0 + 40, 36), cyl(6.9, 6.9, 0.56, M.water, 0, 0, z0 + 40, 36));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const cx = sx * 27, cz = z0 + 40 + sz * 19;
    g.add(mown(box(40, 0.24, 28, M.grass, cx, 0, cz)));
    g.add(shrubs([...along(detail.low ? 5 : 11, [cx - 19, cz - 13.5], [cx + 19, cz - 13.5]), ...along(detail.low ? 5 : 11, [cx - 19, cz + 13.5], [cx + 19, cz + 13.5])].map(([x, z]) => [x, z, 0.9]), { seed: 3 + sx + 2 * sz }));
    g.add(shrubs(around(detail.low ? 6 : 12, 5, cx, cz).map(([x, z]) => [x, z, 0.9]), { flowers: sz > 0 ? '#d8442f' : '#e3b23c', seed: 9 + sx }));
  }
  g.add(trees([-1, 1].flatMap((s) => along(6, [s * 52, z0 + 8], [s * 52, 116])), { kind: 'palm', seed: 5 }));
  g.add(benches([[-10, z0 + 40, 1.57], [10, z0 + 40, -1.57]]));
  g.add(lampPosts([-1, 1].flatMap((s) => along(5, [s * 4.5, z0 + 8], [s * 4.5, 112])).filter(([, z]) => Math.abs(z - z0 - 40) > 10), { h: 4.4 }));
}
