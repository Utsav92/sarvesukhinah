import { M, box, cyl, at, mown } from '../helpers.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, along, around } from '../parts/realism.js';
import { estate, flagMast } from '../parts/civic.js';
import { AS, WALL, TRIM } from '../monuments/assam-assembly.js';

// The Assam Legislative Assembly, setting: a paved forecourt at the foot of the steps, the flag,
// lawns with beds either side, the railing and gate on the road through Dispur, areca and
// coconut palms by the drive and broad rain trees behind.
export function addDetails(f, g) {
  const { D, P, T, CT } = AS, z0 = D / 2 + 18;
  f.add(at(flagMast(9, TRIM), 0, P + T + 3.1 + CT + 6.2, -6));
  estate(g, { w: 230, back: -90, road: 118, gates: [0], court: [84, 16, z0 + 6], pier: WALL, cap: TRIM, kinds: ['banyan', 'palm', 'banyan'], seed: 127, clear: [[-58, 58, -44, z0 + 14], [-12, 12, z0, 118]] });
  for (const s of [-1, 1]) {
    g.add(mown(cyl(9, 9, 0.26, M.grass, s * 32, 0, z0 + 42, 36)), box(5, 0.2, 30, M.path, s * 32, 0, z0 + 24));
    g.add(shrubs(around(detail.low ? 10 : 22, 10, s * 32, z0 + 42).map(([x, z]) => [x, z, 0.9]), { flowers: '#d8442f', seed: 3 + s }));
    g.add(trees(along(6, [s * 9, z0 + 20], [s * 9, 112]), { kind: 'palm', seed: 6 + s }));
  }
  g.add(lampPosts([-1, 1].flatMap((s) => [...along(5, [s * 5.4, z0 + 18], [s * 5.4, 112]), ...along(4, [s * 16, z0 - 2], [s * 40, z0 - 2])]), { h: 4.6 }));
}
