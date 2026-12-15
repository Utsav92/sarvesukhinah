import { INDIA, CLAIMS, project } from './india-map.js';

export const TYPES = {
  sacred: 'Temples & shrines',
  fort: 'Forts & palaces',
  memorial: 'Tombs & memorials',
  civic: 'Civic & engineering',
};

// Hand-drawn silhouettes on a 24-unit square. One per type: a curved temple spire, a battlemented
// gate, a domed tomb and a pedimented hall; and eight a monument can ask for with `sym`: a mosque
// between its minarets, a church under its cross, a gurudwara's three domes, a Jain temple's
// cluster of spires under a flag, a stepped monastery under a flared roof, a stupa with its
// parasol, a figure on a pedestal and an arched bridge. Doorways are cut out
// (even-odd fill).
export const GLYPHS = {
  sacred: 'M12 1.2 13.2 4.4C16.3 7 17.8 11 17.8 16V16.6H21V22H3V16.6H6.2V16C6.2 11 7.7 7 10.8 4.4ZM10.2 22V18.6A1.8 1.8 0 0 1 13.8 18.6V22Z',
  fort: 'M2.5 22V5H6.6V8H10V5H14V8H17.4V5H21.5V22ZM9.2 22V16.2A2.8 2.8 0 0 1 14.8 16.2V22Z',
  memorial: 'M11.2 1.2H12.8V4.3C16.6 5.2 19 8.6 19 12.2 19 13.4 18.7 14.4 18.1 15.2H21.5V22H2.5V15.2H5.9C5.3 14.4 5 13.4 5 12.2 5 8.6 7.4 5.2 11.2 4.3ZM10 22V19.2L12 17 14 19.2V22Z',
  civic: 'M12 2 22 8.4V10.2H2V8.4ZM4 11.8H7.2V18H4ZM10.4 11.8H13.6V18H10.4ZM16.8 11.8H20V18H16.8ZM2 19.4H22V22H2Z',
  mosque: 'M4.3 1.6 6 5.2V22H2.6V5.2ZM19.7 1.6 21.4 5.2V22H18V5.2ZM7.4 22V15.5H8.2C7.6 14.7 7.3 13.8 7.3 12.9 7.3 10.3 9.2 8.3 11.3 7.5V4.8H12.7V7.5C14.8 8.3 16.7 10.3 16.7 12.9 16.7 13.8 16.4 14.7 15.8 15.5H16.6V22ZM10.6 22V19.4L12 17.8 13.4 19.4V22Z',
  church: 'M11.3 1H12.7V2.4H14.2V3.8H12.7V5.9L17.5 10.6V14.5H21V22H3V14.5H6.5V10.6L11.3 5.9V3.8H9.8V2.4H11.3ZM10.4 22V17.6A1.6 1.6 0 0 1 13.6 17.6V22Z',
  gurudwara: 'M2.5 13.5H3A2 2 0 0 1 7 13.5H7.9C7.2 12.6 7 11.7 7 10.8 7 8.2 9.5 6.4 11.4 5.6V2.6H12.6V5.6C14.5 6.4 17 8.2 17 10.8 17 11.7 16.8 12.6 16.1 13.5H17A2 2 0 0 1 21 13.5H21.5V22H2.5ZM10.4 22V18.4A1.6 1.6 0 0 1 13.6 18.4V22Z',
  jain: 'M2.5 22V16.5H3.5C3.5 13.4 4.4 11 6 9 6.9 10.1 7.6 11.4 8 12.8 8.3 9.3 9.4 6.3 11.5 4V0.8H12.4L15.8 1.9 12.4 3V3.9C14.5 6.2 15.7 9.3 16 12.8 16.4 11.4 17.1 10.1 18 9 19.6 11 20.5 13.4 20.5 16.5H21.5V22ZM10.4 22V18.6A1.6 1.6 0 0 1 13.6 18.6V22Z',
  monastery: 'M2 22V15.6H4.5V10.8H7.5V7.8H4.6L7.6 5.4H10.6L12 2 13.4 5.4H16.4L19.4 7.8H16.5V10.8H19.5V15.6H22V22ZM10.6 22V18.2H13.4V22Z',
  stupa: 'M2 22V19H4A8 8 0 0 1 10.3 11.18V8.6H11.4V7.4H7.6A4.4 3.6 0 0 1 16.4 7.4H12.6V8.6H13.7V11.18A8 8 0 0 1 20 19H22V22Z',
  statue: 'M12 1.4A2.6 2.6 0 1 1 12 6.6 2.6 2.6 0 1 1 12 1.4ZM9 7.8H15L16.2 17H7.8ZM5 18.4H19V22H5Z',
  bridge: 'M1 5H23V8.2H22V19.5H18.6V13.6A2.45 2.45 0 0 0 13.7 13.6V19.5H10.3V13.6A2.45 2.45 0 0 0 5.4 13.6V19.5H2V8.2H1Z',
};
// What the tooltip calls one monument of each kind.
const KIND = {
  sacred: 'Temple or shrine', fort: 'Fort or palace', memorial: 'Tomb or memorial', civic: 'Civic or engineering work',
  mosque: 'Mosque', church: 'Church', gurudwara: 'Gurudwara', jain: 'Jain temple', monastery: 'Monastery', stupa: 'Stupa', statue: 'Statue', bridge: 'Bridge',
};
const SYMBOLS = { mosque: 'Mosques', church: 'Churches', gurudwara: 'Gurudwaras', jain: 'Jain temples', monastery: 'Monasteries', stupa: 'Stupas', statue: 'Statues', bridge: 'Bridges' };
// A symbol as a small picture: `k` names the shape and `type` the colour (none: grey).
const glyphSvg = (k, type = k in TYPES ? k : '') => `<svg class="glyph${type ? ` t-${type}` : ''}" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${GLYPHS[k] || GLYPHS.civic}"/></svg>`;
const symbolOf = (m) => (GLYPHS[m.sym] ? m.sym : m.type);

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
};

