import { M, mat, box, cyl, at, mown } from '../helpers.js';
import { railing } from '../parts/components.js';
import { statue } from '../parts/sculpture.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, cityAround, traffic, along, around, scatter } from '../parts/realism.js';
import { flagMast } from '../parts/civic.js';
import { MB, CONC, LIGHT } from '../monuments/vidhan-bhavan-mumbai.js';

// Vidhan Bhavan, Mumbai, setting. The plot at Nariman Point is a block of reclaimed land between
// two roads, among the office towers of the business district: a garden with lawns, palms and a
// bronze statue before the chamber block, the flag by the steps, an iron railing on a low wall,
// and traffic on Madame Cama Road in front. The towers behind and beside it stand as plain blocks;
// the side towards the road and the bay is left open.
export function addDetails(f, g) {
  const { PD } = MB, IRON = mat('#2b2e2c', 0.6, 0.5), BRONZE = mat('#3d3329', 0.45, 0.6), GRANITE = mat('#6f6a64', 0.6), z0 = PD / 2 - 6, rz = 96;
  g.add(mown(box(150, 0.15, 190, M.grass, 0, 0, 0)), box(340, 0.14, 400, M.path, 0, 0, 0));
  g.add(box(340, 0.2, 18, M.asphalt, 0, 0, rz + 12), box(18, 0.2, 400, M.asphalt, -96, 0, 0), box(18, 0.2, 400, M.asphalt, 96, 0, 0), box(340, 0.2, 14, M.asphalt, 0, 0, -108));
  g.add(traffic([[rz + 8, 1], [rz + 16, -1]], -160, 160, { y: 0.2, gap: 22, seed: 5, taxis: 0.35, buses: 0.12 }));
  for (const [x0, x1] of [[-74, -8], [8, 74]]) g.add(at(railing(x1 - x0, 2, 0.12, IRON, 3), (x0 + x1) / 2, 0.6, rz - 2), box(x1 - x0, 0.6, 0.5, CONC, (x0 + x1) / 2, 0, rz - 2));
  for (const x of [-8, 8]) g.add(box(1.5, 3.6, 1.5, CONC, x, 0, rz - 2), box(1.9, 0.3, 1.9, LIGHT, x, 3.6, rz - 2));
  g.add(box(12, 0.2, rz - z0 - 6, M.path, 0, 0, (rz + z0 + 6) / 2), cyl(9, 9, 0.2, M.path, 0, 0, z0 + 30, 40), mown(cyl(5.4, 5.4, 0.3, M.grass, 0, 0, z0 + 30, 32)));
  g.add(at(statue(7.5, BRONZE, 'leader', GRANITE), 0, 0.3, z0 + 30), at(flagMast(20, LIGHT), -16, 0.2, z0 + 12));
  g.add(shrubs(around(detail.low ? 10 : 22, 6.6, 0, z0 + 30).map(([x, z]) => [x, z, 0.9]), { flowers: '#d8442f', seed: 4 }));
  g.add(trees([-1, 1].flatMap((s) => along(6, [s * 20, z0 + 8], [s * 62, rz - 8])), { kind: 'palm', seed: 5 }));
  g.add(trees(scatter(detail.low ? 14 : 24, [-70, 70, -90, rz - 6], { seed: 9, gap: 12, avoid: [[-50, 50, -60, z0 + 6], [-14, 14, z0, rz]] }), { kind: 'banyan', seed: 9 }));
  g.add(lampPosts([...along(8, [-150, rz + 1.6], [150, rz + 1.6]), ...around(6, 10.5, 0, z0 + 30, 0.26)], { h: 5 }));
  // The office towers of Nariman Point round the plot.
  g.add(cityAround([-106, 106, -116, rz + 22], { rows: 2, gap: 6, lane: 16, width: [26, 40], depth: [24, 34], storeys: [9, 24], seed: 12, tanks: 0.2, every: detail.low ? 2 : 1, fine: false, keep: [[-400, 400, rz - 12, 400]] }));
}
