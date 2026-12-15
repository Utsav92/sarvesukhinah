import { M, mat, cyl, at, mown } from '../helpers.js';
import { statue } from '../parts/sculpture.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, fountains, along, around } from '../parts/realism.js';
import { estate, flagMast } from '../parts/civic.js';
import { DV, WHITE, TRIM } from '../monuments/delhi-vidhan-sabha.js';

// The Old Secretariat, finer detail and setting. From photographs: the flag over the middle
// gable; before the porch a round basin with fountains in a bed of flowers; and on the lawn the
// statue of Vithalbhai Patel, who presided over the Central Legislative Assembly in this
// building. Clipped hedges line the drive; neem and jamun shade the lawns of Civil Lines.
export function addDetails(f, g) {
  const { D, FH } = DV, KERB = mat('#d8d2c4', 0.85), BRONZE = mat('#4a3b2c', 0.45, 0.6), GRANITE = mat('#6f6a66', 0.6);
  f.add(at(flagMast(8, TRIM), 0, FH + 4.4, D / 2 + 3));
  estate(g, { w: 330, back: -80, road: 104, gates: [-80, 80], court: [200, 10, 28], pier: WHITE, cap: TRIM, kinds: ['neem', 'jamun', 'neem'], seed: 52, clear: [[-125, 125, -45, 22], [-30, 30, 30, 84]] });
  g.add(cyl(11, 11, 0.5, KERB, 0, 0, 56, 40), cyl(10.3, 10.3, 0.56, M.water, 0, 0, 56, 40), fountains([[0, 56], ...around(8, 5, 0, 56)], { y: 0.56, h: 3.4 }));
  g.add(shrubs(around(detail.low ? 14 : 30, 13.5, 0, 56).map(([x, z]) => [x, z, 0.9]), { flowers: '#e0a030', seed: 4 }));
  g.add(mown(cyl(5, 5, 0.26, M.grass, 0, 0, 84, 28)), at(statue(5.4, BRONZE, 'robed', GRANITE), 0, 0.26, 84));
  g.add(shrubs([-1, 1].flatMap((s) => along(detail.low ? 12 : 30, [s * 22, 34.5], [s * 112, 34.5])).map(([x, z]) => [x, z, 1.1]), { seed: 7 }));
  g.add(trees([-1, 1].flatMap((s) => along(5, [s * 24, 44], [s * 24, 96])), { kind: 'ashoka', seed: 6 }));
  g.add(lampPosts([-1, 1].flatMap((s) => along(7, [s * 16, 22.5], [s * 108, 22.5])), { h: 4.4 }));
}
