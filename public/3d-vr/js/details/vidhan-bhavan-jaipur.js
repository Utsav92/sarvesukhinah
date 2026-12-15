import { M, mat, box, at, mown } from '../helpers.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, fountains, along, around } from '../parts/realism.js';
import { estate, flagMast } from '../parts/civic.js';
import { RJ, PINK, LIGHT } from '../monuments/vidhan-bhavan-jaipur.js';

// The Rajasthan Vidhan Sabha, setting: the paved forecourt and the lawns before the front, a
// long basin with fountains on the axis, the flag on its mast, the sandstone railing and gates on
// Janpath, and the neem and khejri of Jaipur round the 17-acre site.
export function addDetails(f, g) {
  const { W, D, FP, TW } = RJ, KERB = mat('#e2b9a2', 0.85), z0 = D / 2 - TW / 2 + FP;
  estate(g, { w: 310, back: -110, road: 150, gates: [-74, 74], court: [W + 10, 14, z0 + 12], pier: PINK, cap: LIGHT, kinds: ['neem', 'neem', 'khejri'], seed: 71, clear: [[-W / 2 - 8, W / 2 + 8, -D / 2 - 8, z0 + 8], [-30, 30, z0 + 18, 140]] });
  g.add(box(10, 0.5, 52, KERB, 0, 0, z0 + 58), box(8.8, 0.56, 50.8, M.water, 0, 0, z0 + 58), fountains(along(9, [0, z0 + 36], [0, z0 + 80]), { y: 0.56, h: 3.2 }));
  for (const s of [-1, 1]) {
    g.add(box(6, 0.2, 60, M.path, s * 11, 0, z0 + 58), mown(box(44, 0.24, 52, M.grass, s * 38, 0, z0 + 58)));
    g.add(shrubs(along(detail.low ? 7 : 16, [s * 15.5, z0 + 34], [s * 15.5, z0 + 82]).map(([x, z]) => [x, z, 1]), { flowers: '#d8442f', seed: 4 + s }));
    g.add(shrubs(around(detail.low ? 8 : 16, 7, s * 38, z0 + 58).map(([x, z]) => [x, z, 1]), { flowers: '#e3b23c', seed: 8 + s }));
    g.add(trees(along(5, [s * 64, z0 + 34], [s * 64, z0 + 84]), { kind: 'ashoka', seed: 12 }));
  }
  g.add(at(flagMast(24, LIGHT), 0, 0.15, z0 + 96));
  g.add(lampPosts([-1, 1].flatMap((s) => [...along(5, [s * 7.6, z0 + 34], [s * 7.6, z0 + 82]), ...along(5, [s * 16, z0 + 4], [s * 70, z0 + 4])]), { h: 5 }));
}
