import { M, mat, box, cyl, at, mown } from '../helpers.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, along, around } from '../parts/realism.js';
import { estate, flagMast } from '../parts/civic.js';
import { TR, WHITE, TRIM } from '../monuments/tripura-assembly.js';

// The Tripura Legislative Assembly, setting. From photographs: a round garden on the axis with a
// ring drive, kerbed in black and white, the drive sweeping in from the gate; lawns with clipped
// shrubs and young palms; the low green hills (tilla) of the capital complex all round.
export function addDetails(f, g) {
  const { D, CP } = TR, KERB = mat('#e9e9e4', 0.8), z0 = D / 2 + CP + 12;
  estate(g, { w: 270, back: -100, road: 136, gates: [0], court: [150, 10, z0], pier: WHITE, cap: TRIM, kinds: ['mango', 'palm', 'teak'], seed: 131, clear: [[-82, 82, -62, z0 + 6], [-34, 34, z0, 136]] });
  g.add(cyl(28, 28, 0.2, M.path, 0, 0, z0 + 42, 64), cyl(20.6, 20.6, 0.34, KERB, 0, 0, z0 + 42, 64), mown(cyl(20, 20, 0.36, M.grass, 0, 0, z0 + 42, 64)), box(10, 0.2, 40, M.path, 0, 0, z0 + 90));
  g.add(at(flagMast(20, TRIM), 0, 0.36, z0 + 42));
  g.add(shrubs(around(detail.low ? 14 : 32, 17, 0, z0 + 42).map(([x, z]) => [x, z, 1]), { flowers: '#d8442f', seed: 4 }));
  g.add(shrubs(around(detail.low ? 8 : 16, 9, 0, z0 + 42, 0.2).map(([x, z]) => [x, z, 0.8]), { flowers: '#e3b23c', seed: 6 }));
  g.add(trees([-1, 1].flatMap((s) => along(6, [s * 36, z0 + 12], [s * 76, z0 + 60])), { kind: 'palm', seed: 8 }));
  g.add(lampPosts([...around(10, 29.6, 0, z0 + 42, 0.15), ...[-1, 1].flatMap((s) => along(4, [s * 30, z0 - 6.5], [s * 70, z0 - 6.5]))], { h: 4.6 }));
}
