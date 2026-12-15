import { M, mat, box, cyl, at, mown } from '../helpers.js';
import { figure } from '../parts/sculpture.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, benches, along, around } from '../parts/realism.js';
import { estate, flagMast } from '../parts/civic.js';
import { TG, WHITE, TRIM } from '../monuments/telangana-assembly.js';

// The old Assembly building, setting. From photographs: before the porch, in a round bed on the
// lawn, sits the bronze of Mahatma Gandhi on a stepped pedestal; the lawns of the Public Gardens
// run round the building, with royal palms by the drive, rain trees and neem behind, and the
// railing along the road to the south.
export function addDetails(f, g) {
  const { D, CP } = TG, BRONZE = mat('#3f3328', 0.45, 0.6), STONE = mat('#c9c2b4', 0.8), z0 = D / 2 + CP;
  estate(g, { w: 230, back: -80, road: 112, gates: [-58, 58], court: [120, 9, z0 + 16], pier: WHITE, cap: TRIM, kinds: ['banyan', 'neem', 'tamarind'], seed: 61, clear: [[-58, 58, -30, z0 + 10], [-22, 22, z0 + 20, 96]] });
  g.add(mown(cyl(12, 12, 0.25, M.grass, 0, 0, z0 + 46, 40)), cyl(13.6, 13.6, 0.2, M.path, 0, 0, z0 + 46, 40));
  g.add(box(4.6, 0.5, 4.6, STONE, 0, 0.25, z0 + 46), box(3.6, 0.5, 3.6, STONE, 0, 0.75, z0 + 46), box(2.8, 1.5, 2.8, STONE, 0, 1.25, z0 + 46), at(figure(3.4, BRONZE, 'seated'), 0, 2.75, z0 + 46));
  g.add(shrubs(around(detail.low ? 12 : 26, 10.4, 0, z0 + 46).map(([x, z]) => [x, z, 0.9]), { flowers: '#d8442f', seed: 4 }));
  g.add(at(flagMast(16, TRIM), -24, 0.15, z0 + 30));
  g.add(trees([-1, 1].flatMap((s) => along(6, [s * 16, z0 + 24], [s * 46, 100])), { kind: 'palm', seed: 5 }));
  g.add(benches([[-16, z0 + 46, 1.57], [16, z0 + 46, -1.57]]));
  g.add(lampPosts([...around(6, 15, 0, z0 + 46, 0.26), ...[-1, 1].flatMap((s) => along(4, [s * 20, z0 + 11], [s * 56, z0 + 11]))], { h: 4.4 }));
}
