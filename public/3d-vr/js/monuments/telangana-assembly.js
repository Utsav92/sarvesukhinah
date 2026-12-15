import * as THREE from 'three';
import { part } from '../anatomy.js';
import { M, mat, box, cyl, at, onFace, FACES, guldasta, finial } from '../helpers.js';
import { mergeByMaterial, chhajja, chhajjaRing, jali, lotusDome, mughalChhatri, jharokha, merlons, windowFrame } from '../parts/components.js';
import { arcadeSkin, cellRow } from '../parts/mughal.js';
import { steps } from '../parts/doorways.js';
import { framedWindows, faceSpots, rendered } from '../parts/civic.js';
import { addDetails } from '../details/telangana-assembly.js';
import { detail } from '../detail.js';

// The old Assembly building in the Public Gardens, Hyderabad: the Town Hall begun in 1905 for the
// fortieth birthday of the sixth Nizam, Mir Mahbub Ali Khan, and finished in 1913; from March 2026
// the chamber of the Telangana Legislative Council. After photographs from the garden side: all
// white, in a mixture of Rajasthani and Persian forms. Two storeys of pointed arcades under deep
// eaves run about 100 m between corner pavilions, each crowned by a domed kiosk among slender
// turrets. In the middle a porch of three tall arches stands forward between eight-sided
// turrets, and behind it rises the tower: a square stage, an eight-sided stage with a window in
// each face, a ring of small kiosks and a great ribbed dome on a lotus, its finial about 38 m up
// (estimated from the storeys; no measured drawings were found).
// The front faces +z. Shared with the detail file through TG.
export const TG = { W: 100, D: 34, G: 6.6, T: 13.4, vd: 2.6, PW: 13, PH: 17, CW: 27, CP: 8, TW: 16 };
export const WHITE = rendered('#f1efe8'), TRIM = mat('#fbfaf4', 0.75), ROOF = mat('#b0ab9f', 0.95);

// One stretch of the outer wall, len long, its verandahs' face at z = 0: pointed arches on both
// floors, a pierced parapet to the upper verandah, an eave over each floor and merlons on top.
function skin(len, fill = 'room') {
  const { G, T, vd } = TG, g = new THREE.Group(), n = Math.max(1, Math.round(len / 3.8)), p = len / n;
  g.add(arcadeSkin(len, G, cellRow(n, p, 0.5, p - 1.5, 5.4), vd, WHITE, { trim: TRIM, fill, ring: !detail.low }));
  g.add(at(arcadeSkin(len, T - G, cellRow(n, p, 1.1, p - 1.7, 5), vd, WHITE, { trim: TRIM, fill, ring: !detail.low }), 0, G, 0));
  g.add(box(len, 0.9, 0.14, jali(TRIM), 0, G + 0.2, vd - 0.35));
  for (const y of [G, T]) g.add(at(chhajja(len, 1.4, 0.45, 0.14, TRIM), 0, y + 0.3, vd + 0.02));
  g.add(box(len, 0.7, 0.4, WHITE, 0, T + 0.3, vd - 0.3), at(merlons(len - 0.4, 0.7, 0.9, 0.3, TRIM), 0, T + 1, vd - 0.3));
  return mergeByMaterial(g);
}

// A corner pavilion: three arches a floor on each outward face, a kiosk and four turrets on top.
function pavilion() {
  const { G, PW, PH } = TG, g = new THREE.Group();
  g.add(box(PW - 1.6, PH, PW - 1.6, WHITE));
  for (const a of FACES) {
    g.add(onFace(arcadeSkin(PW, PH, [...cellRow(3, 3.8, 0.5, 2.3, 5.2), ...cellRow(3, 3.8, G + 1.1, 2.1, 4.8), ...cellRow(3, 3.8, 13.6, 1.5, 2.6)].map((c) => [...c, 'jali']), 0.8, WHITE, { trim: TRIM }), a, PW / 2 - 0.8));
    for (const y of [G, PH]) g.add(onFace(at(chhajja(PW + 0.4, 1.4, 0.45, 0.14, TRIM), 0, y + 0.3, 0), a, PW / 2 + 0.02));
    g.add(onFace(at(merlons(PW - 0.6, 0.7, 0.9, 0.3, TRIM), 0, PH + 1.3, 0), a, PW / 2 - 0.4));
  }
  g.add(box(PW - 0.5, 1, PW - 0.5, WHITE, 0, PH + 0.3, 0), at(mughalChhatri(3, 8.6, WHITE, { domeM: TRIM, crescent: false, finialM: M.gild }), 0, PH + 1.3, 0));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(at(guldasta(4.4, 0.42, TRIM), x * (PW / 2 - 0.7), PH + 1.3, z * (PW / 2 - 0.7)));
  return mergeByMaterial(g);
}

