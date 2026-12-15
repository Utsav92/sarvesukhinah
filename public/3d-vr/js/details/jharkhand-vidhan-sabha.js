import { M, mat, box, cyl, at, mown } from '../helpers.js';
import { detail } from '../detail.js';
import { trees, shrubs, lampPosts, fountains, scatter, along, around } from '../parts/realism.js';
import { estate, flagMast } from '../parts/civic.js';
import { JH, WHITE, TRIM } from '../monuments/jharkhand-vidhan-sabha.js';

// The Jharkhand Vidhan Sabha, setting: the wide paved approach up the axis with a round fountain
// basin, the flag, lawns in the hollows of the front wings, the boundary railing and the road,
// and sal and mango on the open plateau of Kute.
export function addDetails(f, g) {
  const { R, AR } = JH, KERB = mat('#d6d0c4', 0.85);
  estate(g, { w: 340, back: -130, road: 170, gates: [0], pier: WHITE, cap: TRIM, kinds: ['sal', 'mango', 'sal'], seed: 109, clear: [[-AR - 22, AR + 22, -AR - 16, AR + 16], [-22, 22, AR, 170]] });
  g.add(box(16, 0.2, 170 - R - 6, M.path, 0, 0, (170 + R + 6) / 2), cyl(15, 15, 0.21, M.path, 0, 0, 96, 48), cyl(8, 8, 0.5, KERB, 0, 0, 96, 36), cyl(7.4, 7.4, 0.56, M.water, 0, 0, 96, 36));
  g.add(fountains([[0, 96], ...around(6, 3.6, 0, 96)], { y: 0.56, h: 3.6 }), at(flagMast(24, TRIM), -14, 0.2, 124));
  for (const s of [-1, 1]) {
    g.add(mown(cyl(16, 16, 0.24, M.grass, s * 42, 0, 30, 40)));
    g.add(shrubs(around(detail.low ? 10 : 22, 17, s * 42, 30).map(([x, z]) => [x, z, 0.9]), { flowers: '#d8442f', seed: 4 + s }));
    g.add(trees(along(6, [s * 12, 60], [s * 12, 160]).filter(([, z]) => Math.abs(z - 96) > 18), { kind: 'ashoka', seed: 7 + s }));
  }
  g.add(trees(scatter(detail.low ? 14 : 26, [-150, 150, -124, -84], { seed: 15, gap: 14 }), { kind: 'sal', seed: 15 }));
  g.add(lampPosts([...[-1, 1].flatMap((s) => along(6, [s * 9.6, 44], [s * 9.6, 160])), ...around(6, 17, 0, 96, 0.26)], { h: 5 }));
}
