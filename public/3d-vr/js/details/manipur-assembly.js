import { M, mat, box, at, mown } from '../helpers.js';
import { part } from '../anatomy.js';
import { railing } from '../parts/components.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, fountains, scatter, along } from '../parts/realism.js';
import { mountainRing } from '../parts/terrain.js';
import { flagMast } from '../parts/civic.js';
import { MN, CREAM, TRIM } from '../monuments/manipur-assembly.js';

// The Manipur Legislative Assembly, setting. From photographs: a long pool before the front,
// which mirrors the dome; the low dark wall with the Assembly's name and the black railing on the
// road; lawns and young trees; and all round the Imphal valley, its rim of hills.
export function addDetails(f, g) {
  const { W, D, BR } = MN, IRON = mat('#1f2224', 0.6, 0.5), KERB = mat('#d9cdb0', 0.85), SLATE = mat('#2f3236', 0.5), z0 = D / 2 + BR + 10, rz = z0 + 78;
  g.add(mown(box(320, 0.15, 300, M.grass, 0, 0, 20)), box(W + 20, 0.2, 10, M.path, 0, 0, z0 - 2), box(320, 0.2, 14, M.asphalt, 0, 0, rz + 10));
  g.add(part('pool', box(84, 0.5, 44, KERB, 0, 0, z0 + 32), box(82.4, 0.56, 42.4, M.water, 0, 0, z0 + 32)), fountains(along(detail.low ? 5 : 9, [-32, z0 + 32], [32, z0 + 32]), { y: 0.56, h: 3.6 }));
  for (const [x0, x1] of [[-150, -62], [-50, 50], [62, 150]]) g.add(at(railing(x1 - x0, 2.2, 0.12, IRON, 3), (x0 + x1) / 2, 0.6, rz), box(x1 - x0, 0.6, 0.5, CREAM, (x0 + x1) / 2, 0, rz));
  g.add(box(44, 2.2, 1.4, SLATE, 0, 0, rz - 6), box(40, 0.7, 0.1, TRIM, 0, 0.8, rz - 5.26));
  for (const s of [-1, 1]) g.add(box(8, 0.2, rz - z0 + 6, M.path, s * 56, 0, (rz + z0) / 2), box(1.5, 3.6, 1.5, CREAM, s * 50, 0, rz), box(1.5, 3.6, 1.5, CREAM, s * 62, 0, rz));
  g.add(at(flagMast(20, TRIM), -48, 0.2, z0 + 6));
  g.add(shrubs([...along(detail.low ? 10 : 22, [-44, z0 + 8], [44, z0 + 8]), ...along(detail.low ? 10 : 22, [-44, z0 + 56], [44, z0 + 56])].map(([x, z]) => [x, z, 0.9]), { flowers: '#d8442f', seed: 4 }));
  g.add(trees(scatter(detail.low ? 30 : 54, [-150, 150, -110, rz - 6], { seed: 9, gap: 13, avoid: [[-W / 2 - 10, W / 2 + 10, -D / 2 - 8, z0 + 4], [-64, 64, z0, rz + 4]] }), { kind: 'mango', seed: 9 }));
  g.add(lampPosts([-1, 1].flatMap((s) => [...along(4, [s * 46, z0 + 12], [s * 46, z0 + 52]), ...along(5, [s * 70, rz - 2], [s * 140, rz - 2])]), { h: 4.6 }));
  g.add(mountainRing({ inner: 1500, outer: 2600, h: 420, size: 6400, cover: '#4a6838' }));
}
