import { M, cyl, at, mown } from '../helpers.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, scatter, along, around } from '../parts/realism.js';
import { estate, flagMast } from '../parts/civic.js';
import { GA, TRIM } from '../monuments/goa-assembly.js';

// The Goa Assembly Complex, setting. From photographs: the paved forecourt and the flag on its
// tall mast on the axis, round beds of flowers and clipped shrubs, Christmas-tree araucarias
// (here casuarinas) and coconut palms on the lawns, and laterite boundary walls with the road
// that climbs from the Mandovi bridges.
export function addDetails(f, g) {
  const { HW } = GA, z0 = HW / 2 + 10;
  estate(g, { w: 240, back: -100, road: 110, gates: [0], court: [110, 14, z0 + 6], pier: M.laterite, cap: TRIM, kinds: ['palm', 'mango', 'banyan'], seed: 137, clear: [[-74, 74, -60, z0 + 14], [-16, 16, z0, 110]] });
  g.add(cyl(7, 7, 0.2, M.path, 0, 0, z0 + 34, 32), mown(cyl(4.6, 4.6, 0.28, M.grass, 0, 0, z0 + 34, 28)), at(flagMast(22, TRIM), 0, 0.28, z0 + 34));
  for (const s of [-1, 1]) {
    g.add(mown(cyl(9, 9, 0.26, M.grass, s * 34, 0, z0 + 34, 36)));
    g.add(shrubs(around(detail.low ? 10 : 22, 9.6, s * 34, z0 + 34).map(([x, z]) => [x, z, 0.9]), { flowers: s > 0 ? '#d8442f' : '#e3b23c', seed: 3 + s }));
    g.add(trees([[s * 34, z0 + 34], [s * 58, z0 + 20], [s * 16, z0 + 58]], { kind: 'casuarina', seed: 6 + s }));
    g.add(trees(along(5, [s * 70, z0 + 12], [s * 70, 100]), { kind: 'palm', seed: 9 + s }));
  }
  g.add(trees(scatter(detail.low ? 8 : 14, [-100, 100, z0 + 16, 100], { seed: 15, gap: 14, avoid: [[-20, 20, 0, 120], [-46, -22, z0 + 20, z0 + 48], [22, 46, z0 + 20, z0 + 48]] }), { kind: 'palm', seed: 15 }));
  g.add(lampPosts([...around(6, 8.4, 0, z0 + 34, 0.26), ...[-1, 1].flatMap((s) => along(4, [s * 14, z0 - 1], [s * 52, z0 - 1]))], { h: 4.6 }));
}
