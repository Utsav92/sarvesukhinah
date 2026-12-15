import { M, mat, box, at, mown } from '../helpers.js';
import { part } from '../anatomy.js';
import { statue } from '../parts/sculpture.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, fountains, along } from '../parts/realism.js';
import { estate, flagMast } from '../parts/civic.js';
import { CG, PINK, LIGHT } from '../monuments/chhattisgarh-vidhan-sabha.js';

// The Chhattisgarh Vidhan Sabha, setting. From photographs taken at the opening: a long basin
// with a line of fountains on the axis, between paved walks and lawns; the statue of Atal Bihari
// Vajpayee, unveiled with the building, at the head of the basin; the flag; and the young
// avenues and open lawns of Nava Raipur's capitol complex.
export function addDetails(f, g) {
  const { W, D, CP } = CG, KERB = mat('#e3cbb6', 0.85), BRONZE = mat('#4a3a2b', 0.45, 0.6), GRANITE = mat('#77716a', 0.6), z0 = D / 2 + CP + 10;
  estate(g, { w: 360, back: -110, road: 176, gates: [-100, 100], court: [W + 8, 12, z0 + 4], pier: PINK, cap: LIGHT, kinds: ['neem', 'mango', 'sal'], seed: 113, clear: [[-W / 2 - 8, W / 2 + 8, -D / 2 - 8, z0], [-36, 36, z0, 170]] });
  g.add(part('pool', box(12, 0.5, 96, KERB, 0, 0, z0 + 70), box(10.8, 0.56, 94.8, M.water, 0, 0, z0 + 70)), fountains(along(detail.low ? 8 : 14, [0, z0 + 28], [0, z0 + 112]), { y: 0.56, h: 3.4 }));
  for (const s of [-1, 1]) {
    g.add(box(7, 0.2, 100, M.path, s * 12, 0, z0 + 70), mown(box(52, 0.24, 96, M.grass, s * 44, 0, z0 + 70)));
    g.add(shrubs(along(detail.low ? 12 : 28, [s * 17, z0 + 24], [s * 17, z0 + 116]).map(([x, z]) => [x, z, 1]), { flowers: '#d8442f', seed: 4 + s }));
    g.add(trees(along(8, [s * 74, z0 + 24], [s * 74, z0 + 116]), { kind: 'ashoka', seed: 9 + s }));
  }
  g.add(box(4, 0.6, 4, GRANITE, 0, 0.2, z0 + 14), at(statue(6.4, BRONZE, 'leader', GRANITE), 0, 0.8, z0 + 14), at(flagMast(26, LIGHT), 0, 0.2, z0 + 128));
  g.add(lampPosts([-1, 1].flatMap((s) => [...along(8, [s * 8.2, z0 + 24], [s * 8.2, z0 + 116]), ...along(6, [s * 30, z0 - 3], [s * 100, z0 - 3])]), { h: 5 }));
}
