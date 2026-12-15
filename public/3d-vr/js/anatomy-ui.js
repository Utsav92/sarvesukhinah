import * as THREE from 'three';
import { GLOSSARY } from './glossary.js';
import { kindOf, localOf } from './anatomy-fixes.js';
import { pickPart } from './anatomy.js';
import { partView, setPartColours } from './surface.js';

// The Anatomy view: with it on, each named component of the monument (js/anatomy.js) is tinted in
// its colour and labelled on the model, and a panel lists them. Picking one (in the panel, by its
// label, or on the model itself) tints it alone, greys the rest, flies the camera to it and opens
// its note. The page's address then names it (#taj-mahal/dome), so it can be linked to.
//
// A builder describes its components in `parts`, a list in the order of the panel:
//   { key, kind, name, note, view, anchor, colour }
// key is what the builder tagged the objects with, kind an entry of js/glossary.js (the general
// term, its meaning and its colour), name and note this monument's example, and view an optional
// { az, el, pad, all } for its close-up (js/views.js). anchor moves the end of its label's line,
// and colour replaces the kind's where like components stand side by side.
//
// Labels are HTML over the canvas, so their text stays sharp and can be read by a screen reader.
// Each is tied to its component by a leader line. Of several like components (four chhatris) the
// label goes to the one facing the camera; a component on the far side of the building has none
// until the camera comes round.
export function createAnatomy({ stage, canvas, camera, goView, setUrl, setAutoRotate, setShift }) {
  const $ = (id) => document.getElementById(id);
  const button = $('anatomy-toggle'), panel = $('anatomy'), list = $('a-list'), layer = $('labels'), svg = $('leaders');
  const NS = 'http://www.w3.org/2000/svg';
  let mo = null, r = null, parts = [], on = false, sel = null, hover = null, wanted = null, dirty = true;
  const last = new THREE.Matrix4(), lastProj = new THREE.Matrix4();
  const sight = new THREE.Ray(), dir = new THREE.Vector3(), hit = new THREE.Vector3(), viewBar = $('viewbar');
  const centre = new THREE.Vector3(), p = new THREE.Vector3(), toCam = new THREE.Vector3(), right = new THREE.Vector3();

  const idOf = (key) => (key && r && r.anatomy ? r.anatomy.ids.get(key) || 0 : 0);
  const tint = () => { partView.sel.value = idOf(hover || sel); };

  /* ---------- the monument's components ---------- */
  function show(monument, built) {
    mo = monument;
    r = built;
    // The builder's own list first; then whatever else was tagged by default (the shared parts tag
    // themselves: js/anatomy.js, auto), under the kind's general name, from the top down.
    const defs = r.anatomy ? [...(r.parts || [])] : [];
    if (r.anatomy) {
      const top = (key) => Math.max(...r.anatomy.boxes.get(key).map((b) => b.max.y));
      // (Under the kind that suits this monument: js/anatomy-fixes.js.)
      [...r.anatomy.boxes.keys()].filter((key) => !defs.some((d) => d.key === key)).sort((a, b) => top(b) - top(a))
        .forEach((key) => { const kind = kindOf(mo, key); if (kind && GLOSSARY[kind]) defs.push({ key, kind, name: GLOSSARY[kind].term }); });
    }
    const frame = r.subject, size = frame.getSize(new THREE.Vector3()), reach = Math.hypot(size.x, size.z) / 2;
    frame.getCenter(centre);
    parts = defs.filter((d) => r.anatomy.boxes.has(d.key) && GLOSSARY[d.kind]).map((d) => {
      const g = GLOSSARY[d.kind];
      // Where the label's line ends. A component on a face or a corner of the monument is marked
      // at its middle, and seen only from that side. One on the monument's axis (a dome, a plinth)
      // is seen from every side, and marked on its near face, wherever the camera stands. One out
      // in the grounds is marked at its middle. `anchor` moves the mark within the component's
      // box: { lift: -1 to 1 } up or down, { side: -1 to 1 } to the viewer's left or right.
      const { lift = 0, side = 0 } = d.anchor || {};
      const spots = r.anatomy.boxes.get(d.key).map((b) => {
        const at = b.getCenter(new THREE.Vector3()), half = b.getSize(new THREE.Vector3()).multiplyScalar(0.5);
        const out = at.clone().sub(centre).setY(0), far = out.length();
        const rad = half.length();
        at.y += lift * half.y;
        if (far >= reach * 1.15) return { at, out: null, half: 0, side: 0, rad, site: true };
        if (far <= reach * 0.12) return { at, out: null, half: Math.min(half.x, half.z), side, rad };
        out.normalize();
        at.addScaledVector(new THREE.Vector3(out.z, 0, -out.x), side * Math.max(half.x, half.z));
        return { at, out, half: 0, side: 0, rad };
      });
      return { ...d, g, colour: d.colour || g.colour, id: r.anatomy.ids.get(d.key), spots, label: null, line: null, dot: null, item: null, w: 0 };
    });
    // Two default tags shown as one kind here (a pot finial and a spire finial: js/anatomy-fixes.js)
    // make one entry, which counts and tints both.
    const general = new Map(), kept = [];
    for (const d of parts) {
      const plain = d.name === d.g.term && !d.note, first = plain && general.get(d.kind);
      if (first) { first.spots.push(...d.spots); first.also.push(d); continue; }
      d.also = [];
      if (plain) general.set(d.kind, d);
      kept.push(d);
    }
    parts = kept;
    endTour();
    sel = hover = null;
    button.hidden = !parts.length;
    const colours = [];
    parts.forEach((d) => { colours[d.id] = d.colour; d.also.forEach((o) => { colours[o.id] = d.colour; }); });
    setPartColours(colours);
    buildPanel();
    buildLabels();
    if (on && !parts.length) set(false);
    else apply();
    showTour();
  }

  function buildPanel() {
    $('a-name').textContent = mo.name;
    list.replaceChildren(...parts.map((d) => {
      const li = document.createElement('li'), b = document.createElement('button'), more = document.createElement('div');
      b.type = 'button';
      b.className = 'a-part';
      b.dataset.key = d.key;
      b.setAttribute('aria-expanded', 'false');
      const dot = document.createElement('span'), name = document.createElement('span'), kind = document.createElement('span');
      dot.className = 'a-dot';
      dot.style.background = d.colour;
      name.className = 'a-pn';
      name.textContent = d.name + (d.spots.length > 1 ? ` ×${d.spots.length}` : '');
      kind.className = 'a-kind';
      const local = localOf(mo, d.kind, d.g);
      kind.textContent = d.g.term === d.name ? local : d.g.term;
      b.append(dot, name, kind);
      more.className = 'a-more';
      more.hidden = true;
      const note = document.createElement('p'), def = document.createElement('p'), term = document.createElement('b');
      note.textContent = d.note || '';
      def.className = 'a-def';
      term.textContent = d.g.term + (local ? ` (${local})` : '') + ': ';
      def.append(term, d.g.def);
      more.append(...(d.note ? [note, def] : [def]));
      li.append(b, more);
      d.item = li;
      return li;
    }));
  }

  function buildLabels() {
    layer.querySelectorAll('.lbl').forEach((e) => e.remove());
    svg.replaceChildren();
    for (const d of parts) {
      d.line = document.createElementNS(NS, 'line');
      d.halo = document.createElementNS(NS, 'line');
      d.dot = document.createElementNS(NS, 'circle');
      d.halo.setAttribute('class', 'halo');
      d.line.setAttribute('stroke', d.colour);
      d.dot.setAttribute('fill', d.colour);
      d.dot.setAttribute('r', '4');
      svg.append(d.halo, d.line, d.dot);
      d.label = document.createElement('button');
      d.label.type = 'button';
      d.label.className = 'lbl';
      d.label.dataset.key = d.key;
      d.label.style.setProperty('--c', d.colour);
      d.label.textContent = d.name + (d.spots.length > 1 ? ` ×${d.spots.length}` : '');
      d.w = 0;
      layer.append(d.label);
    }
    dirty = true;
  }

  /* ---------- on, off, and the chosen component ---------- */
  function apply() {
    const live = on && parts.length > 0;
    stage.classList.toggle('is-anatomy', live);
    button.setAttribute('aria-pressed', String(live));
    panel.hidden = layer.hidden = !live;
    partView.mode.value = live ? 1 : 0;
    place();
    tint();
    for (const d of parts) {
      const open = d.key === sel;
      d.item.classList.toggle('is-sel', open);
      d.item.querySelector('.a-part').setAttribute('aria-expanded', String(open));
      d.item.querySelector('.a-more').hidden = !open;
      d.label.classList.toggle('is-sel', open);
    }
    layer.classList.toggle('has-sel', !!sel);
    dirty = true;
  }
  // Where the panel covers the left of the canvas (it does on wide screens; on phones it sits
  // below), the picture is centred in what is left, and the labels keep clear of the panel.
  let bound = 0;
  function place() {
    const live = on && parts.length > 0, over = live && getComputedStyle(panel).position === 'absolute';
    bound = over ? panel.offsetLeft + panel.offsetWidth : 0;
    setShift(bound / 2);
    dirty = true;
  }
  function set(to) {
    on = to;
    if (!on) { endTour(); sel = hover = null; setUrl(null); }
    else setAutoRotate(false);
    apply();
  }
  function select(key, fly = true) {
    const d = parts.find((x) => x.key === key);
    if (!d) return;
    if (!on) { on = true; setAutoRotate(false); }
    sel = sel === key && fly ? null : key;
    hover = null;
    apply();
    setUrl(sel);
    if (!sel) return;
    d.item.scrollIntoView({ block: 'nearest' });
    if (fly) goView({ id: `part:${key}`, part: key, ...(d.view || {}) });
  }

  /* ---------- the guided tour ---------- */
  // The camera goes from one main component to the next, each tinted alone with its note open,
  // waiting a few seconds at each unless the visitor has asked for less motion or steps by hand.
  // Its stops are the components the builder named, then the larger general ones; the small
  // repeated ones (mouldings, windows, brackets) are left to the list.
  const MINOR = new Set(['moulding', 'arch', 'window', 'pilaster', 'medallion', 'panel', 'cornice', 'balustrade', 'steps', 'chhajja', 'opening', 'doorway', 'urn', 'lamp', 'flag', 'loophole', 'sculpture', 'frieze', 'murti', 'niche', 'column', 'finial', 'kalasha', 'parapet', 'arcade', 'jali', 'tympanum', 'capital', 'entablature', 'lotus', 'hara', 'kapota', 'adhishthana', 'griva', 'guldasta', 'jharokha', 'pinnacle', 'tracery', 'oculus']);
  const STAY = 8000, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tourStart = $('tour-start'), tourBar = $('tour-bar'), tourPlay = $('tour-play'), tourCount = $('tour-count');
  let tour = null;
  function tourStops() {
    let stops = parts.filter((d) => d.note || !MINOR.has(d.kind));
    if (stops.length < 4) stops = parts.slice(0, 8);
    return stops.slice(0, 14).map((d) => d.key);
  }
  function showTour() {
    tourStart.hidden = !!tour || parts.length < 2;
    tourBar.hidden = !tour;
    if (!tour) return;
    tourCount.textContent = `${tour.i + 1} of ${tour.stops.length}`;
    $('tour-prev').disabled = tour.i === 0;
    $('tour-next').disabled = tour.i === tour.stops.length - 1;
    tourPlay.setAttribute('aria-pressed', String(tour.playing));
    tourPlay.setAttribute('aria-label', tour.playing ? 'Pause the tour' : 'Play the tour');
  }
  function wait() {
    clearTimeout(tour.timer);
    if (tour.playing) tour.timer = setTimeout(() => { if (tour.i < tour.stops.length - 1) goStop(tour.i + 1); else { tour.playing = false; showTour(); } }, STAY);
  }
  function goStop(i) {
    if (!tour || i < 0 || i >= tour.stops.length) return;
    tour.i = i;
    if (sel !== tour.stops[i]) select(tour.stops[i]);
    showTour();
    wait();
  }
  function startTour() {
    if (!parts.length) return;
    if (!on) { on = true; setAutoRotate(false); }
    tour = { stops: tourStops(), i: 0, playing: !reduce, timer: 0 };
    sel = null;
    goStop(0);
  }
  function endTour() {
    if (!tour) return;
    clearTimeout(tour.timer);
    tour = null;
    showTour();
  }
  function playTour(to) {
    if (!tour) return;
    tour.playing = to;
    showTour();
    wait();
  }
  tourStart.addEventListener('click', startTour);
  $('tour-end').addEventListener('click', endTour);
  $('tour-prev').addEventListener('click', () => { playTour(false); goStop(tour.i - 1); });
  $('tour-next').addEventListener('click', () => { playTour(false); goStop(tour.i + 1); });
  tourPlay.addEventListener('click', () => playTour(!tour.playing));

  button.addEventListener('click', () => set(!on));
  $('a-close').addEventListener('click', () => set(false));
  list.addEventListener('click', (e) => { const b = e.target.closest('.a-part'); if (b) { playTour(false); select(b.dataset.key); } });
  layer.addEventListener('click', (e) => { const b = e.target.closest('.lbl'); if (b) select(b.dataset.key); });
  // Resting the pointer on a name shows where the component is before it is chosen.
  for (const [el, q] of [[list, '.a-part'], [layer, '.lbl']]) {
    el.addEventListener('pointerover', (e) => { const b = e.target.closest(q); if (b && e.pointerType === 'mouse') { hover = b.dataset.key; tint(); } });
    el.addEventListener('pointerout', (e) => { if (e.target.closest(q) && hover) { hover = null; tint(); } });
  }
  // A click on the model (not a drag) picks the component under it.
  const ray = new THREE.Raycaster(), down = { x: 0, y: 0, t: 0 };
  canvas.addEventListener('pointerdown', (e) => { down.x = e.clientX; down.y = e.clientY; down.t = performance.now(); });
  canvas.addEventListener('pointerup', (e) => {
    if (!on || !r || !r.anatomy || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5 || performance.now() - down.t > 500) return;
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1), camera);
    const hit = pickPart(r.anatomy, ray), owner = hit && parts.find((d) => d.key === hit || d.also.some((o) => o.key === hit)), key = owner && owner.key;
    if (key) { if (key !== sel) select(key); } else if (sel) { sel = null; apply(); setUrl(null); }
  });

  /* ---------- labels ---------- */
  // Called after each frame is drawn: places the labels if the camera has moved.
  function frame() {
    if (!on || !parts.length) return;
    if (!dirty && last.equals(camera.matrixWorld) && lastProj.equals(camera.projectionMatrix)) return;
    last.copy(camera.matrixWorld);
    lastProj.copy(camera.projectionMatrix);
    dirty = false;
    const W = canvas.clientWidth, H = canvas.clientHeight;
    layer.style.width = `${W}px`;
    layer.style.height = `${H}px`;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const narrow = W < 560;
    const cx = (p.copy(centre).project(camera).x * 0.5 + 0.5) * W;
    toCam.copy(camera.position).sub(centre).setY(0).normalize();
    right.set(toCam.z, 0, -toCam.x);
    // Pixels per metre at a metre's distance.
    const scale = H / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const shown = [];
    for (const d of parts) {
      // The instance that faces the camera most squarely, among those on screen.
      let best = null;
      for (const s of d.spots) {
        const facing = s.out ? s.out.dot(toCam) : 1;
        if (facing < -0.15) continue;
        p.copy(s.at);
        if (s.half) p.addScaledVector(toCam, s.half).addScaledVector(right, s.side * s.half);
        p.project(camera);
        if (p.z > 1 || Math.abs(p.x) > 0.96 || Math.abs(p.y) > 0.94) continue;
        const x = (p.x * 0.5 + 0.5) * W, y = (-p.y * 0.5 + 0.5) * H;
        // Not one under the panel, nor one out in the grounds with the monument in front of it.
        if (x < bound + 8) continue;
        // Nor one too small to make out from here (unless it is the one chosen).
        if (d.key !== sel && (s.rad / s.at.distanceTo(camera.position)) * scale < 7) continue;
        if (s.site && sight.set(camera.position, dir.copy(s.at).sub(camera.position).normalize()).intersectBox(r.subject, hit) && hit.distanceTo(camera.position) < s.at.distanceTo(camera.position)) continue;
        if (!best || facing > best.facing) best = { facing, x, y };
      }
      // On a narrow screen only the chosen component is named; the rest keep their dots.
      const named = best && (!narrow || d.key === sel);
      d.label.hidden = !named;
      d.line.style.display = d.halo.style.display = named ? '' : 'none';
      d.dot.style.display = best ? '' : 'none';
      if (!best) continue;
      d.dot.setAttribute('cx', best.x);
      d.dot.setAttribute('cy', best.y);
      if (!named) continue;
      if (!d.w) d.w = d.label.offsetWidth;
      shown.push({ d, x: best.x, y: best.y, left: Math.abs(best.x - cx) < 14 ? shown.length % 2 === 0 : best.x < cx });
    }
    // Two columns, one each side of the monument: the labels keep the height of their components
    // where they can, and are spread apart where they would overlap.
    for (const left of [true, false]) {
      const col = shown.filter((s) => s.left === left).sort((a, b) => a.y - b.y);
      if (!col.length) continue;
      // The right-hand column stops above the view bar, where that lies over the canvas.
      const wide = Math.max(...col.map((s) => s.d.w)), gap = 28, top = 62;
      const bottom = !left && getComputedStyle(viewBar).position === 'absolute' ? viewBar.offsetTop - 16 : H - 18;
      const edge = left
        ? Math.max(bound + wide + 10, Math.min(...col.map((s) => s.x)) - 44)
        : Math.min(W - wide - 10, Math.max(...col.map((s) => s.x)) + 44);
      let y = top;
      for (const s of col) { s.ly = Math.max(s.y, y); y = s.ly + gap; }
      let over = col[col.length - 1].ly - bottom;
      for (let k = col.length - 1; k >= 0 && over > 0; k--) {
        col[k].ly -= over;
        if (k > 0) over = col[k - 1].ly + gap - col[k].ly;
      }
      for (const s of col) {
        const x = left ? edge - s.d.w : edge;
        s.d.label.style.transform = `translate(${Math.round(x)}px, ${Math.round(s.ly - 12)}px)`;
        for (const l of [s.d.halo, s.d.line]) {
          l.setAttribute('x1', left ? edge + 3 : edge - 3);
          l.setAttribute('y1', s.ly);
          l.setAttribute('x2', s.x);
          l.setAttribute('y2', s.y);
        }
      }
    }
  }
  new ResizeObserver(place).observe(canvas);

  return {
    show, frame,
    // The tour, for the keyboard and for a drag on the model: ← and → step through it, the space
    // bar plays and pauses, and taking hold of the model pauses it. True if the key was the tour's.
    key(e) {
      if (!tour) return false;
      if (e.key === 'ArrowRight') { playTour(false); goStop(tour.i + 1); } else if (e.key === 'ArrowLeft') { playTour(false); goStop(tour.i - 1); } else if (e.key === ' ') playTour(!tour.playing); else return false;
      return true;
    },
    pause() { playTour(false); },
    // Escape: out of the chosen component, then out of the Anatomy view. False if neither applied.
    back() {
      if (tour) { endTour(); return true; }
      if (sel) { sel = null; apply(); setUrl(null); return true; }
      if (on) { set(false); return true; }
      return false;
    },
    // A component named in the page's address, to open once its monument is shown.
    want(key) { wanted = key; },
    arrive() {
      const key = wanted;
      wanted = null;
      // #taj-mahal/tour opens on the tour.
      if (key === 'tour') startTour();
      else if (key && parts.some((d) => d.key === key) && key !== sel) select(key);
    },
  };
}
