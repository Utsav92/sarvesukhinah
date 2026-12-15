import { M, box, at, mown } from '../helpers.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, scatter, along } from '../parts/realism.js';
import { mountainRing } from '../parts/terrain.js';
import { railing } from '../parts/components.js';
import { flagMast } from '../parts/civic.js';
import { HV, WHITE } from '../monuments/himachal-vidhan-sabha.js';

// The Council Chamber, setting: a small paved forecourt behind an iron railing on the road, the
// flag, beds of flowers before the portico, and round the building the deodars of the Shimla
// ridge, with the hills of the lower Himalaya beyond.
export function addDetails(f, g) {
  const { W, D } = HV, IRON = M.stoneDark, z0 = D / 2 + 11;
  g.add(mown(box(260, 0.15, 240, M.grass, 0, 0, 0)), box(W + 16, 0.2, 22, M.path, 0, 0, z0 + 8), box(260, 0.2, 9, M.asphalt, 0, 0, z0 + 26));
  for (const [x0, x1] of [[-W / 2 - 8, -5], [5, W / 2 + 8]]) g.add(at(railing(x1 - x0, 1.6, 0.1, IRON, 2.6), (x0 + x1) / 2, 0.5, z0 + 19.5), box(x1 - x0, 0.5, 0.5, WHITE, (x0 + x1) / 2, 0, z0 + 19.5));
  g.add(at(flagMast(14, WHITE), -14, 0.2, z0 + 6));
  g.add(shrubs([-1, 1].flatMap((s) => along(detail.low ? 5 : 10, [s * 9, z0 - 2], [s * (W / 2 - 2), z0 - 2])).map(([x, z]) => [x, z, 0.9]), { flowers: '#c9416b', seed: 4 }));
  g.add(trees(scatter(detail.low ? 40 : 70, [-125, 125, -115, 115], { seed: 7, gap: 9, avoid: [[-W / 2 - 6, W / 2 + 6, -44, z0 + 34], [-40, 125, z0 + 30, 115]] }), { kind: 'deodar', seed: 7 }));
  g.add(lampPosts(along(6, [-W / 2 - 4, z0 + 18], [W / 2 + 4, z0 + 18]).filter(([x]) => Math.abs(x) > 6), { h: 4.2 }));
  g.add(mountainRing({ inner: 700, outer: 1500, h: 480, vary: 170, size: 4200, snow: 520, rock: ['#6e6a60', '#7c776c'], cover: '#4b6338', steep: 0.72 }));
}
