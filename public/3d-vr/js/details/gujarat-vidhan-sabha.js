import { M, mat, box, cyl, at, mown } from '../helpers.js';
import { part } from '../anatomy.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, fountains, scatter, along, around } from '../parts/realism.js';
import { flagMast } from '../parts/civic.js';
import { GJ, STONE, LIGHT } from '../monuments/gujarat-vidhan-sabha.js';

// Vithalbhai Patel Bhavan, setting. The building stands on its platform in a round pool about
// 200 m across, reached by a causeway on the axis and one on each side; fountains play in the
// water. Round the pool run a kerb and a ring road, and beyond it the lawns and the neem
// avenues of the capital complex, with the Secretariat blocks out of the picture to the sides.
export function addDetails(f, g) {
  const { P, W, D, CP, R } = GJ, KERB = mat('#d9c9b8', 0.85), fz = D / 2 + CP;
  g.add(mown(cyl(R + 150, R + 150, 0.15, M.grass, 0, 0, 0, 96)), cyl(R + 16, R + 16, 0.2, M.path, 0, 0, 0, 96), cyl(R + 1.2, R + 1.2, 0.6, KERB, 0, 0, 0, 96));
  g.add(part('pool', cyl(R, R, 0.66, M.water, 0, 0, 0, 96)));
  // The causeways: the wide one up the axis to the steps, and one to each side.
  f.add(part('causeway', box(22, P - 0.3, R - fz - 16, STONE, 0, 0, (R + fz + 16) / 2 + 0.4), box(22.6, 0.3, R - fz - 16, LIGHT, 0, P - 0.3, (R + fz + 16) / 2 + 0.4)));
  for (const s of [-1, 1]) f.add(part('causeway', box(R - W / 2 - 17, P - 0.3, 12, STONE, s * (R + W / 2 + 18.6) / 2, 0, 0), box(R - W / 2 - 17, 0.3, 12.6, LIGHT, s * (R + W / 2 + 18.6) / 2, P - 0.3, 0)));
  g.add(fountains([-1, 1].flatMap((s) => [...along(detail.low ? 4 : 7, [s * 26, fz + 26], [s * 26, R - 12]), ...around(detail.low ? 5 : 9, 6, s * 74, 46)]), { y: 0.66, h: 4.2 }));
  g.add(at(flagMast(22, LIGHT), -30, 0.2, R + 9));
  g.add(shrubs(around(detail.low ? 36 : 84, R + 3.4, 0, 0, 0.1).filter(([x, z]) => !(Math.abs(x) < 14 && z > 0) && Math.abs(z) > 9).map(([x, z]) => [x, z, 1.1]), { flowers: '#d8442f', seed: 5 }));
  g.add(lampPosts(around(28, R + 5.4, 0, 0, 0.3).filter(([x, z]) => !(Math.abs(x) < 14 && z > 0)), { h: 5 }));
  g.add(trees(around(detail.low ? 30 : 46, R + 22, 0, 0, 0.2).filter(([x, z]) => !(Math.abs(x) < 16 && z > 0)), { kind: 'neem', seed: 7 }));
  g.add(trees(scatter(detail.low ? 50 : 90, [-R - 140, R + 140, -R - 140, R + 140], { seed: 17, gap: 15 }).filter(([x, z]) => Math.hypot(x, z) > R + 34 && Math.hypot(x, z) < R + 146 && !(Math.abs(x) < 18 && z > 0)), { kind: 'neem', seed: 17 }));
  g.add(box(16, 0.21, 130, M.path, 0, 0, R + 80));
}
