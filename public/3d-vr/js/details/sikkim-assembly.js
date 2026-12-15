import { M, mat, box, at, mown } from '../helpers.js';
import { railing } from '../parts/components.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, benches, prayerFlags, scatter, along } from '../parts/realism.js';
import { mountainRing } from '../parts/terrain.js';
import { flagMast } from '../parts/civic.js';
import { SK, TRIM } from '../monuments/sikkim-assembly.js';

// The Sikkim Legislative Assembly, setting. From photographs: a level lawn before the front
// behind a low green railing, benches along it, the flag; and round the ledge the firs and
// cypresses of Gangtok's ridge, prayer flags on a line between two poles, with the wooded hills
// of the Rani Khola valley beyond.
export function addDetails(f, g) {
  const { D } = SK, GREEN = mat('#2f5d47', 0.6, 0.3), z0 = D / 2 + 3;
  g.add(mown(box(220, 0.15, 200, M.grass, 0, 0, 0)), box(60, 0.2, 5, M.path, 0, 0, z0 + 1), box(4, 0.2, 30, M.path, 0, 0, z0 + 18), box(220, 0.2, 7, M.asphalt, 0, 0, z0 + 38));
  for (const [x0, x1] of [[-34, -2.6], [2.6, 34]]) g.add(at(railing(x1 - x0, 1.1, 0.08, GREEN, 2.2), (x0 + x1) / 2, 0.2, z0 + 6));
  g.add(benches([[-16, z0 + 9, 0], [-8, z0 + 9, 0], [8, z0 + 9, 0], [16, z0 + 9, 0]]), at(flagMast(12, TRIM), -22, 0.2, z0 + 16));
  g.add(shrubs(along(detail.low ? 8 : 18, [-30, z0 + 4.6], [30, z0 + 4.6]).filter(([x]) => Math.abs(x) > 4).map(([x, z]) => [x, z, 0.8]), { flowers: '#c9416b', seed: 3 }));
  g.add(box(0.14, 7, 0.14, GREEN, 28, 0, z0 + 12), box(0.14, 7, 0.14, GREEN, 40, 0, z0 + 30), prayerFlags([28, 6.8, z0 + 12], [40, 6.8, z0 + 30], { sag: 1.2 }));
  g.add(trees(scatter(detail.low ? 36 : 64, [-105, 105, -95, 95], { seed: 7, gap: 9, avoid: [[-44, 44, -46, z0 + 44], [0, 105, z0, 95]] }), { kind: 'fir', seed: 7 }));
  g.add(trees([[-38, z0 + 12], [-42, z0 + 24], [36, z0 + 4], [-36, -6], [38, -10]], { kind: 'cypress', seed: 9 }));
  g.add(lampPosts(along(5, [-30, z0 + 34], [30, z0 + 34]), { h: 4 }));
  g.add(mountainRing({ inner: 600, outer: 1300, h: 520, vary: 170, size: 3800, snow: 560, cover: '#40663a', rock: ['#666a5c', '#747868'], steep: 0.66, canopy: 0.7 }));
}
