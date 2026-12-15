import * as THREE from 'three';
import { part } from '../anatomy.js';
import { M, mat, box, at, mown } from '../helpers.js';
import { mergeByMaterial, railing } from '../parts/components.js';
import { pediment } from '../parts/colonial.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, scatter, along } from '../parts/realism.js';
import { mountainRing } from '../parts/terrain.js';
import { flagMast } from '../parts/civic.js';
import { TV, WHITE, TRIM, GREEN } from '../monuments/tapovan-vidhan-sabha.js';

// The Vidhan Sabha at Tapovan, setting: the paved forecourt between the wings, lawns and beds
// before it, the gate on the road (piers and a pediment under a small green roof), the railing,
// pines and deodars on the slopes about, and to the north the snow wall of the Dhauladhar.
function gate() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) g.add(box(1.6, 5.4, 1.6, WHITE, s * 4.6, 0, 0), box(1.6, 3.4, 1.6, WHITE, s * 8.2, 0, 0));
  g.add(box(11.4, 0.7, 2, TRIM, 0, 5.4, 0), at(pediment(11.6, 2.6, 2, WHITE, TRIM), 0, 6.4, -1), box(12.4, 0.2, 2.6, GREEN, 0, 6.1, 0));
  return mergeByMaterial(g);
}

export function addDetails(f, g) {
  const { W, EL, D } = TV, IRON = mat('#2b2e2c', 0.6, 0.5), z0 = EL - D / 2, rz = z0 + 44;
  g.add(mown(box(300, 0.15, 280, M.grass, 0, 0, 0)), box(W - 30, 0.2, z0 - 4, M.path, 0, 0, z0 / 2 + 6), box(9, 0.2, rz - z0 + 6, M.path, 0, 0, (rz + z0) / 2), box(300, 0.2, 10, M.asphalt, 0, 0, rz + 8));
  g.add(part('gateway', at(gate(), 0, 0.2, rz)));
  for (const [x0, x1] of [[-120, -9.4], [9.4, 120]]) g.add(at(railing(x1 - x0, 1.6, 0.1, IRON, 2.8), (x0 + x1) / 2, 0.5, rz), box(x1 - x0, 0.5, 0.5, WHITE, (x0 + x1) / 2, 0, rz));
  g.add(at(flagMast(16, TRIM), -12, 0.2, z0 + 12));
  g.add(shrubs([-1, 1].flatMap((s) => along(detail.low ? 8 : 18, [s * 7, z0 + 6], [s * 7, rz - 6])).map(([x, z]) => [x, z, 0.9]), { flowers: '#e0962f', seed: 3 }));
  g.add(trees([-1, 1].flatMap((s) => along(5, [s * 26, z0 + 10], [s * 60, rz - 8])), { kind: 'cypress', seed: 5 }));
  g.add(trees(scatter(detail.low ? 40 : 70, [-145, 145, -135, rz - 6], { seed: 9, gap: 11, avoid: [[-W / 2 - 8, W / 2 + 8, -40, rz]] }), { kind: 'deodar', seed: 9 }));
  g.add(trees(scatter(detail.low ? 14 : 24, [-145, 145, rz + 16, rz + 90], { seed: 13, gap: 12 }), { kind: 'fir', seed: 13 }));
  g.add(lampPosts([-1, 1].flatMap((s) => along(4, [s * 5.6, z0 + 8], [s * 5.6, rz - 8])), { h: 4.2 }));
  // The Dhauladhar: a high snow range to the north (behind the building), lower hills round the rest.
  g.add(mountainRing({ inner: 760, outer: 1500, h: 620, vary: 220, size: 4400, cz: 200, snow: 430, sharp: 0.5, rock: ['#6f6c66', '#7c7870', '#5f5c57'], cover: '#4f6a3c', steep: 0.74 }));
}
