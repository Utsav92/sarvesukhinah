import { M, mat, box, cyl, at, mown } from '../helpers.js';
import { statue } from '../parts/sculpture.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, fountains, along, around } from '../parts/realism.js';
import { estate, flagMast } from '../parts/civic.js';
import { SV, STONE, LT } from '../monuments/suvarna-vidhana-soudha.js';

// Suvarna Vidhana Soudha, setting. It stands on open rising ground beside the highway south of
// Belagavi: terraced lawns before the steps, a wide forecourt, a statue on the axis (several
// stand on the lawns, Kittur Rani Chennamma on horseback among them; here a standing figure), the
// flag, and young avenue trees along the drives.
export function addDetails(f, g) {
  const { W, D, TW, CP } = SV, fz = D / 2 - TW / 2 + CP + 14, BRONZE = mat('#4b3a2a', 0.45, 0.6), GRANITE = mat('#77726b', 0.6);
  estate(g, { w: 340, back: -120, road: 190, gates: [-90, 90], court: [W + 6, 14, fz + 10], pier: STONE, cap: LT, kinds: ['neem', 'mango', 'neem'], seed: 91, clear: [[-W / 2 - 8, W / 2 + 8, -D / 2 - 8, fz + 6], [-40, 40, fz, 184]] });
  g.add(box(12, 0.2, 110, M.path, 0, 0, fz + 70));
  for (const s of [-1, 1]) {
    g.add(mown(box(60, 0.24, 96, M.grass, s * 40, 0, fz + 70)), cyl(7, 7, 0.5, GRANITE, s * 40, 0, fz + 46, 32), cyl(6.4, 6.4, 0.56, M.water, s * 40, 0, fz + 46, 32));
    g.add(shrubs(along(detail.low ? 10 : 24, [s * 8.5, fz + 24], [s * 8.5, fz + 118]).map(([x, z]) => [x, z, 1]), { flowers: '#d8442f', seed: 3 + s }));
    g.add(trees(along(7, [s * 76, fz + 26], [s * 76, fz + 118]), { kind: 'ashoka', seed: 6 + s }));
  }
  g.add(fountains([-1, 1].flatMap((s) => [[s * 40, fz + 46], ...around(5, 3, s * 40, fz + 46)]), { y: 0.56, h: 3 }));
  g.add(mown(cyl(6, 6, 0.3, M.grass, 0, 0, fz + 86, 28)), at(statue(7, BRONZE, 'leader', GRANITE), 0, 0.3, fz + 86), at(flagMast(26, LT), 0, 0.2, fz + 126));
  g.add(lampPosts([-1, 1].flatMap((s) => [...along(8, [s * 7.2, fz + 22], [s * 7.2, fz + 120]), ...along(6, [s * 30, fz + 2], [s * 86, fz + 2])]), { h: 5 }));
}
