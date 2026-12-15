import * as THREE from 'three';
import { part } from '../anatomy.js';
import { M, mat, box, cyl, at, mown } from '../helpers.js';
import { mergeByMaterial, gableRoof } from '../parts/components.js';
import { statue } from '../parts/sculpture.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, along, around } from '../parts/realism.js';
import { estate, flagMast } from '../parts/civic.js';
import { KL, WHITE, TILE } from '../monuments/kerala-niyamasabha.js';

// Niyamasabha Mandiram, finer detail and setting. From photographs: the gilt seal of Kerala on a
// round copper plate in the middle of the west front; the entrance gate on the road, two stepped
// pylons banded in black and red under a tiled gable; the statue on the forecourt at the foot of
// the steps; lawns with coconut palms either side, and the rain trees of Palayam behind.
function gate() {
  const g = new THREE.Group(), BLACK = mat('#2a2826', 0.6), RED = mat('#9a3b2c', 0.8);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 5; k++) g.add(box(5.4 - k * 0.7, 1.9, 4.2 - k * 0.5, k % 2 ? RED : BLACK, s * 8, k * 1.9, 0));
    g.add(box(2.4, 1.2, 2.4, WHITE, s * 8, 9.5, 0));
  }
  g.add(box(22, 1, 3, WHITE, 0, 10.7, 0), at(gableRoof(7, 25, 3.2, TILE, { axis: 'x' }), 0, 11.7, 0));
  return mergeByMaterial(g);
}

export function addDetails(f, g) {
  const { P, W, H } = KL, hw = W / 2, BRONZE = mat('#3d3228', 0.45, 0.6), GRANITE = mat('#6b6660', 0.6), z1 = hw + 28;
  f.add(part('seal', cyl(3, 3, 0.24, M.gild, 0, 0, 0, 40).rotateX(Math.PI / 2).translateY(hw - 3.86).translateZ(-(P + H - 5.5))));
  estate(g, { w: 300, back: -110, road: 176, gates: [0], court: [150, 18, z1 + 10], pier: WHITE, kinds: ['banyan', 'palm', 'banyan'], seed: 83, clear: [[-hw - 16, hw + 16, -hw - 16, z1 + 22], [-16, 16, z1, 176]] });
  g.add(at(gate(), 0, 0.2, 172.6));
  g.add(mown(cyl(7, 7, 0.26, M.grass, 0, 0, z1 + 38, 32)), at(statue(6, BRONZE, 'leader', GRANITE), 0, 0.26, z1 + 38));
  g.add(shrubs(around(detail.low ? 10 : 20, 5.8, 0, z1 + 38).map(([x, z]) => [x, z, 0.9]), { flowers: '#d8442f', seed: 3 }));
  g.add(at(flagMast(20, WHITE), -30, 0.2, z1 + 24));
  for (const s of [-1, 1]) {
    g.add(shrubs(along(detail.low ? 9 : 20, [s * 10, z1 + 26], [s * 10, 166]).map(([x, z]) => [x, z, 1]), { seed: 5 + s }));
    g.add(trees(along(8, [s * 22, z1 + 26], [s * 22, 164]), { kind: 'palm', seed: 7 + s }));
  }
  g.add(lampPosts([-1, 1].flatMap((s) => [...along(6, [s * 6, z1 + 24], [s * 6, 164]), ...along(5, [s * 24, z1 + 3], [s * 70, z1 + 3])]), { h: 5 }));
}
