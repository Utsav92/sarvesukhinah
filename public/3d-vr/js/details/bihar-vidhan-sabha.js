import * as THREE from 'three';
import { part } from '../anatomy.js';
import { M, mat, box, cyl, at, mown, lathe } from '../helpers.js';
import { mergeByMaterial } from '../parts/components.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, along, around } from '../parts/realism.js';
import { estate, flagMast } from '../parts/civic.js';
import { BV, CREAM, WHITE } from '../monuments/bihar-vidhan-sabha.js';

// The Bihar Vidhan Sabha, finer detail. The centenary memorial pillar (Shatabdi Smriti Stambh)
// set up before the building for its hundredth year: a tapering shaft on a stepped base, carrying
// a bronze Bodhi tree, the emblem of the state. The flag flies over the middle gable.
const BRONZE = mat('#6d5a34', 0.45, 0.6), STONE = mat('#b9ad98', 0.8);
function pillar() {
  const g = new THREE.Group();
  g.add(cyl(3.2, 3.4, 0.5, STONE, 0, 0, 0, 24), cyl(2.4, 2.6, 0.5, STONE, 0, 0.5, 0, 24), cyl(0.75, 1.0, 7.5, STONE, 0, 1, 0, 16), cyl(1.2, 0.8, 0.5, STONE, 0, 8.5, 0, 16));
  // The tree: a short trunk and a wide crown of bronze leaves, flattened like the emblem's.
  g.add(cyl(0.22, 0.3, 1.1, BRONZE, 0, 9, 0, 8), at(lathe([[0, 0], [1.5, 0.2], [2.1, 0.8], [1.9, 1.5], [1.1, 2.1], [0, 2.3]], BRONZE, 14), 0, 9.9, 0));
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; g.add(cyl(0.05, 0.08, 1.3, BRONZE, Math.sin(a) * 0.9, 9.6, Math.cos(a) * 0.9, 5)); }
  return mergeByMaterial(g);
}

// The setting: the round lawn and its ring drive before the front, the pillar beside the axis,
// the railing and gates on the road, and the mango and ashoka of the grounds.
export function addDetails(f, g) {
  const { D, CP, T } = BV;
  f.add(at(flagMast(7, WHITE), 0, T + 5.8, D / 2 + CP - 1.4));
  f.add(part('centenary-pillar', at(pillar(), 20, 0.2, 36)));
  estate(g, { w: 210, back: -75, road: 96, gates: [-45, 45], pier: CREAM, cap: WHITE, kinds: ['ashoka', 'mango', 'neem'], seed: 31, clear: [[-42, 42, -40, 30], [-34, 34, 28, 86]] });
  g.add(cyl(30, 30, 0.2, M.path, 0, 0, 56, 64), mown(cyl(22, 22, 0.26, M.grass, 0, 0, 56, 64)), box(100, 0.2, 7, M.path, 0, 0, 22), box(8, 0.2, 14, M.path, 0, 0, 90));
  g.add(shrubs(around(detail.low ? 14 : 34, 23.2, 0, 56).map(([x, z]) => [x, z, 0.9]), { flowers: '#e0962f', seed: 3 }));
  g.add(shrubs([-1, 1].flatMap((s) => along(detail.low ? 5 : 12, [s * 12, 17], [s * 48, 17])).map(([x, z]) => [x, z, 1.1]), { flowers: '#c9416b', seed: 6 }));
  g.add(trees(around(10, 36, 0, 56, 0.3).filter(([x, z]) => z > 30 && Math.abs(x) > 8 && z < 86), { kind: 'ashoka', seed: 8 }));
  g.add(lampPosts(around(8, 31, 0, 56, 0.2), { h: 4.4 }));
}