export function buildTelanganaAssembly() {
  const g = new THREE.Group(), f = new THREE.Group(), { W, D, G, T, vd, PW, CW, CP, TW } = TG;
  g.add(f);
  const hx = W / 2, hz = D / 2, px = hx - PW / 2 + 1, pz = hz - PW / 2 + 1;

  /* The body: two storeys of rooms behind the verandahs, and windows to the back. */
  f.add(part('hall', box(W - 2 * vd, T, D - 2 * vd, WHITE), box(W - 2 * vd - 1, 0.3, D - 2 * vd - 1, ROOF, 0, T + 0.1, 0)));
  const x0 = CW / 2, x1 = px - PW / 2;
  for (const s of [-1, 1]) {
    f.add(part('arcade', at(skin(x1 - x0), s * (x0 + x1) / 2, 0, hz - vd), onFace(skin(2 * (pz - PW / 2)), s * Math.PI / 2, hx - vd)));
    for (const z of [-1, 1]) f.add(part('pavilion', at(pavilion(), s * px, 0, z * pz)));
    // A small kiosk on the parapet midway along each stretch of the front.
    f.add(at(mergeByMaterial(mughalChhatri(1.5, 4.6, WHITE, { domeM: TRIM, crescent: false })), s * (x0 + x1) / 2, T + 1, hz - 1.4));
  }
  f.add(onFace(skin(2 * x1, 'jali'), Math.PI, hz - vd));

  /* The porch: three tall pointed arches through both storeys between eight-sided turrets, with
     a row of balconied windows over them. */
  const c = new THREE.Group(), fz = hz + CP, ph = T + 3.4;
  c.add(box(CW, ph, CP + vd - 0.8, WHITE, 0, 0, hz + (CP - vd) / 2 - 2), at(arcadeSkin(CW - 4.4, ph, [...cellRow(3, 7.2, 0, 5, 10.6).map((q) => [...q, 'room'])], 2.4, WHITE, { trim: TRIM }), 0, 0, fz - 2.4));
  for (const x of [-7.2, 0, 7.2]) c.add(at(jharokha(3, 3.2, WHITE, { roof: 'dome', trim: TRIM, roofM: TRIM }), x, 12.2, fz + 0.02));
  c.add(at(chhajja(CW + 0.6, 1.7, 0.5, 0.16, TRIM), 0, ph + 0.3, fz + 0.02), box(CW, 0.8, 0.5, WHITE, 0, ph + 0.3, fz - 0.4), at(merlons(CW - 0.4, 0.8, 1, 0.3, TRIM), 0, ph + 1.1, fz - 0.4));
  for (const s of [-1, 1]) {
    const t = cyl(2, 2.2, ph + 2.4, WHITE, s * (CW / 2 - 0.2), 0, fz - 0.6, 8);
    t.rotation.y = Math.PI / 8;
    c.add(t, at(mughalChhatri(2, 6, WHITE, { domeM: TRIM, crescent: false }), s * (CW / 2 - 0.2), ph + 2.4, fz - 0.6));
    for (const y of [G, T, ph + 0.2]) c.add(cyl(2.45, 2.45, 0.32, TRIM, s * (CW / 2 - 0.2), y, fz - 0.6, 8));
  }
  c.add(part('steps', at(steps(21, 1.2, 6, TRIM, 0.42), 0, 0, fz)));
  f.add(part('portico', mergeByMaterial(c)));

  /* The tower: a square stage over the middle of the building, an eight-sided stage, a ring of
     kiosks and the great ribbed dome on its lotus. */
  const t = new THREE.Group(), y0 = T + 0.3, sq = 5, oc = 6.4, R = 6.3;
  t.add(box(TW, sq, TW, WHITE));
  for (const a of FACES) {
    t.add(onFace(at(windowFrame(2, 3.2, TRIM, { screen: jali(TRIM), frame: 0.25 }), 0, 0.9, 0), a, TW / 2 + 0.02), onFace(at(chhajja(TW + 0.4, 1.4, 0.45, 0.14, TRIM), 0, sq + 0.3, 0), a, TW / 2 + 0.02));
    for (const x of [-5, 5]) t.add(onFace(at(windowFrame(1.4, 2.6, TRIM, { screen: jali(TRIM), frame: 0.2 }), x, 1.2, 0), a, TW / 2 + 0.02));
  }
  t.add(box(TW - 0.6, 0.9, TW - 0.6, WHITE, 0, sq + 0.3, 0));
  for (const x of [-1, 1]) for (const z of [-1, 1]) t.add(at(mughalChhatri(1.9, 5.6, WHITE, { domeM: TRIM, crescent: false }), x * (TW / 2 - 2), sq + 1.2, z * (TW / 2 - 2)));
  const drum = cyl(R + 0.2, R + 0.5, oc, WHITE, 0, sq + 1.2, 0, 8);
  drum.rotation.y = Math.PI / 8;
  t.add(drum, chhajjaRing(R + 0.3, R + 1.9, sq + 1.2 + oc + 0.3, 0.5, 0.14, TRIM, 48), cyl(R + 0.1, R + 0.1, 0.9, WHITE, 0, sq + 1.2 + oc, 0, 32));
  for (let k = 0; k < 8; k++) t.add(onFace(at(windowFrame(1.9, 4, TRIM, { screen: jali(TRIM), frame: 0.25 }), 0, sq + 2.2, 0), (k / 8) * Math.PI * 2, (R + 0.35) * Math.cos(Math.PI / 8) + 0.02));
  const dy = sq + 1.2 + oc + 0.9;
  t.add(part('dome', at(lotusDome(R, TRIM, { ribs: 24, petals: 24 }), 0, dy, 0)), at(finial(3.4, M.gild), 0, dy + R * 1.82, 0));
  f.add(part('tower', at(mergeByMaterial(t), 0, y0, 2)));

  // Windows on the back wall of the body, seen through the verandah arches at the rear.
  f.add(framedWindows(faceSpots(W - 2 * vd, D - 2 * vd, [1.6, G + 1.6], { pitch: 3.8, faces: ['back'] }), 1.3, 3, TRIM));

  addDetails(f, g);
  // The home view: the porch, the tower and its dome from the Public Gardens, off the axis.
  return { views: VIEWS, parts: NAMES, group: g, focus: f, view: [0.32, 0.1, 1.2], zoom: 0.6 };
}

