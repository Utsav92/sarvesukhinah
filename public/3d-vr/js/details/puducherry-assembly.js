import { M, mat, box, at, mown } from '../helpers.js';
import { railing } from '../parts/components.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, cityAround, scatter, along } from '../parts/realism.js';
import { flagMast } from '../parts/civic.js';
import { PY, WHITE, TRIM } from '../monuments/puducherry-assembly.js';

// The Puducherry Legislative Assembly, setting. From photographs: a small front garden with a
// brick path up the axis between low railings, beds and clipped shrubs, tall palms and the old
// rain trees that lean over from Bharathi Park; the flag on the roof; the compound railing on
// Rue Victor Simonel; and the white and yellow houses of the French quarter behind and beside it.
export function addDetails(f, g) {
  const { P, D, CP, CH } = PY, IRON = mat('#2e4a3a', 0.6, 0.4), BRICK = mat('#a8563f', 0.9), z0 = D / 2 + CP + 6, rz = z0 + 30;
  f.add(at(flagMast(7, TRIM), 0, P + CH + 1.2, 2));
  g.add(mown(box(110, 0.15, 150, M.grass, 0, 0, 10)), box(260, 0.14, 260, M.path, 0, 0, 0), box(4, 0.2, rz - z0 + 6, BRICK, 0, 0, (rz + z0) / 2 - 2), box(260, 0.2, 9, M.asphalt, 0, 0, rz + 7));
  for (const [x0, x1] of [[-52, -3.4], [3.4, 52]]) g.add(at(railing(x1 - x0, 1.6, 0.1, IRON, 2.6), (x0 + x1) / 2, 0.6, rz), box(x1 - x0, 0.6, 0.5, WHITE, (x0 + x1) / 2, 0, rz));
  for (const s of [-1, 1]) g.add(box(1.2, 3.2, 1.2, WHITE, s * 3.4, 0, rz), box(1.5, 0.25, 1.5, TRIM, s * 3.4, 3.2, rz), at(railing(rz - z0 - 4, 0.9, 0.08, IRON, 2), s * 3.2, 0.2, (rz + z0) / 2 - 1).rotateY(Math.PI / 2));
  g.add(shrubs([-1, 1].flatMap((s) => [...along(detail.low ? 5 : 10, [s * 5, z0 + 2], [s * 5, rz - 4]), ...along(detail.low ? 4 : 8, [s * 9, z0 - 2], [s * 26, z0 - 2])]).map(([x, z]) => [x, z, 0.8]), { flowers: '#d8442f', seed: 3 }));
  g.add(trees([[-12, z0 + 8], [13, z0 + 12], [-22, z0 + 20], [24, z0 + 4]], { kind: 'palm', seed: 5 }));
  g.add(trees(scatter(detail.low ? 8 : 14, [-50, 50, rz + 14, rz + 60], { seed: 7, gap: 12 }), { kind: 'banyan', seed: 7, h: 14 }));
  g.add(trees([[-40, 6], [40, 2], [-42, -22], [44, -26]], { kind: 'mango', seed: 9 }));
  g.add(lampPosts(along(6, [-48, rz + 1.6], [48, rz + 1.6]).filter(([x]) => Math.abs(x) > 5), { h: 4.2 }));
  // The houses of the French quarter: behind and to the sides, the park side left open.
  g.add(cityAround([-56, 56, -66, rz + 12], { rows: 2, gap: 8, lane: 9, width: [12, 20], depth: [12, 16], storeys: [2, 3], seed: 21, tanks: 0.2, every: detail.low ? 2 : 1, fine: !detail.low, paint: ['#f3efe4', '#ecd98a', '#f6f1e6', '#e9c46a', '#dfe6ea'], keep: [[-300, 300, rz - 6, 300]] }));
}