// The map home view: state outlines, one pin per monument, and numbered cluster pins
// that zoom in to separate monuments too close together to tell apart.
export function createMap(root, items, { onSelect }) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.innerHTML = `
    <svg class="map-svg" role="group" aria-label="Map of India with monument locations" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="land" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="630"><stop offset="0" style="stop-color:var(--lg0)"/><stop offset="0.14" style="stop-color:var(--lg1)"/><stop offset="0.3" style="stop-color:var(--lg2)"/><stop offset="0.6" style="stop-color:var(--lg3)"/><stop offset="1" style="stop-color:var(--lg4)"/></linearGradient>
        <radialGradient id="rg-snow"><stop offset="0" stop-color="#fff" stop-opacity="0.85"/><stop offset="0.6" stop-color="#fff" stop-opacity="0.35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <radialGradient id="rg-sand"><stop offset="0" stop-color="#e9d6a0" stop-opacity="0.9"/><stop offset="1" stop-color="#e9d6a0" stop-opacity="0"/></radialGradient>
        <radialGradient id="rg-tan"><stop offset="0" stop-color="#cdbf8f" stop-opacity="0.65"/><stop offset="1" stop-color="#cdbf8f" stop-opacity="0"/></radialGradient>
        <radialGradient id="rg-green"><stop offset="0" stop-color="#6fa35a" stop-opacity="0.75"/><stop offset="1" stop-color="#6fa35a" stop-opacity="0"/></radialGradient>
        <radialGradient id="rg-plain"><stop offset="0" stop-color="#a9cf7d" stop-opacity="0.8"/><stop offset="1" stop-color="#a9cf7d" stop-opacity="0"/></radialGradient>
        <clipPath id="india-clip"><path class="clip-shape"/></clipPath>
      </defs>
      <image class="sat sat-wide" href="assets/map/satellite-wide.jpg" x="-288.4" y="-246.9" width="1141.2" height="1240" preserveAspectRatio="none"></image>
      <image class="sat" href="assets/map/satellite.jpg" x="0" y="0" width="564.5" height="630.2" preserveAspectRatio="none"></image>
      <path class="shelf shelf-wide"></path><path class="shelf"></path>
      <g class="claims"></g><g class="states"></g><g class="relief" clip-path="url(#india-clip)"></g><path class="outline"></path>
      <g class="seas"></g><g class="statelabels"></g><g class="pins"></g>
    </svg>
    <div class="maphead">
      <button type="button" class="btn" id="map-reset" hidden>Show all of India</button>
    </div>
    <details class="legend"${matchMedia('(max-width: 760px)').matches ? '' : ' open'}><summary>Symbols</summary><ul>${Object.entries(TYPES).map(([k, v]) => `<li>${glyphSvg(k)}${v}</li>`).join('')}${Object.entries(SYMBOLS).map(([k, v], i) => `<li${i ? '' : ' class="sep"'}>${glyphSvg(k)}${v}</li>`).join('')}</ul></details>
    <div class="maptype" role="group" aria-label="Map type"><button type="button" data-t="map">Map</button><button type="button" data-t="sat">Satellite</button></div>
    <div class="maptip" role="tooltip" hidden></div>`;
  // Satellite is the default; the choice is remembered.
  const setType = (t) => {
    root.classList.toggle('is-sat', t === 'sat');
    root.querySelectorAll('.maptype button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === t)));
    try { localStorage.setItem('maptype', t); } catch (e) { /* not remembered */ }
  };
  root.querySelector('.maptype').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setType(b.dataset.t); });
  let saved = 'sat';
  try { saved = localStorage.getItem('maptype') === 'map' ? 'map' : 'sat'; } catch (e) { /* default */ }
  setType(saved);
  const svg = root.querySelector('svg');
  const pinsG = svg.querySelector('.pins');
  const tip = root.querySelector('.maptip');
  const resetBtn = root.querySelector('#map-reset');

  const statesG = svg.querySelector('.states');
  const byState = new Map();
  for (const s of INDIA.states) {
    const p = el('path', { d: s.d, class: 'state' });
    p.appendChild(el('title')).textContent = s.name;
    statesG.appendChild(p);
    byState.set(s.name, [p]);
  }
  // The rest of Jammu and Kashmir and Ladakh, inside India's official boundary but beyond the
  // lines of control: the outline masked to each union territory's boxes, less every state's shape
  // (so a translucent highlight never stacks on the state above it).
  const defs = svg.querySelector('defs'), claimsG = svg.querySelector('.claims');
  const allStates = INDIA.states.map((s) => s.d).join(' ');
  Object.entries(CLAIMS).forEach(([name, boxes], k) => {
    const mask = el('mask', { id: `claim-${k}`, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: INDIA.width, height: INDIA.height });
    boxes.forEach(([x0, y0, x1, y1]) => mask.appendChild(el('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, fill: '#fff' })));
    mask.appendChild(el('path', { d: allStates, fill: '#000' }));
    // A mask hides but still takes the pointer; the clip to the same boxes keeps hovers apart.
    const clip = el('clipPath', { id: `claim-clip-${k}` });
    boxes.forEach(([x0, y0, x1, y1]) => clip.appendChild(el('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0 })));
    defs.append(mask, clip);
    const p = el('path', { d: INDIA.outline, class: 'state claim', mask: `url(#claim-${k})`, 'clip-path': `url(#claim-clip-${k})` });
    p.appendChild(el('title')).textContent = name;
    claimsG.appendChild(p);
    byState.get(name)?.push(p);
  });
  // A union territory and its claimed area light up together.
  for (const parts of byState.values()) {
    if (parts.length < 2) continue;
    parts.forEach((p) => {
      p.addEventListener('pointerenter', () => parts.forEach((q) => q.classList.add('lit')));
      p.addEventListener('pointerleave', () => parts.forEach((q) => q.classList.remove('lit')));
    });
  }
  svg.querySelector('.outline').setAttribute('d', INDIA.outline);
  svg.querySelectorAll('.shelf').forEach((e) => e.setAttribute('d', INDIA.outline));
  svg.querySelector('.clip-shape').setAttribute('d', INDIA.outline);
  // Soft terrain: snow along the Himalaya, the Thar's sand, the Ghats' and the north-east's forest,
  // the green Gangetic plain and the tan Deccan, laid under the state lines and clipped to the coast.
  const reliefG = svg.querySelector('.relief');
  const patch = (lat, lng, rxDeg, ryDeg, fill, rot = 0) => {
    const [x, y] = project(lat, lng);
    reliefG.appendChild(el('ellipse', { cx: x, cy: y, rx: rxDeg * INDIA.kx, ry: ryDeg * INDIA.k, fill: `url(#rg-${fill})`, transform: rot ? `rotate(${rot} ${x} ${y})` : '' }));
  };
  patch(17.5, 78, 6, 5, 'tan'); patch(27.2, 71.3, 4.2, 3, 'sand'); patch(26.4, 82.5, 7, 2, 'plain'); patch(23, 88, 4, 2.4, 'plain');
  patch(14.2, 75.2, 1.3, 6.5, 'green'); patch(26, 93.5, 3.5, 3.2, 'green'); patch(11, 78.2, 2, 2.4, 'green'); patch(22, 83, 3, 2.2, 'green');
  patch(33.5, 76, 5, 2.2, 'snow', -18); patch(32, 80, 4, 1.4, 'snow', 12); patch(29, 85, 4, 1.1, 'snow', 8); patch(28, 91, 3, 1, 'snow', 10);
  const seasG = svg.querySelector('.seas'), labelsG = svg.querySelector('.statelabels');
  const SEAS = [['Arabian Sea', 19.6, 67.6], ['Bay of Bengal', 14, 88.5], ['Indian Ocean', 6.9, 79.5]];
  const seaTexts = SEAS.map(([name, lat, lng]) => { const [x, y] = project(lat, lng); const t = el('text', { x, y, class: 'sea-label', 'text-anchor': name === 'Arabian Sea' ? 'start' : 'middle' }); t.textContent = name; seasG.appendChild(t); return { t, x, y }; });
  const stateBoxes = [];

  const full = { x: 0, y: 0, w: INDIA.width, h: INDIA.height };
  let vb = { ...full }, hl = null, anim = 0, filterFn = null;
  const pts = items.map((m) => { const [x, y] = project(m.lat, m.lng); return { m, x, y }; });

  const setVB = (v) => { vb = v; svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`); };
  const pxPerUnit = () => {
    const r = svg.getBoundingClientRect();
    return Math.min(r.width / vb.w, r.height / vb.h) || 1;
  };

  function clusters(gap) {
    const cs = [];
    const source = filterFn ? pts.filter((p) => filterFn(p.m)) : pts;
    for (const p of source) {
      const c = cs.find((c) => Math.hypot(c.x - p.x, c.y - p.y) < gap);
      if (c) {
        c.members.push(p);
        c.x = c.members.reduce((s, q) => s + q.x, 0) / c.members.length;
        c.y = c.members.reduce((s, q) => s + q.y, 0) / c.members.length;
      } else cs.push({ x: p.x, y: p.y, members: [p] });
    }
    return cs;
  }

  function render() {
    const s = pxPerUnit(), R = 7 / s, G = 19 / s, labelled = full.w / vb.w > 3;
    pinsG.replaceChildren();
    for (const q of seaTexts) { q.t.setAttribute('font-size', 12 / s); q.t.setAttribute('letter-spacing', 2 / s); }
    if (!stateBoxes.length && statesG.firstChild) {
      for (const p of statesG.children) { const b = p.getBBox(); if (b.width) stateBoxes.push({ name: p.querySelector('title').textContent, cx: b.x + b.width / 2, cy: b.y + b.height / 2, w: b.width }); }
    }
    labelsG.replaceChildren();
    for (const b of full.w / vb.w > 1.9 ? stateBoxes : []) {
      if (b.w * s < b.name.length * 6.2) continue;
      const t = el('text', { x: b.cx, y: b.cy, class: 'state-label', 'font-size': 9.5 / s, 'letter-spacing': 1 / s, 'text-anchor': 'middle', dy: '0.35em' });
      t.textContent = b.name.toUpperCase();
      labelsG.appendChild(t);
    }
    const cs = clusters(19 / s), fs = 12.5 / s;
    const labelText = (c) => (c.members.length === 1 ? c.members[0].m.name : c.members.map((q) => q.m.name).join(' · '));
    // A label goes on the left of its pin when another pin sits where it would run on the right.
    const leftSide = (c) => {
      const w = labelText(c).length * fs * 0.55 + R * 2.5;
      return cs.some((o) => o !== c && o.x > c.x && o.x < c.x + w && Math.abs(o.y - c.y) < fs);
    };
    for (const c of cs) {
      const single = c.members.length === 1, m = c.members[0].m;
      const g = el('g', {
        class: single ? `pin t-${m.type}` : 'pin cluster',
        tabindex: '0',
        role: 'button',
        'aria-label': single ? `${m.name}, ${m.place}` : `${c.members.length} monuments: ${c.members.map((q) => q.m.name).join(', ')}. Zoom in`,
      });
      g.dataset.ids = c.members.map((q) => q.m.id).join(' ');
      const body = el('g', { class: 'pin-body' });
      if (single) {
        // An unseen disc keeps the whole badge easy to point at.
        g.appendChild(el('circle', { cx: c.x, cy: c.y, r: G * 0.62, class: 'hit' }));
        body.appendChild(el('circle', { cx: c.x, cy: c.y + 1.6 / s, r: G * 0.5, class: 'pin-shadow' }));
        body.appendChild(el('circle', { cx: c.x, cy: c.y, r: G * 0.5, class: 'badge' }));
        const gs = G * 0.62;
        body.appendChild(el('path', {
          d: GLYPHS[m.sym] || GLYPHS[m.type] || GLYPHS.civic, 'fill-rule': 'evenodd', class: 'glyph',
          transform: `translate(${c.x - gs / 2} ${c.y - gs / 2}) scale(${gs / 24})`,
        }));
      } else {
        body.appendChild(el('circle', { cx: c.x, cy: c.y + 1.6 / s, r: R * 1.55, class: 'pin-shadow' }));
        body.appendChild(el('circle', { cx: c.x, cy: c.y, r: R * 1.55, class: 'badge' }));
        const t = el('text', { x: c.x, y: c.y, 'font-size': 11.5 / s, dy: '0.36em', 'text-anchor': 'middle' });
        t.textContent = c.members.length;
        body.appendChild(t);
      }
      g.appendChild(body);
      // Zoomed in, there is room to name each pin.
      if (labelled) {
        const off = R * (single ? 2 : 2.3), left = leftSide(c);
        const t = el('text', { x: c.x + (left ? -off : off), y: c.y, 'font-size': fs, dy: '0.35em', class: 'pin-label', 'text-anchor': left ? 'end' : 'start' });
        t.textContent = labelText(c);
        g.appendChild(t);
      }
      const activate = () => (single ? onSelect(m.id) : zoomTo(c.members));
      g.addEventListener('click', activate);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } });
      g.addEventListener('pointerenter', (e) => showTip(c, e.clientX, e.clientY));
      g.addEventListener('pointermove', (e) => moveTip(e.clientX, e.clientY));
      g.addEventListener('pointerleave', hideTip);
      g.addEventListener('focus', () => { const b = g.getBoundingClientRect(); showTip(c, b.right, b.top + b.height / 2); });
      g.addEventListener('blur', hideTip);
      pinsG.appendChild(g);
    }
    applyHighlight();
    resetBtn.hidden = vb.w >= full.w - 0.5;
  }

  const div = (cls, text) => { const d = document.createElement('div'); d.className = cls; if (text) d.textContent = text; return d; };
  // One monument: its picture, kind, names, place and a line or two of facts. A cluster: a list.
  function showTip(c, x, y) {
    tip.replaceChildren();
    tip.classList.toggle('is-card', c.members.length === 1);
    if (c.members.length === 1) {
      const m = c.members[0].m;
      // The picture's frame is there from the start, so the card does not jump when it arrives.
      const frame = div('tip-img'), img = new Image();
      img.alt = '';
      img.addEventListener('load', () => frame.appendChild(img));
      img.addEventListener('error', () => frame.remove());
      img.src = `assets/thumbs/${m.id}.jpg`;
      const kind = div('tip-kind');
      kind.innerHTML = glyphSvg(symbolOf(m), m.type);
      kind.append(KIND[symbolOf(m)] || '');
      const name = div('tip-name', m.name);
      if (m.local) {
        const local = document.createElement('span');
        local.lang = m.lang || '';
        local.textContent = m.local;
        name.append(' ', local);
      }
      tip.append(frame, kind, name, div('tip-place', m.place), div('tip-meta', [m.built, m.style].filter(Boolean).join(' · ')));
      if (m.stat) tip.append(div('tip-meta', `${m.stat[0]}: ${m.stat[1]}`));
    } else {
      const MAX = 8, ms = c.members.map((q) => q.m);
      tip.append(div('tip-name', `${ms.length} monuments`));
      const ul = document.createElement('ul');
      for (const m of ms.slice(0, MAX)) {
        const li = document.createElement('li');
        li.innerHTML = glyphSvg(symbolOf(m), m.type);
        li.append(m.name);
        ul.appendChild(li);
      }
      tip.append(ul);
      if (ms.length > MAX) tip.append(div('tip-meta', `and ${ms.length - MAX} more`));
      tip.append(div('tip-meta', 'Select to zoom in'));
    }
    tip.hidden = false;
    moveTip(x, y);
  }
  // Beside the pointer: on its right, or on its left where the right has no room.
  function moveTip(x, y) {
    if (tip.hidden) return;
    const r = root.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    let left = x - r.left + 14;
    if (left + w > r.width - 8) left = x - r.left - 14 - w;
    const top = Math.max(8, Math.min(y - r.top - h / 2, r.height - h - 8));
    tip.style.left = `${Math.max(8, Math.min(left, r.width - w - 8))}px`;
    tip.style.top = `${top}px`;
  }
  function hideTip() { tip.hidden = true; }

  function animateTo(target) {
    cancelAnimationFrame(anim);
    hideTip();
    if (reduceMotion) { setVB(target); render(); return; }
    const from = { ...vb }, t0 = performance.now(), dur = 650;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      setVB({ x: from.x + (target.x - from.x) * e, y: from.y + (target.y - from.y) * e, w: from.w + (target.w - from.w) * e, h: from.h + (target.h - from.h) * e });
      render();
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  function zoomTo(members) {
    const xs = members.map((p) => p.x), ys = members.map((p) => p.y);
    const r = svg.getBoundingClientRect(), ar = r.width / r.height || 1;
    const bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys);
    const pad = Math.max(bw, bh) * 0.5 + 0.6;
    let w = Math.max(bw + pad * 2, (bh + pad * 2) * ar), h = w / ar;
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    animateTo({ x: cx - w / 2, y: cy - h / 2, w, h });
  }
  resetBtn.addEventListener('click', () => animateTo({ ...full }));

  function applyHighlight() {
    pinsG.querySelectorAll('.pin').forEach((g) => g.classList.toggle('hl', !!hl && g.dataset.ids.split(' ').includes(hl)));
  }

  setVB(full);
  new ResizeObserver(() => render()).observe(root);
  return {
    render,
    highlight(id) { hl = id; applyHighlight(); },
    setFilter(fn) {
      filterFn = fn;
      render();
    },
  };
}
