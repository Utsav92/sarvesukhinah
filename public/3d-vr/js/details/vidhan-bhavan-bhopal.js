import { M, box, cyl, at, mown } from '../helpers.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, scatter, along, around } from '../parts/realism.js';
import { flagMast } from '../parts/civic.js';
import { BH, WHITE } from '../monuments/vidhan-bhavan-bhopal.js';

// Vidhan Bhavan, Bhopal, setting. The building crowns the Arera Hills above the city and its
// lakes: a ring road round the circle, the approach up the axis to the public gateway, the flag
// before it, lawns and scattered teak, neem and mango on the hilltop, and planting in the four
// outer courts between the ring and the halls.
export function addDetails(f, g) {
  const { R, C, Q } = BH;
  g.add(mown(cyl(R + 140, R + 140, 0.15, M.grass, 0, 0, 0, 96)), cyl(R + 14, R + 14, 0.2, M.path, 0, 0, 0, 96), mown(cyl(R + 5, R + 5, 0.24, M.grass, 0, 0, 0, 96)), cyl(R - 12.6, R - 12.6, 0.27, M.path, 0, 0, 0, 96));
  g.add(box(14, 0.21, 120, M.path, 0, 0, R + 70), box(120, 0.21, 9, M.path, R + 70, 0, 0), box(120, 0.21, 9, M.path, -R - 70, 0, 0), at(flagMast(20, WHITE), -14, 0.2, R + 22));
  // Lawns in the corner courts beside each hall, and trees in the courts on the cross axis.
  for (const [x, z] of [[Q + 2, C + 34], [-Q - 2, -C - 34]]) g.add(mown(box(14, 0.3, 8, M.grass, x * 0.2, 0, z)));
  g.add(trees([[-C - 22, -4], [C + 22, 4], [-4, -C - 22], [C + 23, -6], [-C - 23, 6]], { kind: 'ashoka', seed: 4 }));
  g.add(shrubs(around(detail.low ? 30 : 70, R + 2.6, 0, 0, 0.1).filter(([x, z]) => Math.abs(x) > 12 && Math.abs(z) > 9).map(([x, z]) => [x, z, 1]), { flowers: '#d8442f', seed: 6 }));
  g.add(lampPosts([...around(24, R + 8, 0, 0, 0.2).filter(([x, z]) => Math.abs(x) > 9 && Math.abs(z) > 7), ...along(5, [9, R + 26], [9, R + 120])], { h: 5 }));
  g.add(trees(scatter(detail.low ? 50 : 90, [-R - 130, R + 130, -R - 130, R + 130], { seed: 11, gap: 14 }).filter(([x, z]) => Math.hypot(x, z) > R + 20 && Math.hypot(x, z) < R + 136 && !(Math.abs(x) < 14 && z > 0) && !(Math.abs(z) < 10)), { kind: 'teak', seed: 11 }));
  g.add(trees(scatter(detail.low ? 20 : 40, [-R - 130, R + 130, -R - 130, R + 130], { seed: 23, gap: 18 }).filter(([x, z]) => Math.hypot(x, z) > R + 24 && Math.hypot(x, z) < R + 136 && !(Math.abs(x) < 14 && z > 0) && !(Math.abs(z) < 10)), { kind: 'neem', seed: 23 }));
}
