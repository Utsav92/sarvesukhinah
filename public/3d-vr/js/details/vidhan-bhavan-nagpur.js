import { M, box, cyl, at, mown } from '../helpers.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, along, around } from '../parts/realism.js';
import { estate, flagMast } from '../parts/civic.js';
import { NG, BUFF, LIGHT } from '../monuments/vidhan-bhavan-nagpur.js';

// Vidhan Bhavan, Nagpur, setting: the lawn and the drive before the front in Civil Lines, a round
// bed with the flag on the axis, hedges and flowering shrubs along the drive, the compound
// railing on the road, and the big neem, teak and mango of the old civil station.
export function addDetails(f, g) {
  const { W, D, PO } = NG, z0 = D / 2 + PO + 5;
  estate(g, { w: 250, back: -90, road: 96, gates: [-52, 52], court: [W + 10, 9, z0 + 8], pier: BUFF, cap: LIGHT, kinds: ['neem', 'mango', 'teak'], seed: 97, clear: [[-W / 2 - 6, W / 2 + 6, -64, z0 + 4], [-20, 20, z0 + 12, 88]] });
  g.add(cyl(14, 14, 0.2, M.path, 0, 0, z0 + 42, 48), mown(cyl(9.6, 9.6, 0.26, M.grass, 0, 0, z0 + 42, 40)), at(flagMast(18, LIGHT), 0, 0.26, z0 + 42), box(7, 0.2, 22, M.path, 0, 0, z0 + 22));
  g.add(shrubs(around(detail.low ? 12 : 26, 10.8, 0, z0 + 42).map(([x, z]) => [x, z, 0.9]), { flowers: '#e0962f', seed: 3 }));
  g.add(shrubs([-1, 1].flatMap((s) => along(detail.low ? 9 : 22, [s * 12, z0 + 14], [s * (W / 2 + 2), z0 + 14])).map(([x, z]) => [x, z, 1.1]), { flowers: '#c9416b', seed: 6 }));
  g.add(trees([-1, 1].flatMap((s) => along(4, [s * 26, z0 + 26], [s * 26, 84])), { kind: 'ashoka', seed: 8 }));
  g.add(lampPosts([...around(6, 15.4, 0, z0 + 42, 0.26), ...[-1, 1].flatMap((s) => along(5, [s * 14, z0 + 3], [s * 54, z0 + 3]))], { h: 4.4 }));
}