// This monument's own names for its components (js/anatomy-ui.js): the Anatomy view lists these
// first, under the name and with the note given here, then the rest under their general terms.
const NAMES = [
  { key: 'dome', kind: 'dome', name: 'Great dome', note: 'Ribbed, on a lotus, over the tower. Its finial is about 38 m up, estimated from the storeys.' },
  { key: 'tower', kind: 'tower', name: 'Tower', note: 'A square stage, then an eight-sided one with a window in each face, ringed by small kiosks under the dome.' },
  { key: 'portico', kind: 'portico', name: 'Porch', note: 'Three tall arches standing forward between eight-sided turrets.', view: { pad: 1.15 } },
  { key: 'arcade', kind: 'arcade', name: 'Arcades', note: 'Two storeys of pointed arches under deep eaves, about 100 m between the corner pavilions.', view: { pad: 1.15 } },
  { key: 'pavilion', kind: 'pavilion', name: 'Corner pavilions', note: 'Each is crowned by a domed kiosk among slender turrets.', view: { pad: 1.15 } },
];

// Camera views of this monument's own, beside the standard ones (js/views.js).
const VIEWS = [
  { id: 'eye', name: 'From the gardens', pos: [13, 2.2, 78], target: [0, 15, 12], fov: 52 },
  { id: 'dome', name: 'Tower and dome', box: [-10, 13, -8, 10, 41, 12], az: 28, el: 10 },
  { id: 'porch', name: 'Porch', box: [-16, 0, 14, 16, 22, 28], az: 20, el: 6 },
  { id: 'pavilion', name: 'Corner pavilion', box: [36, 0, 4, 52, 28, 20], az: 40, el: 10 },
];
