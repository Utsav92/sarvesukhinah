import * as THREE from 'three';
import { M, mat, box, cyl, at, mown } from '../helpers.js';
import { mergeByMaterial } from '../parts/components.js';
import { urn } from '../parts/sculpture.js';
import { detail } from '../detail.js';
import { trees, shrubs, fountains, lampPosts, along, around } from '../parts/realism.js';
import { estate, flagMast } from '../parts/civic.js';
import { LK, BUFF, LIGHT, facetAt } from '../monuments/vidhan-bhavan-lucknow.js';

// Vidhan Bhavan, Lucknow, finer detail. From photographs: the state emblem (two fish and a bow,
// here a gilt roundel) on a tablet over the middle arch; urns on the parapet of the frontispiece;
// the national flag on a mast before the steps. Dimensions follow js/monuments/vidhan-bhavan-lucknow.js (LK).
function architecture(f) {
  const d = new THREE.Group(), { CZ, CH } = LK, fz = CZ + 6 + 6, top = CH + 3.2 + 2;
  d.add(box(7, 2.4, 0.7, BUFF, 0, top - 0.1, fz - 0.4), box(7.6, 0.25, 0.9, LIGHT, 0, top + 2.3, fz - 0.4));
  d.add(cyl(0.95, 0.95, 0.16, M.gild, 0, 0, 0, 24).rotateX(Math.PI / 2).translateY(fz + 0.05).translateZ(-(top + 1.15)));
  for (const x of [-12, -6, 6, 12]) d.add(at(urn(1.5, LIGHT), x, top - 0.1, fz - 0.4));
  f.add(mergeByMaterial(d));
}

// The setting: the lawns inside the crescent with their round fountain basins and beds, the drive
// sweeping in from the two gates on Vidhan Sabha Marg, the iron railing between sandstone piers,
// royal palms by the steps and old neem and mango round the building.
export function addDetails(f, g) {
  architecture(f);
  const { CZ } = LK, KERB = mat('#d9cdb4', 0.85), end = facetAt(1, LK.N - 1);
  estate(g, { w: 300, back: -70, road: 112, gates: [-60, 60], court: [70, 16, CZ + 30], pier: BUFF, cap: LIGHT, kinds: ['neem', 'mango', 'neem'], seed: 21,
    clear: [[-end.ex - 22, end.ex + 22, -50, end.ez + 12], [-40, 40, 40, 100]] });
  // The half-round lawn in the hollow of the crescent, a fountain basin either side of the axis.
  g.add(box(end.ex * 2 - 20, 0.2, 7, M.path, 0, 0, CZ + 41));
  for (const s of [-1, 1]) {
    g.add(cyl(8, 8, 0.5, KERB, s * 34, 0, 76, 36), cyl(7.4, 7.4, 0.56, M.water, s * 34, 0, 76, 36));
    g.add(fountains([[s * 34, 76], ...around(6, 3.4, s * 34, 76)], { y: 0.56, h: 3 }));
    g.add(shrubs(around(detail.low ? 10 : 22, 10.5, s * 34, 76).map(([x, z]) => [x, z, 1]), { flowers: '#d8442f', seed: 5 + s }));
  }
  g.add(mown(cyl(13, 13, 0.24, M.grass, 0, 0, 78, 48)), at(flagMast(22, LIGHT), 0, 0.24, 78));
  g.add(trees([-1, 1].flatMap((s) => along(5, [s * 17, CZ + 46], [s * 17, 100])), { kind: 'palm', seed: 4 }));
  g.add(trees([-1, 1].flatMap((s) => along(6, [s * 50, 56], [s * 110, 96])), { kind: 'ashoka', seed: 9 }));
  g.add(lampPosts([-1, 1].flatMap((s) => along(6, [s * 12, CZ + 38], [s * (end.ex - 14), CZ + 38])), { h: 4.6 }));
}
