import * as THREE from 'three';

// Camera views: beside the home view (the monument's best-known photograph) every monument has its
// four elevations, a corner view and a plan from above, worked out from the box the home view
// frames (js/framing.js), or the builder's `subject` ([x0, y0, z0, x1, y1, z1]) where the home view
// frames more than the monument itself (the Qutub Minar's takes in a cupola on the lawn). A builder can add views of its own, or rename a standard one, by
// returning `views`: a list of
//   { id, name, pos: [x, y, z], target: [x, y, z], fov }     a camera placed by hand;
//   { id, name, az, el, fov, target, box }                   a direction (degrees: az from +z
//       towards +x, el above the horizon), framing `box` ([x0, y0, z0, x1, y1, z1]; the
//       monument's own if left out);
//   { id, name, part: 'dome', az, el, pad, all, nth }        a close-up of a component
//       (js/anatomy.js): the nearest of several, or the nth as built, or with all: true, all of
//       them together.
// A view whose id matches a standard one replaces it.
//
// The elevations and the plan are taken through a long lens from far off, so that the far side of
// a building is drawn almost as large as the near side and its proportions read as in a measured
// drawing. Where scenery stands in the way (a hill, a gate, a forest), the camera rises to see over
// it, or failing that comes in close with the home lens.
export const HOME_FOV = 38, LONG_FOV = 12;
const RAD = Math.PI / 180, Y = new THREE.Vector3(0, 1, 0);

// The direction a monument's front faces, as an angle from +z towards +x: the builder's `front`
// (degrees) if it gives one, otherwise its home view turned to the nearest quarter.
export function frontOf(r) {
  if (typeof r.front === 'number') return r.front * RAD;
  const v = r.view || [0.9, 0.34, 1.25];
  return Math.round(Math.atan2(v[0], v[2]) / (Math.PI / 2)) * (Math.PI / 2);
}

export const dirOf = (az, el) => new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));

// How far back along `dir` from the centre of `box` a camera must stand to hold the whole box,
// with a margin (`pad`).
export function fitDistance(box, dir, fov, aspect, pad = 1.12) {
  const c = box.getCenter(new THREE.Vector3());
  const right = new THREE.Vector3().crossVectors(Y, dir);
  if (right.lengthSq() < 1e-6) right.set(1, 0, 0);
  right.normalize();
  const up = new THREE.Vector3().crossVectors(dir, right), p = new THREE.Vector3();
  let w = 0, h = 0, front = 0;
  for (let k = 0; k < 8; k++) {
    p.set(k & 1 ? box.max.x : box.min.x, k & 2 ? box.max.y : box.min.y, k & 4 ? box.max.z : box.min.z).sub(c);
    w = Math.max(w, Math.abs(p.dot(right)));
    h = Math.max(h, Math.abs(p.dot(up)));
    front = Math.max(front, p.dot(dir));
  }
  const tv = Math.tan((fov * RAD) / 2), th = tv * aspect;
  return Math.max(h / tv, w / th) * pad + front;
}

// The views every monument has, in the order of the view bar.
export function standardViews(r) {
  const f = frontOf(r) / RAD;
  return [
    { id: 'home', name: 'Classic' },
    { id: 'front', name: 'Front', az: f, el: 1, fov: LONG_FOV },
    { id: 'right', name: 'Right', az: f + 90, el: 1, fov: LONG_FOV },
    { id: 'back', name: 'Back', az: f + 180, el: 1, fov: LONG_FOV },
    { id: 'left', name: 'Left', az: f - 90, el: 1, fov: LONG_FOV },
    { id: 'corner', name: 'Corner', az: f + 45, el: 24 },
    { id: 'aerial', name: 'Aerial', az: f, el: 86, fov: LONG_FOV },
  ];
}

// The standard views with the builder's own: one with a standard id replaces it in place.
export function viewsFor(r) {
  const list = standardViews(r);
  for (const v of r.views || []) {
    const k = list.findIndex((s) => s.id === v.id);
    if (k >= 0) list[k] = { ...list[k], ...v };
    else list.push(v);
  }
  return list;
}

const boxFrom = (a) => new THREE.Box3(new THREE.Vector3(a[0], a[1], a[2]), new THREE.Vector3(a[3], a[4], a[5]));
// The box round every instance of a component, or (given a direction, and the point directions
// are measured from) round the instance that stands furthest that way: the one facing the camera.
export function partBox(parts, key, towards = null, origin = null, nth = null) {
  const list = parts && parts.boxes.get(key);
  if (!list || !list.length) return null;
  if (nth !== null && list[nth]) return list[nth];
  if (!towards) return list.reduce((u, b) => u.union(b), new THREE.Box3());
  const c = new THREE.Vector3(), side = (b) => b.getCenter(c).sub(origin).dot(towards);
  return list.reduce((best, b) => (side(b) > side(best) ? b : best));
}

