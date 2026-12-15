import { M, mat, box, cyl, at, mown } from '../helpers.js';
import { statue } from '../parts/sculpture.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, along, around } from '../parts/realism.js';
import { estate, flagMast } from '../parts/civic.js';
import { OD, CREAM, WHITE } from '../monuments/odisha-vidhan-sabha.js';

// The Odisha Vidhan Sabha, setting. From photographs: the statue of Mahatma Gandhi on a pedestal
// in the lawn before the front; the flag on the roof beside the emblem; lawns and beds along the
// drive, the railing on Sachivalaya Marg, and the wide-crowned trees of the new capital.
export function addDetails(f, g) {
  const { D, T } = OD, BRONZE = mat('#3d3329', 0.45, 0.6), GRANITE = mat('#5f5a55', 0.6), z0 = D / 2 + 8;
  f.add(at(flagMast(8, WHITE), 6.4, T + 0.5, D / 2 - 1));
  estate(g, { w: 240, back: -90, road: 104, gates: [-50, 50], court: [112, 9, z0 + 6], pier: CREAM, cap: WHITE, kinds: ['banyan', 'mango', 'neem'], seed: 103, clear: [[-58, 58, -62, z0 + 4], [-18, 18, z0 + 8, 96]] });
  g.add(mown(cyl(8, 8, 0.26, M.grass, 0, 0, z0 + 34, 32)), cyl(9.6, 9.6, 0.2, M.path, 0, 0, z0 + 34, 32), box(3.4, 0.5, 3.4, GRANITE, 0, 0.26, z0 + 34), at(statue(5.6, BRONZE, 'leader', GRANITE), 0, 0.76, z0 + 34));
  g.add(shrubs(around(detail.low ? 10 : 20, 6.8, 0, z0 + 34).map(([x, z]) => [x, z, 0.9]), { flowers: '#d8442f', seed: 4 }));
  g.add(shrubs([-1, 1].flatMap((s) => along(detail.low ? 8 : 18, [s * 12, z0 + 12], [s * 54, z0 + 12])).map(([x, z]) => [x, z, 1.1]), { flowers: '#e3b23c', seed: 6 }));
  g.add(trees([-1, 1].flatMap((s) => along(4, [s * 22, z0 + 22], [s * 22, 92])), { kind: 'palm', seed: 8 }));
  g.add(lampPosts([...around(5, 11, 0, z0 + 34, 0.3), ...[-1, 1].flatMap((s) => along(4, [s * 14, z0 + 1], [s * 52, z0 + 1]))], { h: 4.4 }));
}
