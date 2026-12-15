import { M, mat, box, at, mown } from '../helpers.js';
import { railing } from '../parts/components.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, scatter, along } from '../parts/realism.js';
import { mountainRing } from '../parts/terrain.js';
import { flagMast } from '../parts/civic.js';
import { AP, CREAM, TRIM } from '../monuments/arunachal-assembly.js';

// The Arunachal Pradesh Legislative Assembly, setting: the forecourt between the wings, the
// drive from the gate with its blue name board, lawns and beds, the flag, a railing on the road,
// and round it the forested foothills that close in on Itanagar.
export function addDetails(f, g) {
  const { W, D, EL } = AP, IRON = mat('#2b2e2c', 0.6, 0.5), BLUE = mat('#27458f', 0.6), z0 = EL - D / 2, rz = z0 + 66;
  g.add(mown(box(320, 0.15, 300, M.grass, 0, 0, 0)), box(W - 30, 0.2, 14, M.path, 0, 0, z0 + 12), box(9, 0.2, rz - z0, M.path, 0, 0, (rz + z0) / 2 + 6), box(320, 0.2, 10, M.asphalt, 0, 0, rz + 8));
  for (const [x0, x1] of [[-130, -6], [6, 130]]) g.add(at(railing(x1 - x0, 1.8, 0.1, IRON, 2.8), (x0 + x1) / 2, 0.5, rz), box(x1 - x0, 0.5, 0.5, CREAM, (x0 + x1) / 2, 0, rz));
  for (const s of [-1, 1]) g.add(box(1.6, 5, 1.6, CREAM, s * 6, 0, rz));
  g.add(box(14, 1.4, 1.2, BLUE, 0, 5, rz), box(14.6, 0.25, 1.8, TRIM, 0, 6.4, rz), at(flagMast(20, TRIM), -14, 0.2, z0 + 24));
  g.add(shrubs([-1, 1].flatMap((s) => along(detail.low ? 9 : 20, [s * 7, z0 + 22], [s * 7, rz - 6])).map(([x, z]) => [x, z, 0.9]), { flowers: '#d8442f', seed: 4 }));
  g.add(trees([-1, 1].flatMap((s) => along(6, [s * 24, z0 + 26], [s * 70, rz - 8])), { kind: 'palm', seed: 6 }));
  g.add(trees(scatter(detail.low ? 50 : 90, [-155, 155, -145, rz - 6], { seed: 9, gap: 11, avoid: [[-W / 2 - 8, W / 2 + 8, -52, rz], [-20, 150, z0, 150]] }), { kind: 'sal', seed: 9 }));
  g.add(lampPosts([-1, 1].flatMap((s) => along(5, [s * 5.6, z0 + 22], [s * 5.6, rz - 8])), { h: 4.6 }));
  g.add(mountainRing({ inner: 620, outer: 1300, h: 380, vary: 130, size: 3800, cz: -150, cover: '#3f6a34', rock: ['#5d6b4a', '#6a7653'], steep: 0.6, canopy: 0.8 }));
}