// Where a view puts the camera: { pos, target, fov }. `ctx` holds the built monument (r), its home
// view (home), the canvas's aspect, and `towards`: the level direction from the monument to the
// camera now, which settles which of several like components a close-up goes to (the nearest) and
// which side a component on the monument's axis is seen from (the side the camera is on); and
// `clear(from, dir)`: how far a ray from a point of the monument runs before it meets scenery.
export function resolveView(v, { r, home, aspect, towards, clear }) {
  if (v.id === 'home') return { pos: home.pos.clone(), target: home.target.clone(), fov: HOME_FOV };
  if (v.pos) return { pos: new THREE.Vector3(...v.pos), target: new THREE.Vector3(...v.target), fov: v.fov || HOME_FOV };
  let box = v.box ? boxFrom(v.box) : r.subject, az = v.az === undefined ? frontOf(r) : v.az * RAD;
  if (v.part) {
    const centre = r.subject.getCenter(new THREE.Vector3()), facing = v.az === undefined ? towards : dirOf(az, 0);
    box = partBox(r.anatomy, v.part, v.all ? null : facing, centre, v.nth === undefined ? null : v.nth) || box;
    if (v.az === undefined) {
      // A component off the monument's axis is seen from outside it; one on the axis, from where
      // the camera already is.
      const out = box.getCenter(new THREE.Vector3()).sub(centre).setY(0), size = r.subject.getSize(new THREE.Vector3());
      const d = out.length() > 0.12 * Math.hypot(size.x, size.z) && !v.all ? out : towards;
      az = Math.atan2(d.x, d.z);
    }
  }
  const el0 = v.el === undefined ? 12 : v.el, pad = v.pad || (v.part ? 1.8 : 1.12), fov = v.fov || HOME_FOV;
  const target = v.target ? new THREE.Vector3(...v.target) : box.getCenter(new THREE.Vector3());
  const place = (el, lens) => {
    const dir = dirOf(az, el * RAD), dist = fitDistance(box, dir, lens, aspect, pad);
    return { dir, dist, pos: target.clone().addScaledVector(dir, dist), target, fov: lens };
  };
  const first = place(el0, fov);
  // A close-up, or a view the builder framed itself, is taken as asked.
  if (v.part || v.box || !clear) return first;
  // Scenery in the way (a gate, a wing, a hill): the camera rises until it sees over it, keeping
  // its lens; failing that, it comes in close with the home lens, from a little above.
  const low = target.clone().setY(box.min.y + (box.max.y - box.min.y) * 0.3);
  for (let el = el0; el <= Math.max(el0, 33); el += 5) {
    const c = place(el, fov);
    if (clear(target, c.dir) > c.dist && clear(low, c.pos.clone().sub(low).normalize()) > c.pos.distanceTo(low)) return c;
  }
  return fov < HOME_FOV ? place(Math.max(el0, 14), HOME_FOV) : first;
}

// A flight from one camera to another: the camera swings round the point it looks at instead of
// cutting straight across (which would pass through the building on the way from front to back),
// and the lens changes with the distance so the subject keeps its size on screen meanwhile.
export function flight(from, to) {
  const s0 = new THREE.Spherical().setFromVector3(from.pos.clone().sub(from.target));
  const s1 = new THREE.Spherical().setFromVector3(to.pos.clone().sub(to.target));
  // The short way round.
  let dTheta = s1.theta - s0.theta;
  dTheta -= Math.round(dTheta / (2 * Math.PI)) * 2 * Math.PI;
  const size0 = s0.radius * Math.tan((from.fov * RAD) / 2), size1 = s1.radius * Math.tan((to.fov * RAD) / 2);
  const s = new THREE.Spherical(), target = new THREE.Vector3(), pos = new THREE.Vector3();
  // The camera at e (0 at the start, 1 at the end).
  return (e) => {
    const fov = from.fov + (to.fov - from.fov) * e;
    target.lerpVectors(from.target, to.target, e);
    s.set((size0 + (size1 - size0) * e) / Math.tan((fov * RAD) / 2), s0.phi + (s1.phi - s0.phi) * e, s0.theta + dTheta * e);
    s.makeSafe();
    pos.setFromSpherical(s).add(target);
    return { pos, target, fov };
  };
}
