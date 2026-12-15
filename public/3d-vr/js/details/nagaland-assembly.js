import { M, mat, box, at, mown } from '../helpers.js';
import { railing } from '../parts/components.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, scatter, along } from '../parts/realism.js';
import { mountainRing } from '../parts/terrain.js';
import { flagMast } from '../parts/civic.js';
import { CREAM, TRIM } from '../monuments/nagaland-assembly.js';

// The Nagaland Legislative Assembly, setting: the paved forecourt between the two angled
// ranges, the flag before the gable, a railing and gate piers on the road, beds along the drive,
// pines and alders on the slopes, and the ridges of the Naga Hills round Kohima.
export function addDetails(f, g) {
  const IRON = mat('#2b2e2c', 0.6, 0.5), rz = 78;
  g.add(mown(box(300, 0.15, 280, M.grass, 0, 0, -10)), box(60, 0.2, 30, M.path, 0, 0, 28), box(9, 0.2, rz - 40, M.path, 0, 0, (rz + 42) / 2), box(300, 0.2, 9, M.asphalt, 0, 0, rz + 7));
  for (const [x0, x1] of [[-120, -6], [6, 120]]) g.add(at(railing(x1 - x0, 1.6, 0.1, IRON, 2.8), (x0 + x1) / 2, 0.5, rz), box(x1 - x0, 0.5, 0.5, CREAM, (x0 + x1) / 2, 0, rz));
  for (const s of [-1, 1]) g.add(box(1.5, 3.8, 1.5, CREAM, s * 6, 0, rz), box(1.9, 0.3, 1.9, TRIM, s * 6, 3.8, rz));
  g.add(at(flagMast(16, TRIM), -12, 0.2, 34));
  g.add(shrubs([-1, 1].flatMap((s) => along(detail.low ? 5 : 10, [s * 7, 46], [s * 7, rz - 5])).map(([x, z]) => [x, z, 0.9]), { flowers: '#e0962f', seed: 3 }));
  g.add(trees(scatter(detail.low ? 44 : 80, [-145, 145, -140, rz - 5], { seed: 7, gap: 10, avoid: [[-76, 76, -62, rz], [-20, 145, 30, 140]] }), { kind: 'fir', seed: 7 }));
  g.add(trees(scatter(detail.low ? 10 : 18, [-145, 145, rz + 14, rz + 80], { seed: 11, gap: 12, avoid: [[-30, 145, rz, rz + 90]] }), { kind: 'deodar', seed: 11 }));
  g.add(lampPosts([-1, 1].flatMap((s) => along(3, [s * 5.6, 46], [s * 5.6, rz - 6])), { h: 4.4 }));
  g.add(mountainRing({ inner: 620, outer: 1350, h: 460, vary: 150, size: 3900, cover: '#40663a', rock: ['#5f6a54', '#6c765f'], steep: 0.62, canopy: 0.7 }));
}
