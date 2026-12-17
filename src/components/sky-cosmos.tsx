"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { MTLLoader } from "three/examples/jsm/loaders/MTLLoader.js";
import { Body, GeoVector, HelioVector } from "astronomy-engine";
import type { DetailSpec } from "@/components/sky-detail";
import { NOISE, earthMaterial, rockMaterial, starMaterial, texUrl } from "@/components/sky-materials";

export type CosmosItem = { name: string; sub: string; info: string; list?: boolean; kind?: string };
// range: the camera distances from the centre at which this label is shown, so a zoomed-out map is not a pile of names.
type Placed = CosmosItem & { pos?: THREE.Vector3; r?: number; obj?: THREE.Object3D; range?: [number, number] };
type Built = {
  items: Placed[];
  eye: [number, number, number];
  tick?: (t: number, dt: number) => void;
  bloom?: number;
  labels?: boolean;
  limits?: [number, number];
};
type Ctx = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  keep: <T extends { dispose(): void }>(x: T) => T;
  tex: (name: string) => THREE.Texture;
  json: (name: string) => Promise<unknown>;
  floats: (name: string) => Promise<Float32Array>;
  text: (name: string) => Promise<string>;
  signal: AbortSignal;
};



// Equatorial / ecliptic data has z up; three.js has y up.
const axes = (x: number, y: number, z: number) => new THREE.Vector3(x, z, -y);
const DOT = `void main(){ vec2 c=gl_PointCoord-.5; float r=length(c)*2.; float a=exp(-r*r*5.)+.25*smoothstep(1.,0.,r); gl_FragColor=vec4(vC+vec3(exp(-r*r*40.)*.5)*vC,min(a,1.)); }`;
function points(ctx: Ctx, pos: Float32Array, col: Float32Array, size: number) {
  const geo = ctx.keep(new THREE.BufferGeometry());
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("col", new THREE.BufferAttribute(col, 3));
  const mat = ctx.keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { size: { value: size * Math.min(devicePixelRatio, 2) } },
    vertexShader: `attribute vec3 col; uniform float size; varying vec3 vC; void main(){ vC=col; gl_PointSize=size; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 vC; ${DOT}`,
  }));
  const p = new THREE.Points(geo, mat);
  p.frustumCulled = false;
  ctx.scene.add(p);
  return p;
}
function dome(ctx: Ctx, brightness = 0.45) {
  const m = new THREE.Mesh(ctx.keep(new THREE.SphereGeometry(4000, 64, 32)), ctx.keep(new THREE.MeshBasicMaterial({ map: ctx.tex("milky_way.jpg"), side: THREE.BackSide, color: new THREE.Color().setScalar(brightness), depthWrite: false })));
  ctx.scene.add(m);
}
const VERT = `varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vW;
void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`;
function planet(ctx: Ctx, file: string, r: number) {
  // Lit from the origin, where the Sun is.
  const mat = ctx.keep(file === "earth_daymap.jpg" ? earthMaterial(ctx.tex, null) : new THREE.ShaderMaterial({
    uniforms: { map: { value: ctx.tex(file) } }, vertexShader: VERT,
    fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
    void main(){ float d=dot(normalize(vN),normalize(-vW)); float day=smoothstep(-.04,.12,d)*(.25+.75*max(d,0.));
    gl_FragColor=vec4(texture2D(map,vUv).rgb*(day+.03),1.);
    #include <colorspace_fragment>
    }`,
  }));
  const m = new THREE.Mesh(ctx.keep(new THREE.SphereGeometry(r, 64, 48)), mat);
  ctx.scene.add(m);
  return m;
}
function sun(ctx: Ctx, r: number, color: string) {
  const t = { value: 0 };
  const mat = ctx.keep(starMaterial(ctx.tex("sun.jpg"), new THREE.Color(color), t));
  const m = new THREE.Mesh(ctx.keep(new THREE.SphereGeometry(r, 96, 64)), mat);
  m.onBeforeRender = () => { t.value = performance.now() / 1000; };
  ctx.scene.add(m);
  return m;
}
const compressAU = (x: number, y: number, z: number) => {
  const d = Math.hypot(x, y, z), k = d ? 14 * Math.sqrt(d) / d : 0;
  return axes(x * k, y * k, z * k);
};
const OB = 23.4393 * Math.PI / 180;
function helio(body: Body, date: Date) {
  const v = HelioVector(body, date);
  return compressAU(v.x, v.y * Math.cos(OB) + v.z * Math.sin(OB), -v.y * Math.sin(OB) + v.z * Math.cos(OB));
}

async function solarSystem(ctx: Ctx, asteroidsFirst: boolean): Promise<Built> {
  dome(ctx, 0.3);
  const now = new Date();
  const s = sun(ctx, 3.6, "#ffab40");
  const list: [string, string, Body, string, number, number, string][] = [
    ["Mercury", "Budha", Body.Mercury, "mercury.jpg", 0.55, 88, "The smallest planet and the closest to the Sun."],
    ["Venus", "Shukra", Body.Venus, "venus_atmosphere.jpg", 0.9, 225, "Wrapped in thick cloud. The hottest planet, about 465 °C."],
    ["Earth", "Prithvi", Body.Earth, "earth_daymap.jpg", 0.95, 365, "Our home, about 8 light minutes from the Sun."],
    ["Mars", "Mangala", Body.Mars, "mars.jpg", 0.75, 687, "Rusty, cold, with the largest volcano known on any planet."],
    ["Jupiter", "Guru", Body.Jupiter, "jupiter.jpg", 2.2, 4333, "Heavier than all the other planets put together."],
    ["Saturn", "Shani", Body.Saturn, "saturn.jpg", 1.9, 10759, "Its rings are mostly water ice. One year here is about 29 of ours."],
    ["Uranus", "Arun", Body.Uranus, "uranus.jpg", 1.4, 30687, "An ice giant that rolls around the Sun on its side."],
    ["Neptune", "Varun", Body.Neptune, "neptune.jpg", 1.35, 60190, "The farthest planet, with the fastest winds."],
    ["Pluto", "Yama", Body.Pluto, "moon.jpg", 0.4, 90560, "A dwarf planet. The surface shown is a stand-in."],
  ];
  const items: Placed[] = [{ name: "Sun", sub: "Surya", info: "Our star. About 109 Earths would fit side by side across it.", pos: s.position, r: 3.6 }];
  for (const [name, sub, body, file, r, days, info] of list) {
    const m = planet(ctx, file, r);
    m.position.copy(helio(body, now));
    if (name === "Saturn") {
      const rg = ctx.keep(new THREE.RingGeometry(r * 1.24, r * 2.27, 128)), p = rg.attributes.position, uv = rg.attributes.uv;
      for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) / r - 1.24) / 1.03, 0.5);
      const ring = new THREE.Mesh(rg, ctx.keep(new THREE.MeshBasicMaterial({ map: ctx.tex("ring.png"), transparent: true, side: THREE.DoubleSide, depthWrite: false })));
      ring.rotation.x = -Math.PI / 2 + 0.47; m.add(ring);
    }
    const path = Array.from({ length: 241 }, (_, i) => helio(body, new Date(now.getTime() + (i / 240) * days * 864e5)));
    ctx.scene.add(new THREE.Line(ctx.keep(new THREE.BufferGeometry().setFromPoints(path)), ctx.keep(new THREE.LineBasicMaterial({ color: 0xe3b75e, transparent: true, opacity: 0.3 }))));
    items.push({ name, sub, info, pos: m.position, r });
  }
  const rows = (await ctx.json("asteroids.json")) as [string, number, number, number, number, number, number, number][];
  const pos = new Float32Array(rows.length * 3), col = new Float32Array(rows.length * 3);
  const jd = now.getTime() / 864e5 + 2440587.5, D = Math.PI / 180;
  const famous: Placed[] = [];
  rows.forEach(([name, a, e, inc, om, w, ma, epoch], i) => {
    const M = (ma + 0.9856076686 / Math.pow(a, 1.5) * (jd - epoch)) * D;
    let E = M;
    for (let k = 0; k < 8; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E);
    const cw = Math.cos(w * D), sw = Math.sin(w * D), co = Math.cos(om * D), so = Math.sin(om * D), ci = Math.cos(inc * D), si = Math.sin(inc * D);
    const v = compressAU((co * cw - so * sw * ci) * x + (-co * sw - so * cw * ci) * y, (so * cw + co * sw * ci) * x + (-so * sw + co * cw * ci) * y, sw * si * x + cw * si * y);
    v.toArray(pos, i * 3); col.set([0.34, 0.3, 0.23], i * 3);
    if (i < 12) famous.push({ name: name.replace(/^\d+\s+/, ""), sub: "Asteroid", info: `Orbits the Sun at about ${a.toFixed(2)} times Earth's distance, once every ${Math.pow(a, 1.5).toFixed(1)} years. Position worked out for today from NASA/JPL orbit data.`, pos: v, r: 0.35 });
  });
  points(ctx, pos, col, asteroidsFirst ? 2.6 : 1.8);
  for (const f of asteroidsFirst ? famous : []) {
    const rock = new THREE.Mesh(ctx.keep(new THREE.IcosahedronGeometry(0.35, 2)), ctx.keep(rockMaterial()));
    rock.position.copy(f.pos!); ctx.scene.add(rock);
  }
  return {
    items: asteroidsFirst ? [...famous, items[0]] : items, eye: asteroidsFirst ? [0, 42, 58] : [0, 70, 105], bloom: 0.55,
    tick: (_t, dt) => { s.rotation.y += dt * 0.03; },
  };
}

function suns(ctx: Ctx): Built {
  dome(ctx, 0.3);
  const list: [string, string, number, string, string][] = [
    ["Neutron star", "About 20 km wide", 0.25, "#cfe6ff", "The crushed core of an exploded star. A teaspoon of it would weigh billions of tonnes."],
    ["Sirius B", "White dwarf", 0.5, "#e4eeff", "A dead star about the size of Earth, with nearly the mass of our Sun."],
    ["Proxima Centauri", "Red dwarf, class M", 0.9, "#ff5a2a", "The nearest star after the Sun, 4.2 light years away. About one seventh as wide as the Sun."],
    ["Surya, our Sun", "Yellow dwarf, class G", 2, "#ffab40", "About 5,500 °C at the surface and 4.6 billion years old."],
    ["Sirius A", "White star, class A", 2.6, "#bcd2ff", "The brightest star in our night sky. About 1.7 times as wide as the Sun."],
    ["Vega (Abhijit)", "Blue-white star, class A", 3.1, "#9dbdff", "About 25 light years away. It spins so fast that it bulges at the middle."],
    ["Rohini (Aldebaran)", "Orange giant, class K", 5.6, "#ff8a2e", "About 44 times as wide as the Sun."],
    ["Rigel", "Blue supergiant, class B", 7, "#6f9dff", "About 75 times as wide as the Sun and over 100,000 times as bright."],
    ["Ardra (Betelgeuse)", "Red supergiant, class M", 11, "#ff3d14", "Roughly 750 times as wide as the Sun. In our Sun's place it would swallow Mars."],
  ];
  let x = 0, prev = 0;
  const meshes: THREE.Mesh[] = [];
  const items = list.map(([name, sub, r, c, info], i) => {
    x += i ? prev + r + 4.5 : 0; prev = r;
    const m = sun(ctx, r, c); m.position.x = x; meshes.push(m);
    return { name, sub, info: info + " Sizes here are squeezed so they fit on one screen.", pos: m.position, r };
  });
  meshes.forEach((m) => { m.position.x -= x / 2; });
  return { items, eye: [0, 14, 88], bloom: 0.7, tick: (_t, dt) => meshes.forEach((m) => { m.rotation.y += dt * 0.06; }) };
}

async function allStars(ctx: Ctx): Promise<Built> {
  dome(ctx, 0.25);
  const f = await ctx.floats("stars.bin"), n = f.length / 4;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const x = f[i * 4], y = f[i * 4 + 1], z = f[i * 4 + 2], d = Math.hypot(x, y, z) || 1, k = 26 * Math.log10(1 + d / 3) / d;
    axes(x * k, y * k, z * k).toArray(pos, i * 3);
    const ci = f[i * 4 + 3];
    c.set(ci < 0 ? "#8fb0ff" : ci < 0.4 ? "#cfdcff" : ci < 0.8 ? "#fff0cf" : ci < 1.3 ? "#ffbe73" : "#ff8a4c").multiplyScalar(0.75).toArray(col, i * 3);
  }
  points(ctx, pos, col, 2.2);
  const me = sun(ctx, 0.5, "#ffab40");
  return { items: [{ name: "You are here", sub: "Our Sun", info: `${n.toLocaleString("en-IN")} stars from the HYG catalogue, each in its real direction. Distances are squeezed so near and far stars fit together.`, pos: me.position, r: 2 }], eye: [50, 38, 95], bloom: 0.8 };
}

async function constellations(ctx: Ctx): Promise<Built> {
  dome(ctx, 0.35);
  const rashi: Record<string, string> = { Aries: "Mesha", Taurus: "Vrishabha", Gemini: "Mithuna", Cancer: "Karka", Leo: "Simha", Virgo: "Kanya", Libra: "Tula", Scorpius: "Vrishchika", Sagittarius: "Dhanu", Capricornus: "Makara", Aquarius: "Kumbha", Pisces: "Meena" };
  const data = (await ctx.json("constellations.json")) as { name: string; lines: number[][][] }[];
  const segs: THREE.Vector3[] = [], dots: number[] = [], items: Placed[] = [];
  for (const c of data) {
    const mid = new THREE.Vector3();
    for (const l of c.lines) l.forEach((p, i) => {
      const v = axes(p[0], p[1], p[2]).multiplyScalar(100);
      mid.add(v); dots.push(v.x, v.y, v.z);
      if (i) segs.push(axes(l[i - 1][0], l[i - 1][1], l[i - 1][2]).multiplyScalar(100), v);
    });
    const r = rashi[c.name];
    items.push({ name: r ? `${r} (${c.name})` : c.name, sub: r ? "Rashi" : "Constellation", info: r ? `${r} is one of the 12 rashis. The lines follow the Western figure of ${c.name}; a rashi in jyotisha is a 30° division of the sky, so its edges are not the same.` : "One of the 88 constellations astronomers use to divide the sky.", pos: mid.normalize().multiplyScalar(100), r: 9 });
  }
  items.sort((a, b) => Number(b.sub === "Rashi") - Number(a.sub === "Rashi") || a.name.localeCompare(b.name));
  ctx.scene.add(new THREE.LineSegments(ctx.keep(new THREE.BufferGeometry().setFromPoints(segs)), ctx.keep(new THREE.LineBasicMaterial({ color: 0xe3b75e, transparent: true, opacity: 0.5 }))));
  points(ctx, new Float32Array(dots), new Float32Array(dots.length).fill(1), 5);
  return { items, eye: [180, 110, 220], bloom: 0.7 };
}

async function exoplanets(ctx: Ctx): Promise<Built> {
  dome(ctx, 0.25);
  const rows = (await ctx.json("exoplanets.json")) as [string, number, number, number, number, number, number][];
  const pos = new Float32Array(rows.length * 3), col = new Float32Array(rows.length * 3);
  const want = ["Proxima Cen b", "TRAPPIST-1 e", "51 Peg b", "K2-18 b", "Kepler-22 b", "Kepler-452 b", "Kepler-186 f", "55 Cnc e", "HD 209458 b", "bet Pic b"];
  const items: Placed[] = [];
  rows.forEach(([name, x, y, z, ly, year, size], i) => {
    const v = axes(x, y, z).multiplyScalar(22 * Math.log10(1 + ly / 3));
    v.toArray(pos, i * 3);
    col.set(size && size < 2 ? [0.35, 0.9, 0.75] : size && size < 6 ? [0.45, 0.65, 1] : [1, 0.65, 0.35], i * 3);
    if (want.includes(name)) items.push({ name, sub: `${Math.round(ly).toLocaleString("en-IN")} light years`, info: `Discovered${year ? ` in ${year}` : ""}.${size ? ` About ${size} times as wide as Earth.` : ""} NASA Exoplanet Archive. Green dots are smaller worlds, blue are Neptune-sized, orange are giants or of unknown size.`, pos: v, r: 1.2 });
  });
  points(ctx, pos, col, 4);
  const me = sun(ctx, 0.6, "#ffab40");
  items.unshift({ name: "You are here", sub: `${rows.length.toLocaleString("en-IN")} known exoplanets`, info: "Every dot is a confirmed planet around another star, in its real direction. Distances are squeezed.", pos: me.position, r: 2 });
  return { items, eye: [55, 40, 100], bloom: 0.8 };
}

async function satellites(ctx: Ctx): Promise<Built> {
  dome(ctx, 0.25);
  const sat = await import("satellite.js");
  const lines = (await ctx.text("satellites.txt")).split(/\r?\n/);
  const recs: { name: string; rec: ReturnType<typeof sat.twoline2satrec> }[] = [];
  for (let i = 0; i + 2 < lines.length; i += 3) recs.push({ name: lines[i].trim(), rec: sat.twoline2satrec(lines[i + 1], lines[i + 2]) });
  const earth = new THREE.Mesh(ctx.keep(new THREE.SphereGeometry(10, 96, 64)), ctx.keep(earthMaterial(ctx.tex, new THREE.Vector3(0.7, 0.25, 0.65).normalize())));
  ctx.scene.add(earth);
  const pos = new Float32Array(recs.length * 3), col = new Float32Array(recs.length * 3);
  recs.forEach((s, i) => col.set(s.name.startsWith("STARLINK") ? [0.35, 0.65, 1] : [1, 0.75, 0.3], i * 3));
  const cloud = points(ctx, pos, col, 2.6);
  const famous: [string, string, string, string][] = [
    ["ISS (ZARYA)", "ISS", "Space station", "The International Space Station. Circles Earth about every 93 minutes."],
    ["CSS (TIANHE)", "Tiangong", "Space station", "China's space station."],
    ["HST", "Hubble", "Telescope", "The Hubble Space Telescope, launched in 1990."],
    ["CARTOSAT-3", "Cartosat-3", "ISRO", "An Indian Earth-imaging satellite, launched in 2019."],
    ["GSAT-30", "GSAT-30", "ISRO", "An Indian communications satellite, far out in geostationary orbit."],
  ];
  const items: Placed[] = [{ name: "All satellites", sub: `${recs.length.toLocaleString("en-IN")} active`, info: "Every active satellite in CelesTrak's list of 16 December 2026, moving in real time. Blue dots are Starlink. Heights are squeezed, and positions drift as the orbit data ages.", pos: earth.position, r: 15 }];
  const tracked: { i: number; item: Placed }[] = [];
  for (const [key, name, sub, info] of famous) {
    const i = recs.findIndex((s) => s.name === key || s.name.startsWith(key));
    if (i < 0) continue;
    const item = { name, sub, info, pos: new THREE.Vector3(), r: 1.2 };
    tracked.push({ i, item }); items.push(item);
  }
  let last = -1;
  const update = () => {
    const date = new Date(), g = sat.gstime(date);
    recs.forEach((s, i) => {
      const p = sat.propagate(s.rec, date)?.position;
      if (!p || typeof p === "boolean" || !Number.isFinite(p.x)) { pos.fill(0, i * 3, i * 3 + 3); return; }
      const d = Math.hypot(p.x, p.y, p.z), k = 10 * (1 + 0.75 * Math.log10(1 + Math.max(0, d - 6371) / 300)) / d;
      axes(p.x * k, p.y * k, p.z * k).toArray(pos, i * 3);
    });
    cloud.geometry.attributes.position.needsUpdate = true;
    tracked.forEach(({ i, item }) => item.pos!.fromArray(pos, i * 3));
    earth.rotation.y = g;
  };
  update();
  return { items, eye: [0, 22, 58], bloom: 0.5, tick: (t) => { if (t - last > 2) { last = t; update(); } } };
}

function fullscreen(ctx: Ctx, frag: string) {
  const u = { sky: { value: ctx.tex("milky_way.jpg") }, t: { value: 0 }, eye: { value: new THREE.Vector3() }, inv: { value: new THREE.Matrix4() } };
  const m = new THREE.Mesh(ctx.keep(new THREE.PlaneGeometry(2, 2)), ctx.keep(new THREE.ShaderMaterial({
    uniforms: u, depthTest: false, depthWrite: false,
    vertexShader: `varying vec2 vP; void main(){ vP=position.xy; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `uniform sampler2D sky; uniform float t; uniform vec3 eye; uniform mat4 inv; varying vec2 vP;
    ${NOISE}
    vec3 look(vec3 d){ return texture2D(sky, vec2(atan(d.z,d.x)/6.2831853+.5, asin(clamp(d.y,-1.,1.))/3.14159265+.5)).rgb; }
    ${frag}`,
  })));
  m.frustumCulled = false;
  ctx.scene.add(m);
  return (time: number) => {
    u.t.value = time; u.eye.value.copy(ctx.camera.position);
    ctx.camera.updateMatrixWorld();
    u.inv.value.multiplyMatrices(ctx.camera.matrixWorld, ctx.camera.projectionMatrixInverse);
  };
}

function blackHoles(ctx: Ctx): Built {
  // Light paths around a Schwarzschild black hole (horizon radius 1), with a thin glowing disk.
  const tick = fullscreen(ctx, `
  void main(){
    vec4 q=inv*vec4(vP,1.,1.); vec3 p=eye; vec3 v=normalize(q.xyz/q.w-eye);
    vec3 h=cross(p,v); float h2=dot(h,h);
    vec3 col=vec3(0.); float left=1.; bool fell=false;
    for(int i=0;i<260;i++){
      float r=length(p);
      if(r<1.){ fell=true; break; }
      if(r>60. && dot(p,v)>0.) break;
      float dt=clamp(.07*r,.03,1.5);
      v+= -1.5*h2*p/pow(r,5.)*dt;
      vec3 n=p+v*dt;
      if(p.y*n.y<0.){
        vec3 c=mix(p,n,p.y/(p.y-n.y)); float d=length(c.xz);
        if(d>2.6 && d<11.){
          float a=atan(c.z,c.x); float spin=a*3.-t*2.2/pow(d,.75);
          float ang=a-t*2.2/pow(d,1.75);
          float turb=fbm(vec3(cos(ang)*d*1.6,sin(ang)*d*1.6,d*2.2));
          float band=(.62+.38*sin(d*5.+sin(spin)*1.6)*sin(spin*2.+d))*(.35+1.35*turb);
          float heat=pow(2.6/d,1.6);
          vec3 tang=normalize(vec3(-c.z,0.,c.x));
          float dop=pow(1.+.55*dot(tang,-normalize(v)),2.5);
          vec3 e=mix(vec3(1.,.28,.04),vec3(1.,.86,.6),heat)*band*heat*2.4*dop;
          float al=smoothstep(2.6,3.2,d)*smoothstep(11.,7.,d)*.88;
          col+=left*al*e; left*=1.-al;
        }
      }
      p=n;
    }
    if(!fell) col+=left*look(normalize(v))*.9;
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`);
  const note = " The picture is a physics-based rendering of how a black hole bends light, not a photograph of this one.";
  return {
    items: [
      { name: "Sagittarius A*", sub: "Centre of our galaxy", info: "About 4 million times the Sun's mass, 26,000 light years away. Imaged by the Event Horizon Telescope in 2022." + note },
      { name: "M87*", sub: "Galaxy Messier 87", info: "About 6.5 billion times the Sun's mass, 55 million light years away. The first black hole ever imaged, published in 2019." + note },
      { name: "Cygnus X-1", sub: "In Cygnus", info: "About 21 times the Sun's mass, roughly 7,200 light years away, pulling gas off a blue supergiant star." + note },
      { name: "Gaia BH1", sub: "In Ophiuchus", info: "About 10 times the Sun's mass and 1,560 light years away, one of the closest known. It is quiet and has no bright disk." + note },
      { name: "Gaia BH3", sub: "In Aquila", info: "About 33 times the Sun's mass, around 1,900 light years away. Announced in 2024." + note },
    ],
    eye: [0, 3.2, 19], tick, labels: false, bloom: 0.6, limits: [5, 45],
  };
}

function wormholes(ctx: Ctx): Built {
  const tick = fullscreen(ctx, `
  void main(){
    vec4 q=inv*vec4(vP,1.,1.); vec3 d=normalize(q.xyz/q.w-eye);
    vec3 c=-eye; float along=dot(c,d); vec3 off=d*along-c; float b=length(off);
    float R=3.; vec3 col;
    if(along>0. && b<R){
      float k=b/R; vec3 o=off/max(b,1e-4);
      vec3 out2=normalize(-d*(1.-k*k)+o*(k*2.2)+vec3(.0001));
      float a=t*.03; out2.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*out2.xz;
      col=look(out2.zyx)*vec3(.75,.95,1.45)*1.7;
      col+=vec3(.35,.6,1.)*pow(k,7.)*1.8;
    } else {
      float pull=along>0. ? (R*R)/(b*b)*.55 : 0.;
      col=look(normalize(d-off/max(b,1e-4)*pull))*.85;
      if(along>0.) col+=vec3(.45,.65,1.)*exp(-(b-R)*2.6)*.9;
    }
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`);
  return {
    items: [
      { name: "Einstein-Rosen bridge", sub: "Theory, 1935", info: "Albert Einstein and Nathan Rosen found that the equations of gravity allow two regions of space to be joined. No wormhole has ever been observed. This is an illustration." },
      { name: "Morris-Thorne wormhole", sub: "Theory, 1988", info: "Michael Morris and Kip Thorne described one that could in principle be travelled through, if a kind of matter nobody has found existed. This is an illustration." },
    ],
    eye: [0, 1.5, 13], tick, labels: false, bloom: 0.7, limits: [4.5, 40],
  };
}

function galaxy(ctx: Ctx): Built {
  const n = 220000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  let seed = 7;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2831853 * rnd());
  for (let i = 0; i < n; i++) {
    let x, y, z, c: number[];
    if (i < n * 0.18) { x = gauss() * 5.5; y = gauss() * 2.6; z = gauss() * 4; c = [1, 0.78, 0.5]; }
    else {
      const r = 4 + Math.pow(rnd(), 0.8) * 48, arm = Math.floor(rnd() * 4) * Math.PI / 2;
      const a = arm + Math.log(r / 4) * 2.3 + gauss() * (rnd() < 0.72 ? 0.16 : 0.75);
      x = Math.cos(a) * r; z = Math.sin(a) * r; y = gauss() * (0.6 + 1.6 * Math.exp(-r / 14));
      c = rnd() < 0.05 ? [1, 0.38, 0.55] : rnd() < 0.55 ? [0.55, 0.7, 1] : [1, 0.93, 0.8];
    }
    pos.set([x, y, z], i * 3);
    const b = (0.07 + rnd() * 0.17) * (i < n * 0.18 ? 0.45 : 1); col.set([c[0] * b, c[1] * b, c[2] * b], i * 3);
  }
  const disk = points(ctx, pos, col, 2.2);
  dome(ctx, 0.06);
  const here = new THREE.Vector3(26, 0, 0);
  const mark = sun(ctx, 0.5, "#ffab40"); mark.position.copy(here);
  return {
    items: [
      { name: "Akash Ganga", sub: "The Milky Way", info: "Our galaxy: a few hundred billion stars in a disk about 100,000 light years wide. Nobody can photograph it from outside, so this is a model of its shape.", pos: new THREE.Vector3(), r: 24 },
      { name: "You are here", sub: "Our Sun", info: "About 26,000 light years from the centre. One trip around the galaxy takes roughly 230 million years.", pos: here, r: 2.5 },
      { name: "Galactic centre", sub: "Sagittarius A*", info: "The crowded heart of the galaxy, with a black hole of about 4 million Suns in the middle.", pos: new THREE.Vector3(), r: 5 },
    ],
    eye: [0, 58, 92], bloom: 0.3,
    tick: (_t, dt) => { disk.rotation.y -= dt * 0.012; mark.position.copy(here).applyAxisAngle(new THREE.Vector3(0, 1, 0), disk.rotation.y); },
  };
}

async function universe(ctx: Ctx): Promise<Built> {
  const f = await ctx.floats("galaxies.bin"), n = f.length / 3;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = f[i * 3], y = f[i * 3 + 1], z = f[i * 3 + 2], k = Math.min(1, Math.hypot(x, y, z) / 1900);
    axes(x / 12, y / 12, z / 12).toArray(pos, i * 3);
    col.set([(0.45 + 0.55 * k) * 0.2, (0.7 - 0.2 * k) * 0.2, (1 - 0.65 * k) * 0.2], i * 3);
  }
  points(ctx, pos, col, 1.8);
  return {
    items: [{ name: "Brahmanda", sub: `${n.toLocaleString("en-IN")} real galaxies`, info: "Each dot is a whole galaxy measured by the Sloan Digital Sky Survey, out to about 2 billion light years. You can see them gather into threads and walls. The empty wedges are sky the survey did not cover. We are at the centre only because we are the ones looking.", pos: new THREE.Vector3(), r: 55 }],
    eye: [140, 100, 230], bloom: 0.15,
  };
}

// ---- Sections built from Gaia Sky's published datasets (converted by scripts/build-gaia.py)
const BINS = [[0.56, 0.69, 1], [0.81, 0.86, 1], [1, 0.94, 0.81], [1, 0.75, 0.45], [1, 0.54, 0.3]];
async function raw(path: string, signal: AbortSignal) {
  const r = await fetch(`/sky/gaia/${path}`, { signal });
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r;
}
async function cloud(ctx: Ctx, file: string, size: number, bright: number, tint?: number[]) {
  const a = new Int16Array(await (await raw(`${file}.bin`, ctx.signal)).arrayBuffer()), n = a.length / 4;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    axes(a[i * 4] / 150, a[i * 4 + 1] / 150, a[i * 4 + 2] / 150).toArray(pos, i * 3);
    const c = tint ?? BINS[a[i * 4 + 3]] ?? BINS[2];
    col.set([c[0] * bright, c[1] * bright, c[2] * bright], i * 3);
  }
  points(ctx, pos, col, size);
  return n;
}
type Named = { name: string; p: number[]; ly: number; img?: string };
async function named(ctx: Ctx, file: string, sub: string, info: string, r = 1.5): Promise<Placed[]> {
  const list = (await (await raw(file, ctx.signal)).json()) as Named[];
  return list.map((x) => ({ name: x.name, sub: `${x.ly.toLocaleString("en-IN")} light years`, info: `${sub}. ${info}`, pos: axes(x.p[0], x.p[1], x.p[2]), r }));
}
function catalogue(file: string, title: string, sub: string, info: string, size: number, bright: number) {
  return async (ctx: Ctx): Promise<Built> => {
    dome(ctx, 0.15);
    await cloud(ctx, file, size, bright);
    const me = sun(ctx, 0.35, "#ffab40");
    return { items: [{ name: title, sub, info: info + " Distances are squeezed so near and far fit together.", pos: me.position, r: 8 }], eye: [55, 42, 105], bloom: 0.2 };
  };
}

async function nebulae(ctx: Ctx): Promise<Built> {
  dome(ctx, 0.3);
  const items = await named(ctx, "nebulae.json", "Nebula", "A real photograph, placed in its real direction. The size is enlarged and the distance squeezed.", 3);
  const list = (await (await raw("nebulae.json", ctx.signal)).json()) as Named[];
  const sprites = list.map((x, i) => {
    const t = new THREE.TextureLoader().load(`/sky/gaia/nebulae/${x.img}`); t.colorSpace = THREE.SRGBColorSpace; ctx.keep(t);
    const s = new THREE.Sprite(ctx.keep(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })));
    s.scale.setScalar(9); s.position.copy(items[i].pos!); ctx.scene.add(s);
    return s;
  });
  const me = sun(ctx, 0.4, "#ffab40");
  items.unshift({ name: "You are here", sub: `${sprites.length} nebulae`, info: "Clouds of gas and dust where stars are born, or what is left after they die. Pick one to fly to it.", pos: me.position, r: 16 });
  return { items, eye: [50, 38, 100], bloom: 0.25 };
}

async function extraSystems(ctx: Ctx): Promise<Built> {
  dome(ctx, 0.25);
  const list = (await (await raw("systems.json", ctx.signal)).json()) as { name: string; color: number[]; ly: number; planets: { name: string; au: number; days: number; size: number }[] }[];
  const items: Placed[] = [], moving: { m: THREE.Mesh; c: THREE.Vector3; r: number; w: number }[] = [];
  list.forEach((s, i) => {
    const c = new THREE.Vector3((i % 6 - 2.5) * 34, 0, (Math.floor(i / 6) - 2.5) * 34);
    const col = `#${new THREE.Color(s.color[0], s.color[1], s.color[2]).getHexString()}`;
    sun(ctx, 1.6, col).position.copy(c);
    const far = Math.max(...s.planets.map((p) => Math.sqrt(p.au)));
    s.planets.forEach((p, k) => {
      const r = 3 + 11 * Math.sqrt(p.au) / far;
      const path = Array.from({ length: 97 }, (_, j) => new THREE.Vector3(c.x + Math.cos(j / 96 * 6.2832) * r, 0, c.z + Math.sin(j / 96 * 6.2832) * r));
      ctx.scene.add(new THREE.Line(ctx.keep(new THREE.BufferGeometry().setFromPoints(path)), ctx.keep(new THREE.LineBasicMaterial({ color: 0xe3b75e, transparent: true, opacity: 0.25 }))));
      const m = new THREE.Mesh(ctx.keep(new THREE.SphereGeometry(Math.min(1.1, 0.28 + Math.sqrt(p.size) * 0.16), 32, 24)), ctx.keep(new THREE.MeshBasicMaterial({ map: ctx.tex(p.size > 6 ? (k % 2 ? "saturn.jpg" : "jupiter.jpg") : p.size > 2.5 ? (k % 2 ? "uranus.jpg" : "neptune.jpg") : `rock${k % 4 + 1}.jpg`) })));
      ctx.scene.add(m);
      moving.push({ m, c, r, w: 1.6 / Math.max(0.35, Math.pow(Math.max(p.days, 1) / 10, 0.45)) });
    });
    items.push({ name: s.name, sub: `${s.planets.length} planet${s.planets.length > 1 ? "s" : ""}${s.ly ? ` · ${s.ly.toLocaleString("en-IN")} light years` : ""}`, info: `Planets: ${s.planets.map((p) => `${p.name} (${p.days ? `year of ${p.days.toLocaleString("en-IN")} days` : "period unknown"})`).join(", ")}. From the NASA Exoplanet Archive. Planet surfaces are illustrations; nobody has photographed them.`, pos: c, r: 7 });
  });
  const tick = (t: number) => moving.forEach(({ m, c, r, w }, i) => m.position.set(c.x + Math.cos(t * w + i) * r, 0, c.z + Math.sin(t * w + i) * r));
  tick(0);
  return { items, eye: [0, 150, 210], bloom: 0.45, tick };
}

async function clustersScene(ctx: Ctx): Promise<Built> {
  dome(ctx, 0.2);
  await cloud(ctx, "clusters", 3.2, 0.55);
  return { items: await named(ctx, "clusters.json", "Star cluster", "From the Hunt & Reffert (2023) catalogue of 7,167 clusters found in Gaia data.", 1.5), eye: [50, 40, 95], bloom: 0.35 };
}
async function pulsarScene(ctx: Ctx): Promise<Built> {
  dome(ctx, 0.2);
  await cloud(ctx, "pulsars", 7, 1, [0.55, 0.9, 1]);
  return { items: await named(ctx, "pulsars.json", "Pulsar", "A spinning neutron star that sweeps a beam of radio waves past us like a lighthouse. ATNF Pulsar Catalogue.", 1.5), eye: [55, 40, 100], bloom: 0.8 };
}
async function nearbyGalaxies(ctx: Ctx): Promise<Built> {
  dome(ctx, 0.08);
  await cloud(ctx, "nearby-galaxies", 6, 0.75, [0.85, 0.8, 1]);
  return { items: await named(ctx, "nearby-galaxies.json", "Galaxy", "From the Updated Nearby Galaxy Catalogue, 856 galaxies with measured distances. We are at the centre.", 2), eye: [70, 55, 140], bloom: 0.6 };
}
async function oort(ctx: Ctx): Promise<Built> {
  dome(ctx, 0.25);
  await cloud(ctx, "oort", 3, 0.6, [0.6, 0.8, 1]);
  const me = sun(ctx, 1, "#ffab40");
  return { items: [{ name: "Oort cloud", sub: "Simulated", info: "A shell of icy bodies thought to surround the Sun at thousands of times Earth's distance, where long-period comets come from. It has never been seen directly; these 10,000 points are a simulation.", pos: me.position, r: 16 }], eye: [60, 45, 110], bloom: 0.5 };
}

async function dr4Asteroids(ctx: Ctx): Promise<Built> {
  dome(ctx, 0.25);
  const f = new Float32Array(await (await raw("sso.bin", ctx.signal)).arrayBuffer()), n = f.length / 6;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), D = Math.PI / 180;
  for (let i = 0; i < n; i++) {
    const [a, e, inc, om, w, ma] = f.subarray(i * 6, i * 6 + 6), M = ma * D;
    let E = M;
    for (let k = 0; k < 6; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E);
    const cw = Math.cos(w * D), sw = Math.sin(w * D), co = Math.cos(om * D), so = Math.sin(om * D), ci = Math.cos(inc * D), si = Math.sin(inc * D);
    compressAU((co * cw - so * sw * ci) * x + (-co * sw - so * cw * ci) * y, (so * cw + co * sw * ci) * x + (-so * sw + co * cw * ci) * y, sw * si * x + cw * si * y).toArray(pos, i * 3);
    col.set([0.055, 0.046, 0.033], i * 3);
  }
  points(ctx, pos, col, 1.6);
  const s = sun(ctx, 2.6, "#ffab40");
  ctx.scene.add(new THREE.HemisphereLight(0xfff2dd, 0x1a1410, 1.6));
  const items: Placed[] = [{ name: "All DR4 asteroids", sub: `${n.toLocaleString("en-IN")} orbits`, info: "Asteroids and other small bodies measured by the Gaia spacecraft, placed on their orbits. The rocks around the edge are real shape models; pick one.", pos: s.position, r: 16 }];
  const files = (await (await raw("shapes.json", ctx.signal)).json()) as string[];
  const loader = new OBJLoader(), meshes: THREE.Object3D[] = [];
  await Promise.all(files.map(async (file, i) => {
    const o = loader.parse(await (await raw(`shapes/${file}`, ctx.signal)).text());
    const box = new THREE.Box3().setFromObject(o), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
    o.traverse((c) => { if (c instanceof THREE.Mesh) { c.geometry.translate(-mid.x, -mid.y, -mid.z); c.geometry.computeVertexNormals(); c.material = ctx.keep(rockMaterial()); ctx.keep(c.geometry); } });
    const g = new THREE.Group(); g.add(o); g.scale.setScalar(5 / Math.max(size.x, size.y, size.z));
    const ang = i / files.length * Math.PI * 2; g.position.set(Math.cos(ang) * 58, 0, Math.sin(ang) * 58);
    ctx.scene.add(g); meshes.push(g);
    items.push({ name: `Asteroid ${file.replace(/\D/g, "")}`, sub: "Shape model", info: "The three-dimensional shape of this numbered minor planet, as modelled from how its brightness changes while it turns.", pos: g.position, r: 2.4 });
  }));
  return { items, eye: [0, 70, 110], bloom: 0.3, tick: (_t, dt) => meshes.forEach((m) => { m.rotation.y += dt * 0.25; }) };
}

async function dustAndGas(ctx: Ctx): Promise<Built> {
  dome(ctx, 0.25);
  for (const [name, color, opacity] of [["dust", 0xb8875a, 0.16], ["hii", 0xff3050, 0.1]] as const) {
    const buf = await (await raw(`mesh-${name}.bin`, ctx.signal)).arrayBuffer();
    const [nv, nf] = new Uint32Array(buf, 0, 2), v = new Int16Array(buf, 8, nv * 3);
    const off = 8 + Math.ceil(nv * 3 / 2) * 4, pos = new Float32Array(nv * 3);
    for (let i = 0; i < nv; i++) axes(v[i * 3] / 600, v[i * 3 + 1] / 600, v[i * 3 + 2] / 600).toArray(pos, i * 3);
    const geo = ctx.keep(new THREE.BufferGeometry());
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, off, nf), 1));
    ctx.scene.add(new THREE.Mesh(geo, ctx.keep(new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }))));
  }
  const me = sun(ctx, 0.5, "#ffab40");
  return { items: [{ name: "Dust and gas around us", sub: "3D density surfaces", info: "Gold-brown is interstellar dust, red is glowing hydrogen gas (HII regions), both mapped in 3D from Gaia DR3 data by Kevin Jardine. The Sun is at the centre.", pos: me.position, r: 14 }], eye: [45, 40, 85], bloom: 0.35 };
}

async function spacecraft(ctx: Ctx): Promise<Built> {
  dome(ctx, 0.3);
  ctx.scene.add(new THREE.HemisphereLight(0xffffff, 0x223355, 2.2));
  const key = new THREE.DirectionalLight(0xfff0d8, 3.2); key.position.set(30, 40, 50); ctx.scene.add(key);
  const gltf = new GLTFLoader();
  const obj = async (dir: string, name: string) => {
    const mats = await new MTLLoader().setPath(`/sky/gaia/craft/${dir}/`).loadAsync(`${name}.mtl`);
    mats.preload();
    return new OBJLoader().setMaterials(mats).loadAsync(`/sky/gaia/craft/${dir}/${name}.obj`);
  };
  const list: [string, string, string, () => Promise<THREE.Object3D>][] = [
    ["International Space Station", "Model: NASA VTAD", "A laboratory about as long as a football field, lived in without a break since November 2000.", async () => (await gltf.loadAsync("/sky/gaia/craft/iss.glb")).scene],
    ["James Webb Space Telescope", "Model: Paul on Sketchfab, CC BY 4.0", "An infrared telescope launched on 25 December 2021, working about 15 lakh km from Earth.", () => obj("jwst", "jwst")],
    ["Gaia", "ESA mission", "The European spacecraft that measured the positions of nearly two billion stars. The star catalogues on this page come from it.", () => obj("gaia", "gaia")],
    ["Voyager", "Model: NASA VTAD", "Launched in 1977. Voyager 1 is the most distant object humans have ever made.", async () => (await gltf.loadAsync("/sky/gaia/craft/voyager.glb")).scene],
  ];
  const items: Placed[] = [], groups: THREE.Object3D[] = [];
  const results = await Promise.allSettled(list.map((x) => x[3]()));
  results.forEach((res, i) => {
    if (res.status !== "fulfilled") { console.error(list[i][0], res.reason); return; }
    const o = res.value;
    const box = new THREE.Box3().setFromObject(o), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
    o.position.sub(mid);
    const g = new THREE.Group(); g.add(o);
    const outer = new THREE.Group(); outer.add(g); g.scale.setScalar(13 / Math.max(size.x, size.y, size.z));
    outer.position.set((i - 1.5) * 19, 0, 0); ctx.scene.add(outer); groups.push(g);
    items.push({ name: list[i][0], sub: list[i][1], info: list[i][2], pos: outer.position, r: 3.6 });
  });
  if (!items.length) throw new Error("no spacecraft models loaded");
  return { items, eye: [0, 18, 70], bloom: 0.12, tick: (_t, dt) => groups.forEach((g) => { g.rotation.y += dt * 0.2; }) };
}

function hiRes(ctx: Ctx): Built {
  dome(ctx, 0.25);
  const light = new THREE.DirectionalLight(0xffffff, 3); light.position.set(-40, 25, 70);
  ctx.scene.add(light, new THREE.AmbientLight(0xffffff, 0.08));
  const list: [string, string, string][] = [["mercury", "Mercury", "Budha"], ["venus", "Venus", "Shukra"], ["moon", "Moon", "Chandra"], ["mars", "Mars", "Mangala"], ["phobos", "Phobos", "Moon of Mars"], ["deimos", "Deimos", "Moon of Mars"], ["ceres", "Ceres", "Dwarf planet"], ["jupiter", "Jupiter", "Guru"], ["io", "Io", "Moon of Jupiter"], ["europa", "Europa", "Moon of Jupiter"], ["ganymede", "Ganymede", "Moon of Jupiter"], ["saturn", "Saturn", "Shani"], ["tethys", "Tethys", "Moon of Saturn"], ["dione", "Dione", "Moon of Saturn"], ["rhea", "Rhea", "Moon of Saturn"], ["titan", "Titan", "Moon of Saturn"], ["pluto", "Pluto", "Yama"]];
  const geo = ctx.keep(new THREE.SphereGeometry(4, 128, 96)), meshes: THREE.Mesh[] = [];
  const items = list.map(([file, name, sub], i) => {
    const t = new THREE.TextureLoader().load(`/sky/gaia/tex/${file}.jpg`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ctx.keep(t);
    const m = new THREE.Mesh(geo, ctx.keep(new THREE.MeshStandardMaterial({ map: t, roughness: 1 })));
    m.position.set((i % 6 - 2.5) * 11.5, (1 - Math.floor(i / 6)) * 12, 0); ctx.scene.add(m); meshes.push(m);
    return { name, sub, info: "Surface map from Gaia Sky's high resolution texture pack. Sizes are not to scale here. Drag to see the night side, scroll to come closer.", pos: m.position, r: 3.2 };
  });
  return { items, eye: [0, 4, 72], bloom: 0.08, tick: (_t, dt) => meshes.forEach((m) => { m.rotation.y += dt * 0.05; }) };
}

async function moonTerrain(ctx: Ctx): Promise<Built> {
  dome(ctx, 0.25);
  const canvas = document.createElement("canvas"); canvas.width = 4096; canvas.height = 2048;
  const g = canvas.getContext("2d")!;
  await Promise.all(Array.from({ length: 32 }, async (_, i) => {
    const col = i % 8, row = Math.floor(i / 8);
    const bmp = await createImageBitmap(await (await raw(`vt-moon/tx_${col}_${row}.jpg`, ctx.signal)).blob());
    g.drawImage(bmp, col * 512, row * 512, 512, 512); bmp.close();
  }));
  const height = ctx.keep(new THREE.CanvasTexture(canvas));
  const map = new THREE.TextureLoader().load("/sky/gaia/tex/moon.jpg"); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; ctx.keep(map);
  const m = new THREE.Mesh(ctx.keep(new THREE.SphereGeometry(10, 512, 256)), ctx.keep(new THREE.MeshStandardMaterial({ map, displacementMap: height, displacementScale: 0.5, displacementBias: -0.25, bumpMap: height, bumpScale: 9, roughness: 1 })));
  ctx.scene.add(m);
  const light = new THREE.DirectionalLight(0xffffff, 3.4); light.position.set(-60, 12, 25);
  ctx.scene.add(light, new THREE.AmbientLight(0xffffff, 0.04));
  return { items: [{ name: "Chandra, with real terrain", sub: "Virtual texture", info: "The Moon's mountains and craters raised in 3D from NASA Lunar Reconnaissance Orbiter height data, loaded as 32 tiles. Heights are exaggerated.", pos: m.position, r: 5.5 }], eye: [0, 6, 33], bloom: 0.08, tick: (_t, dt) => { m.rotation.y += dt * 0.03; } };
}

function volumes(ctx: Ctx): Built {
  dome(ctx, 0.3);
  const earth = new THREE.Mesh(ctx.keep(new THREE.SphereGeometry(10, 128, 96)), ctx.keep(earthMaterial(ctx.tex, new THREE.Vector3(-0.8, 0.15, -0.6).normalize())));
  ctx.scene.add(earth);
  // Aurora: light gathered along each view ray through a thin shell, brightest in wavy ovals round both poles.
  const u = { t: { value: 0 } };
  ctx.scene.add(new THREE.Mesh(ctx.keep(new THREE.SphereGeometry(11.6, 128, 96)), ctx.keep(new THREE.ShaderMaterial({
    uniforms: u, vertexShader: VERT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    fragmentShader: `uniform float t; varying vec3 vW;
    vec2 hit(vec3 o, vec3 d, float r){ float b=dot(o,d), c=dot(o,o)-r*r, h=b*b-c; if(h<0.) return vec2(1.,-1.); h=sqrt(h); return vec2(-b-h,-b+h); }
    void main(){
      vec3 o=cameraPosition, d=normalize(vW-o);
      vec2 out2=hit(o,d,11.6), inn=hit(o,d,10.05);
      float a=max(out2.x,0.), b=out2.y; if(inn.x<inn.y && inn.x>0.) b=min(b,inn.x);
      vec3 sum=vec3(0.); float step_=(b-a)/40.;
      for(int i=0;i<40;i++){
        vec3 p=o+d*(a+(float(i)+.5)*step_); float r=length(p); vec3 n=p/r;
        float lon=atan(n.z,n.x), colat=acos(abs(n.y));
        float ring=.36+.045*sin(lon*5.+t*.35)+.03*sin(lon*11.-t*.6);
        float band=exp(-pow((colat-ring)/.05,2.));
        float curtain=.35+.65*pow(.5+.5*sin(lon*38.+sin(lon*7.+t*.8)*3.+t),2.);
        float h=(r-10.1)/1.5;
        vec3 c=mix(vec3(.12,1.,.42),vec3(.75,.2,1.),smoothstep(.25,.9,h));
        sum+=c*band*curtain*exp(-h*2.6)*step_*1.5;
      }
      gl_FragColor=vec4(sum,1.);
    }`,
  }))));
  return { items: [{ name: "Aurora", sub: "Volumetric light", info: "Particles from the Sun are steered by Earth's magnetic field toward both poles, where they make the air glow green and violet. Drag to look at the poles. This is a simulation." }], eye: [8, 19, 27], bloom: 0.55, tick: (t) => { u.t.value = t; } };
}

const GAIA: Record<string, (ctx: Ctx) => Built | Promise<Built>> = {
  nebulae, systems: extraSystems, clusters: clustersScene, pulsars: pulsarScene, nearby: nearbyGalaxies, oort, sso: dr4Asteroids, meshes: dustAndGas, craft: spacecraft, hires: hiRes, vt: moonTerrain, volumes,
  candidates: catalogue("candidates", "Exoplanet candidates", "8,260 stars, Gaia DR4", "Every dot is a star that may have a planet or companion, detected by Gaia from the star's tiny wobble. Candidates are not yet confirmed.", 4, 0.6),
  "dr4-1m": catalogue("dr4-1m", "Gaia DR4 1M", "13,19,402 stars", "The complete Gaia DR4 1M catalogue: every one of its 1.3 million stars is drawn here.", 1.5, 0.1),
  "dr4-4m": catalogue("dr4-4m", "Gaia DR4 4M", "12 lakh of 43 lakh stars", "A random 28% of the Gaia DR4 4M catalogue. The full set is too heavy for a web page.", 1.5, 0.1),
  "dr4-14m": catalogue("dr4-14m", "Gaia DR4 14M", "12 lakh of 1.47 crore stars", "A random sample of the Gaia DR4 14M catalogue. The full set is 1.9 GB.", 1.5, 0.1),
  "dr4-856m": catalogue("dr4-856m", "Gaia 856M", "50,000-star sample", "The full DR4 856M catalogue is 108 GB. This is a random sample of stars with the same parallax rule, taken from ESA's Gaia DR3 archive.", 2.2, 0.35),
  photdist: catalogue("photdist", "Photometric distances", "50,000-star sample", "Here each star's distance is estimated from its colour and brightness. The full DR4 set is 126 GB; this is a random sample from ESA's Gaia DR3 archive.", 2.2, 0.35),
  "dr4-2m": catalogue("dr4-2m", "Gaia DR4 2M", "10.8 lakh stars", "A random 55% of the Gaia DR4 2M catalogue, each star in its real direction.", 1.5, 0.1),
  "bright-11m": catalogue("bright-11m", "Gaia DR4 Bright 11M", "38,550-star sample", "The brighter stars Gaia sees. The full set is 1.4 GB; this is a random sample with a similar rule, from ESA's Gaia DR3 archive.", 2.2, 0.35),
  hipparcos: catalogue("hipparcos", "Hipparcos", "1,17,914 stars", "Every star with a usable distance from ESA's Hipparcos satellite, the mission before Gaia.", 1.8, 0.22),
  cns5: catalogue("cns5", "Nearby stars (CNS5)", "5,930 stars", "The Fifth Catalogue of Nearby Stars: the suns within about 80 light years of us.", 3, 0.6),
  gcns: catalogue("gcns", "Gaia nearby stars", "50,000-star sample", "Stars within about 330 light years. A sample from ESA's Gaia DR3 archive, in place of the 588 MB catalogue.", 2.2, 0.35),
  whitedwarfs: catalogue("whitedwarfs", "White dwarfs", "50,000-star sample", "What is left of suns like ours after they die: hot cores about the size of Earth. Selected by colour and brightness from ESA's Gaia DR3 archive, so a few may be other stars.", 2.2, 0.35),
  variables: catalogue("variables", "Pulsating stars", "16,385 stars", "RR Lyrae stars, which swell and shrink in less than a day and are used to measure distances. From ESA's Gaia DR3 archive.", 2.6, 0.5),
  gd1: catalogue("gd1", "GD-1 star stream", "1,365 stars", "A long ribbon of stars: the remains of a star cluster pulled apart by the Milky Way.", 4, 0.9),
  mwsc: catalogue("mwsc", "Clusters (MWSC)", "3,006 clusters", "Star clusters across the Milky Way, from Kharchenko and colleagues (2013).", 3.5, 0.7),
  ocdr2: catalogue("ocdr2", "Open clusters (DR2)", "2,017 clusters", "Families of young suns in the Milky Way's disk, from Gaia's second data release.", 3.5, 0.7),
  quasars: catalogue("quasars", "Gaia quasars", "1,61,712 of 8,10,562", "Quasars are giant black holes feeding at the hearts of far-off galaxies. A random fifth of the Gaia DR4 quasars with distances.", 1.6, 0.14),
  ruwe: catalogue("ruwe", "RUWE", "49,521-star sample", "Stars whose Gaia measurements fit a single steady star well (RUWE under 1.4). The full DR4 set is 143 GB; this is a random sample from ESA's Gaia DR3 archive.", 2.2, 0.35),
};

// ---- Everything at once: one scene centred on the Sun, with distance on a logarithmic scale.
const AU_PER_PC = 206265;
const reach = (au: number) => 22 * Math.log10(1 + au / 0.3);
function place(x: number, y: number, z: number) { // equatorial AU -> scene
  const d = Math.hypot(x, y, z), k = d ? reach(d) / d : 0;
  return axes(x * k, y * k, z * k);
}
function sky2scene(raDeg: number, decDeg: number, pc: number) {
  const a = raDeg * Math.PI / 180, b = decDeg * Math.PI / 180, d = pc * AU_PER_PC;
  return place(Math.cos(b) * Math.cos(a) * d, Math.cos(b) * Math.sin(a) * d, Math.sin(b) * d);
}

async function everything(ctx: Ctx): Promise<Built> {
  dome(ctx, 0.12);
  const now = new Date();
  // Points from a catalogue file already squeezed by build-gaia.py: undo that, then put them on the map's scale.
  const layer = async (file: string, k: number, s: number, unitAU: number, size: number, bright: number, tint?: number[]) => {
    const a = new Int16Array(await (await raw(`${file}.bin`, ctx.signal)).arrayBuffer()), n = a.length / 4;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const x = a[i * 4] / 150, y = a[i * 4 + 1] / 150, z = a[i * 4 + 2] / 150, r = Math.hypot(x, y, z) || 1;
      const d = s * (Math.pow(10, r / k) - 1) * unitAU / r;
      place(x * d, y * d, z * d).toArray(pos, i * 3);
      const c = tint ?? BINS[a[i * 4 + 3]] ?? BINS[2];
      col.set([c[0] * bright, c[1] * bright, c[2] * bright], i * 3);
    }
    points(ctx, pos, col, size);
  };
  const jobs: Promise<unknown>[] = [
    layer("dr4-1m", 26, 3, AU_PER_PC, 1.4, window.innerWidth < 700 ? 0.018 : 0.075),
    layer("candidates", 26, 3, AU_PER_PC, 2.6, 0.4, [0.3, 1, 0.65]),
    layer("clusters", 26, 30, AU_PER_PC, 2.8, 0.4, [1, 0.62, 0.25]),
    layer("pulsars", 26, 30, AU_PER_PC, 4.5, 0.8, [0.35, 0.95, 1]),
    layer("nearby-galaxies", 34, 120000, AU_PER_PC, 5, 0.65, [0.8, 0.65, 1]),
    layer("oort", 30, 4000, 1, 2, 0.25, [0.5, 0.75, 1]),
    layer("whitedwarfs", 26, 3, AU_PER_PC, 1.8, 0.1, [0.7, 0.85, 1]),
    layer("variables", 26, 3, AU_PER_PC, 2.4, 0.22, [1, 0.45, 0.8]),
    layer("gd1", 26, 30, AU_PER_PC, 3, 0.55, [0.6, 1, 0.9]),
    layer("mwsc", 26, 30, AU_PER_PC, 2.6, 0.25, [1, 0.6, 0.2]),
    layer("ocdr2", 26, 30, AU_PER_PC, 2.6, 0.25, [1, 0.72, 0.3]),
    layer("quasars", 34, 120000, AU_PER_PC, 1.7, 0.1, [0.95, 0.5, 1]),
  ];
  jobs.push((async () => { // galaxies of the Sloan survey, in millions of light years
    const f = await ctx.floats("galaxies.bin"), n = f.length / 3, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), u = 1e6 / 3.2616 * AU_PER_PC;
    for (let i = 0; i < n; i++) { place(f[i * 3] * u, f[i * 3 + 1] * u, f[i * 3 + 2] * u).toArray(pos, i * 3); col.set([0.2, 0.16, 0.3], i * 3); }
    points(ctx, pos, col, 1.8);
  })());
  jobs.push((async () => { // known exoplanets
    const rows = (await ctx.json("exoplanets.json")) as [string, number, number, number, number][];
    const pos = new Float32Array(rows.length * 3), col = new Float32Array(rows.length * 3);
    rows.forEach(([, x, y, z, ly], i) => { const d = ly / 3.2616 * AU_PER_PC; place(x * d, y * d, z * d).toArray(pos, i * 3); col.set([0.18, 0.7, 0.55], i * 3); });
    points(ctx, pos, col, 2.6);
  })());
  jobs.push((async () => { // Gaia DR4 asteroids: ecliptic orbital elements -> equatorial positions
    const f = new Float32Array(await (await raw("sso.bin", ctx.signal)).arrayBuffer()), n = f.length / 6;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), D = Math.PI / 180;
    for (let i = 0; i < n; i++) {
      const a = f[i * 6], e = f[i * 6 + 1], inc = f[i * 6 + 2] * D, om = f[i * 6 + 3] * D, w = f[i * 6 + 4] * D, M = f[i * 6 + 5] * D;
      let E = M;
      for (let k = 0; k < 6; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E);
      const cw = Math.cos(w), sw = Math.sin(w), co = Math.cos(om), so = Math.sin(om), ci = Math.cos(inc), si = Math.sin(inc);
      const ex = (co * cw - so * sw * ci) * x + (-co * sw - so * cw * ci) * y, ey = (so * cw + co * sw * ci) * x + (-so * sw + co * cw * ci) * y, ez = sw * si * x + cw * si * y;
      place(ex, ey * Math.cos(OB) - ez * Math.sin(OB), ey * Math.sin(OB) + ez * Math.cos(OB)).toArray(pos, i * 3);
      col.set([0.045, 0.036, 0.022], i * 3);
    }
    points(ctx, pos, col, 1.4);
  })());
  jobs.push((async () => { // dust and glowing gas surfaces
    for (const [name, color, opacity] of [["dust", 0xb8875a, 0.045], ["hii", 0xff3050, 0.03]] as const) {
      const buf = await (await raw(`mesh-${name}.bin`, ctx.signal)).arrayBuffer();
      const [nv, nf] = new Uint32Array(buf, 0, 2), v = new Int16Array(buf, 8, nv * 3);
      const off = 8 + Math.ceil(nv * 3 / 2) * 4, pos = new Float32Array(nv * 3);
      for (let i = 0; i < nv; i++) {
        const x = v[i * 3] / 600, y = v[i * 3 + 1] / 600, z = v[i * 3 + 2] / 600, r = Math.hypot(x, y, z) || 1;
        const d = 300 * (Math.pow(10, r / 40) - 1) * AU_PER_PC / r;
        place(x * d, y * d, z * d).toArray(pos, i * 3);
      }
      const geo = ctx.keep(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, off, nf), 1));
      ctx.scene.add(new THREE.Mesh(geo, ctx.keep(new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }))));
    }
  })());

  // The Milky Way's spiral disk (a model), in galactic coordinates around the galactic centre.
  {
    const n = 70000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const G = [[-0.0548755604, 0.4941094279, -0.867666149], [-0.8734370902, -0.44482963, -0.1980763734], [-0.4838350155, 0.7469822445, 0.4559837762]];
    let seed = 11;
    const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2831853 * rnd());
    for (let i = 0; i < n; i++) {
      const r = 1500 + Math.pow(rnd(), 0.8) * 14500, t = Math.floor(rnd() * 4) * Math.PI / 2 + Math.log(r / 1500) * 2.3 + gauss() * (rnd() < 0.72 ? 0.16 : 0.75);
      const g = [8200 + Math.cos(t) * r, Math.sin(t) * r, gauss() * 260];
      const e = G.map((row) => (row[0] * g[0] + row[1] * g[1] + row[2] * g[2]) * AU_PER_PC);
      place(e[0], e[1], e[2]).toArray(pos, i * 3);
      const b = 0.025 + rnd() * 0.055; col.set(rnd() < 0.55 ? [0.55 * b, 0.7 * b, b] : [b, 0.9 * b, 0.75 * b], i * 3);
    }
    points(ctx, pos, col, 1.8);
    const R = 16000, plane = ctx.keep(new THREE.PlaneGeometry(2, 2, 180, 180)), pp = plane.attributes.position;
    for (let i = 0; i < pp.count; i++) {
      const g = [8200 + pp.getX(i) * R, pp.getY(i) * R, 0];
      const e = G.map((row) => (row[0] * g[0] + row[1] * g[1] + row[2] * g[2]) * AU_PER_PC);
      const v = place(e[0], e[1], e[2]); pp.setXYZ(i, v.x, v.y, v.z);
    }
    const disk = new THREE.Mesh(plane, galaxyMaterial(ctx, galaxyLook("milky way"), 0.3));
    disk.frustumCulled = false; ctx.scene.add(disk);
  }

  // Sun, planets and their orbits, at today's real positions.
  const star = sun(ctx, 1.7, "#ffab40");
  const items: Placed[] = [];
  const planetList: [string, Body, string, number, number][] = [["Mercury", Body.Mercury, "mercury.jpg", 0.32, 88], ["Venus", Body.Venus, "venus_atmosphere.jpg", 0.5, 225], ["Earth", Body.Earth, "earth_daymap.jpg", 0.6, 365], ["Mars", Body.Mars, "mars.jpg", 0.45, 687], ["Jupiter", Body.Jupiter, "jupiter.jpg", 1.25, 4333], ["Saturn", Body.Saturn, "saturn.jpg", 1.05, 10759], ["Uranus", Body.Uranus, "uranus.jpg", 0.8, 30687], ["Neptune", Body.Neptune, "neptune.jpg", 0.78, 60190]];
  const at = (b: Body, d: Date) => { const v = HelioVector(b, d); return place(v.x, v.y, v.z); };
  let earthPos = new THREE.Vector3(), earth: THREE.Mesh | null = null;
  const bodies: Record<string, { pos: THREE.Vector3; r: number }> = {};
  for (const [name, body, file, r, days] of planetList) {
    const m = planet(ctx, file, r);
    m.position.copy(at(body, now));
    if (name === "Earth") { earthPos = m.position; earth = m; }
    if (name === "Saturn") {
      const rg = ctx.keep(new THREE.RingGeometry(r * 1.24, r * 2.27, 128)), p = rg.attributes.position, uv = rg.attributes.uv;
      for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) / r - 1.24) / 1.03, 0.5);
      const ring = new THREE.Mesh(rg, ctx.keep(new THREE.MeshBasicMaterial({ map: ctx.tex("ring.png"), transparent: true, side: THREE.DoubleSide, depthWrite: false })));
      ring.rotation.x = -Math.PI / 2 + 0.47; m.add(ring);
    }
    const path = Array.from({ length: 241 }, (_, i) => at(body, new Date(now.getTime() + (i / 240) * days * 864e5)));
    ctx.scene.add(new THREE.Line(ctx.keep(new THREE.BufferGeometry().setFromPoints(path)), ctx.keep(new THREE.LineBasicMaterial({ color: 0xe3b75e, transparent: true, opacity: 0.28 }))));
    bodies[name] = { pos: m.position, r };
  }

  // Around Earth: the Moon and every active satellite.
  const gv = GeoVector(Body.Moon, now, true), moonDir = axes(gv.x, gv.y, gv.z).normalize();
  const moon = planet(ctx, "moon.jpg", 0.17);
  moon.position.copy(earthPos).addScaledVector(moonDir, 2.3);
  jobs.push((async () => {
    const sat = await import("satellite.js");
    const lines = (await ctx.text("satellites.txt")).split(/\r?\n/), out: number[] = [], col: number[] = [];
    for (let i = 0; i + 2 < lines.length; i += 3) {
      const p = sat.propagate(sat.twoline2satrec(lines[i + 1], lines[i + 2]), now)?.position;
      if (!p || typeof p === "boolean" || !Number.isFinite(p.x)) continue;
      const d = Math.hypot(p.x, p.y, p.z), k = 0.6 * (1 + 0.55 * Math.log10(1 + Math.max(0, d - 6371) / 300)) / d;
      const v = axes(p.x * k, p.y * k, p.z * k).add(earthPos);
      out.push(v.x, v.y, v.z); col.push(...(lines[i].startsWith("STARLINK") ? [0.12, 0.28, 0.55] : [0.55, 0.38, 0.1]));
    }
    points(ctx, new Float32Array(out), new Float32Array(col), 1.4);
  })());

  // Nebula photographs, black holes, and the named stars of jyotisha.
  jobs.push((async () => {
    const list = (await (await raw("nebulae.json", ctx.signal)).json()) as Named[];
    for (const x of list) {
      const r = Math.hypot(x.p[0], x.p[1], x.p[2]) || 1, pos = axes(x.p[0], x.p[1], x.p[2]).normalize().multiplyScalar(reach(x.ly / 3.2616 * AU_PER_PC));
      if (!Number.isFinite(pos.x) || !r) continue;
      const t = new THREE.TextureLoader().load(`/sky/gaia/nebulae/${x.img}`); t.colorSpace = THREE.SRGBColorSpace; ctx.keep(t);
      const s = new THREE.Sprite(ctx.keep(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 })));
      s.scale.setScalar(5.5); s.position.copy(pos); ctx.scene.add(s);
    }
  })());
  const holes: [number, number, number][] = [[266.417, -29.008, 8200], [187.706, 12.391, 16.8e6], [299.59, 35.2, 2200], [262.17, -0.58, 478]];
  for (const [ra, dec, pc] of holes) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(ctx.keep(new THREE.SphereGeometry(1, 48, 32)), ctx.keep(new THREE.MeshBasicMaterial({ color: 0x000000 }))));
    const ring = new THREE.Mesh(ctx.keep(new THREE.RingGeometry(1.25, 2.7, 96)), ctx.keep(new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.75, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })));
    ring.rotation.x = 1.25; g.add(ring);
    g.position.copy(sky2scene(ra, dec, pc)); ctx.scene.add(g);
  }
  jobs.forEach((j) => void j.catch(() => {})); // leaving the page aborts these; Promise.all below still reports real failures
  const marks = (await (await fetch("/sky/stars.json", { signal: ctx.signal })).json()) as { marks: { name: string; group: string; western: string; p: [number, number, number]; ly: number }[] };
  const nak = marks.marks.filter((m) => m.group === "nakshatra" || m.group === "rishi" || m.name === "Dhruva" || m.name === "Agastya");
  const npos = new Float32Array(nak.length * 3), ncol = new Float32Array(nak.length * 3);
  const starItems: Placed[] = nak.map((m, i) => {
    const pos = place(m.p[0] * AU_PER_PC, m.p[1] * AU_PER_PC, m.p[2] * AU_PER_PC);
    pos.toArray(npos, i * 3); ncol.set([1, 0.78, 0.3], i * 3);
    return { name: m.name, sub: `${m.group === "nakshatra" ? "Nakshatra" : m.group === "rishi" ? "Saptarishi" : "Star"} · ${m.western}`, info: `About ${m.ly.toLocaleString("en-IN")} light years from us.`, pos, r: 3, range: [0, 120], list: false };
  });
  points(ctx, npos, ncol, 7);

  // Rings that say how far out you are.
  for (const au of [1, 30, 1e4, AU_PER_PC, 100 * AU_PER_PC, 1e4 * AU_PER_PC, 1e6 * AU_PER_PC, 6e8 * AU_PER_PC]) {
    const r = reach(au), pts = Array.from({ length: 181 }, (_, i) => new THREE.Vector3(Math.cos(i / 180 * 6.2832) * r, 0, Math.sin(i / 180 * 6.2832) * r));
    ctx.scene.add(new THREE.Line(ctx.keep(new THREE.BufferGeometry().setFromPoints(pts)), ctx.keep(new THREE.LineBasicMaterial({ color: 0x6f86c9, transparent: true, opacity: 0.16 }))));
  }

  await Promise.all(jobs);

  const voyagerDir = sky2scene(258, 12.2, 1).normalize().multiplyScalar(reach(172));
  const PLANET_FACTS: Record<string, string> = {
    Mercury: "Budha. The smallest planet: a cratered ball of rock and iron. A year lasts 88 days.",
    Venus: "Shukra. About Earth's size, under thick acid cloud, at 465 °C. It spins backwards.",
    Mars: "Mangala. A cold red desert with a volcano 22 km high and two small moons.",
    Jupiter: "Guru. Wider than 11 Earths, with a storm larger than our planet. Its large moons circle it here.",
    Saturn: "Shani. A gas giant with rings of ice. Titan, its largest moon, is bigger than Mercury.",
    Uranus: "An ice giant tipped on its side, so each pole gets 42 years of daylight.",
    Neptune: "An ice giant with the fastest winds known on any planet, over 2,000 km an hour.",
  };
  const stops: Placed[] = [
    { name: "Earth", sub: "Prithvi · where we stand", info: "Our world, with its Moon and about 15,000 working satellites around it. Start here and scroll out.", pos: earthPos, r: 0.75, range: [0, 190] },
    { name: "Moon", sub: "Chandra · 1.3 light seconds", info: "Our Moon, in its real direction from Earth today.", pos: moon.position, r: 0.3, range: [0, 40] },
    { name: "Sun", sub: "Surya · 8 light minutes", info: "Our star, at the centre of this map.", pos: star.position, r: 2.4, range: [0, 260] },
    ...["Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"].map((n) => ({ name: n, sub: "Planet", info: `${PLANET_FACTS[n]} Shown at its real position today, on its real orbit.`, pos: bodies[n].pos, r: bodies[n].r * 1.3, range: [0, 130] as [number, number] })),
    { name: "Asteroid belt", sub: "2,71,781 bodies from Gaia DR4", info: "The band of rock between Mars and Jupiter.", pos: place(2.7, 0, 0), r: 5, range: [25, 210] },
    { name: "Voyager 1", sub: "Farthest human-made object", info: "Launched in 1977, now about 172 times Earth's distance from the Sun.", pos: voyagerDir, r: 3, range: [0, 230] },
    { name: "Oort cloud", sub: "About 1 light year out", info: "A shell of icy bodies thought to surround the solar system. These points are a simulation.", pos: axes(0, 0, reach(2.5e4)), r: 17, range: [120, 420] },
    { name: "Nearest stars", sub: "4 light years and more", info: "Beyond this shell begin the other suns. Gold dots are the nakshatras and the Saptarishi, green are stars that may have planets.", pos: sky2scene(217.43, -62.68, 1.3), r: 14, range: [130, 450] },
    ...starItems,
    { name: "Alpha Centauri", sub: "Star · the nearest sun-like stars, 4.37 light years", info: "Two suns much like ours, Alpha Centauri A and B, circling each other, with the red dwarf Proxima far out around both. Coordinates: RA 219.90°, Dec -60.83°, distance 4.37 light years.", pos: sky2scene(219.9, -60.83, 1.34), r: 3, range: [60, 380] },
    { name: "Orion Nebula", sub: "1,300 light years", info: "A nursery where new stars are being born. The photographs floating at this depth are nebulae, each in its real direction.", pos: sky2scene(83.82, -5.39, 412), r: 9, range: [130, 520] },
    { name: "Galactic centre", sub: "Sagittarius A* · 26,000 light years", info: "The heart of the Milky Way, with a black hole of about 4 million Suns. The spiral disk drawn around it is a model of our galaxy.", pos: sky2scene(266.417, -29.008, 8200), r: 10, range: [150, 620] },
    { name: "Akash Ganga (Milky Way)", sub: "Our galaxy · 1 lakh light years wide", info: galaxyLook("milky way").info + " Nobody can photograph it from outside, so its texture is a model of its measured shape.", pos: sky2scene(105, 25, 9000), r: 34, range: [150, 700] },
    { name: "Cygnus X-1", sub: "Black hole · 7,200 light years", info: "A black hole of about 21 Suns, pulling gas off a blue supergiant.", pos: sky2scene(299.59, 35.2, 2200), r: 5, range: [120, 380], list: false },
    { name: "Andromeda", sub: "25 lakh light years", info: "The nearest large galaxy. Violet dots are the 856 galaxies of our neighbourhood.", pos: sky2scene(10.68, 41.27, 7.8e5), r: 14, range: [180, 720] },
    { name: "M87*", sub: "Black hole · 5.5 crore light years", info: "6.5 billion Suns in mass. The first black hole ever imaged.", pos: sky2scene(187.706, 12.391, 16.8e6), r: 10, range: [200, 760] },
    { name: "The cosmic web", sub: "Up to 200 crore light years", info: "60,000 galaxies from the Sloan survey, gathered into threads and walls. The empty wedges are sky the survey did not cover.", pos: sky2scene(185, 25, 3.5e8), r: 30, range: [250, 1600] },
  ];
  // Every named object at its own coordinates (right ascension, declination, distance), each tied back to the Sun by a thread.
  {
    const placed: Placed[] = [], ends: number[] = [], tints: number[] = [];
    const fmt = (ly: number) => ly >= 1e7 ? `${(ly / 1e7).toLocaleString("en-IN", { maximumFractionDigits: 1 })} crore light years` : ly >= 1e5 ? `${(ly / 1e5).toLocaleString("en-IN", { maximumFractionDigits: 1 })} lakh light years` : `${ly.toLocaleString("en-IN", { maximumFractionDigits: 1 })} light years`;
    const add = (kind: string, name: string, pos: THREE.Vector3, ly: number, info: string, tint: number[], range: [number, number], r: number, at?: [number, number]) => {
      if (!Number.isFinite(pos.x) || pos.lengthSq() < 1 || placed.some((x) => x.name === name) || stops.some((x) => x.name === name)) return false;
      let ra = at?.[0], dec = at?.[1];
      if (ra == null || dec == null) { const u = pos.clone().normalize(); ra = (Math.atan2(-u.z, u.x) * 180 / Math.PI + 360) % 360; dec = Math.asin(u.y) * 180 / Math.PI; }
      placed.push({ kind, name, sub: fmt(ly), info: `${info} Coordinates: RA ${ra.toFixed(2)}°, Dec ${dec.toFixed(2)}°, distance ${fmt(ly)}.`, pos, r, range });
      ends.push(0, 0, 0, pos.x, pos.y, pos.z); tints.push(...tint.map((v) => v * 0.02), ...tint.map((v) => v * 0.32));
      return true;
    };
    const fromFile = async (file: string) => (await (await raw(file, ctx.signal)).json()) as Named[];
    const dirOf = (x: Named) => axes(x.p[0], x.p[1], x.p[2]).normalize().multiplyScalar(reach(x.ly / 3.2616 * AU_PER_PC));

    const sunsList: [string, number, number, number, string, number, string][] = [
      ["Proxima Centauri", 217.43, -62.68, 1.301, "#ff5a2a", 0.8, "A red dwarf, the nearest sun after ours."],
      ["Sirius A and B", 101.29, -16.72, 2.64, "#bcd2ff", 1.3, "A white star with a white dwarf, a dead sun the size of Earth, circling it."],
      ["Vega (Abhijit)", 279.23, 38.78, 7.68, "#9dbdff", 1.4, "A blue-white sun that spins so fast it bulges at the middle."],
      ["Betelgeuse", 88.79, 7.41, 153, "#ff3d14", 2.6, "A red supergiant, roughly 750 times as wide as our Sun."],
      ["Rigel", 78.63, -8.2, 264, "#6f9dff", 2.3, "A blue supergiant, over 100,000 times as bright as our Sun."],
      ["Alpha Centauri B", 219.9, -60.84, 1.34, "#ffb76b", 0.95, "An orange sun, the partner of Alpha Centauri A. The two circle each other every 80 years."],
      ["Barnard's Star", 269.45, 4.69, 1.83, "#ff5a2a", 0.75, "A dim red dwarf, and the fastest-moving star across our sky."],
      ["Wolf 359", 164.12, 7.01, 2.41, "#ff4a20", 0.7, "One of the faintest and nearest red dwarfs."],
      ["Lalande 21185", 165.83, 35.97, 2.55, "#ff6a35", 0.75, "A nearby red dwarf with known planets."],
      ["Epsilon Eridani", 53.23, -9.46, 3.22, "#ffaa5c", 1, "A young orange sun with a disk of dust around it."],
      ["61 Cygni", 316.72, 38.75, 3.5, "#ffa050", 0.95, "A pair of orange suns: the first star whose distance was measured, in 1838."],
      ["Procyon", 114.83, 5.22, 3.51, "#fff2d0", 1.25, "A bright yellow-white sun with a white dwarf companion."],
      ["Tau Ceti", 26.02, -15.94, 3.65, "#ffd590", 1, "A sun much like ours, with candidate planets."],
      ["Altair (Shravana)", 297.7, 8.87, 5.13, "#cfe0ff", 1.3, "A white sun spinning once every nine hours."],
      ["Fomalhaut", 344.41, -29.62, 7.7, "#c5d8ff", 1.35, "A white sun inside a great ring of dust and ice."],
      ["Pollux", 116.33, 28.03, 10.4, "#ffb060", 1.6, "An orange giant with a known planet."],
      ["Arcturus (Swati)", 213.92, 19.18, 11.3, "#ff9a3c", 1.8, "An orange giant about 25 times as wide as our Sun."],
      ["Capella", 79.17, 46.0, 13.1, "#ffd27a", 1.7, "Two yellow giants circling each other, with two red dwarfs farther out."],
      ["Aldebaran (Rohini)", 68.98, 16.51, 20, "#ff8a2e", 1.9, "An orange giant about 44 times as wide as our Sun."],
      ["Regulus (Magha)", 152.09, 11.97, 24.3, "#9fbcff", 1.5, "A blue-white sun at the heart of Simha."],
      ["Achernar", 24.43, -57.24, 42.8, "#8fb0ff", 1.6, "A blue sun spinning so fast that it is far wider at its equator."],
      ["Spica (Chitra)", 201.3, -11.16, 77, "#7fa4ff", 1.8, "Two blue suns circling each other every four days."],
      ["Canopus (Agastya)", 95.99, -52.7, 95, "#fff6dc", 2.2, "The second brightest star in the night sky, a white supergiant."],
      ["Polaris (Dhruva)", 37.95, 89.26, 133, "#fff0c0", 1.9, "The pole star. The sky appears to turn around it."],
      ["Antares (Jyeshtha)", 247.35, -26.43, 170, "#ff3d14", 2.5, "A red supergiant about 700 times as wide as our Sun."],
      ["Deneb", 310.36, 45.28, 800, "#d5e3ff", 2.4, "A white supergiant, among the most luminous stars you can see by eye."],
      ["Neutron star RX J1856", 284.15, -37.91, 123, "#cfe6ff", 0.5, "The crushed core of an exploded sun, about 20 km wide."],
    ];
    for (const [name, ra, dec, pc, color, size, info] of sunsList) {
      const pos = sky2scene(ra, dec, pc);
      if (add("Different suns", name, pos, pc * 3.2616, info, [1, 0.75, 0.35], [70, 380], size * 2.2, [ra, dec])) sun(ctx, size, color).position.copy(pos);
    }

    const sys = (await (await raw("systems.json", ctx.signal)).json()) as { name: string; color: number[]; ly: number; ra: number; dec: number; planets: { name: string; au: number }[] }[];
    for (const s of sys) {
      if (!s.ly) continue;
      const pos = sky2scene(s.ra, s.dec, s.ly / 3.2616);
      if (!add("Other solar systems", s.name, pos, s.ly, `Another sun with ${s.planets.length} known planet${s.planets.length > 1 ? "s" : ""}: ${s.planets.map((p) => p.name).join(", ")}.`, [0.3, 1, 0.65], [85, 330], 2.2, [s.ra, s.dec])) continue;
      const g = new THREE.Group(); g.position.copy(pos); g.rotation.set(0.5, 0, 0.3);
      const core = sun(ctx, 0.55, `#${new THREE.Color(s.color[0], s.color[1], s.color[2]).getHexString()}`); g.add(core);
      s.planets.forEach((p, k) => {
        const rr = 1.05 + k * 0.42;
        const pts = Array.from({ length: 65 }, (_, j) => new THREE.Vector3(Math.cos(j / 64 * 6.2832) * rr, 0, Math.sin(j / 64 * 6.2832) * rr));
        g.add(new THREE.Line(ctx.keep(new THREE.BufferGeometry().setFromPoints(pts)), ctx.keep(new THREE.LineBasicMaterial({ color: 0x55d6a0, transparent: true, opacity: 0.4 }))));
        const pm = new THREE.Mesh(ctx.keep(new THREE.SphereGeometry(0.17, 20, 14)), ctx.keep(new THREE.MeshBasicMaterial({ map: ctx.tex(`rock${k % 4 + 1}.jpg`) })));
        pm.position.set(Math.cos(k * 2.4) * rr, 0, Math.sin(k * 2.4) * rr); g.add(pm);
      });
      ctx.scene.add(g);
    }

    for (const x of await fromFile("nebulae.json")) add("Nebulae", x.name, dirOf(x), x.ly, "A cloud where suns are born, or what one leaves behind when it dies.", [1, 0.4, 0.55], [130, 450], 3.5);
    for (const x of await fromFile("clusters.json")) add("Star clusters", x.name, dirOf(x), x.ly, "A family of suns born together.", [1, 0.62, 0.25], [120, 430], 3);
    for (const x of await fromFile("pulsars.json")) add("Pulsars", x.name, dirOf(x), x.ly, "A spinning neutron star that flashes like a lighthouse.", [0.35, 0.95, 1], [150, 470], 3);

    const holeList: [string, number, number, number, string][] = [["Sagittarius A*", 266.417, -29.008, 8200, "The black hole at the centre of our Milky Way."], ["Cygnus X-1 black hole", 299.59, 35.2, 2200, "About 21 Suns in mass."], ["Gaia BH1", 262.17, -0.58, 478, "About 10 Suns in mass, one of the closest known."], ["Gaia BH3", 294.83, 14.93, 590, "About 33 Suns in mass, announced in 2024."], ["M87* black hole", 187.706, 12.391, 16.8e6, "About 6.5 billion Suns in mass."]];
    for (const [name, ra, dec, pc, info] of holeList) {
      const pos = sky2scene(ra, dec, pc);
      if (add("Black holes", name, pos, pc * 3.2616, info, [1, 0.5, 0.12], [110, 800], 4, [ra, dec]) && name === "Gaia BH3") {
        const m = new THREE.Mesh(ctx.keep(new THREE.SphereGeometry(1, 48, 32)), ctx.keep(new THREE.MeshBasicMaterial({ color: 0x000000 }))); m.position.copy(pos);
        const ring = new THREE.Mesh(ctx.keep(new THREE.RingGeometry(1.25, 2.7, 96)), ctx.keep(new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.75, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })));
        ring.rotation.x = 1.25; m.add(ring); ctx.scene.add(m);
      }
    }

    for (const h of (await (await raw("dr4-black-holes.json", ctx.signal)).json()) as { name: string; ra: number; dec: number; pc: number }[])
      add("Black holes", h.name, sky2scene(h.ra, h.dec, h.pc), h.pc * 3.2616, "A black hole or black hole candidate from the Gaia DR4 catalogue, found by how it tugs on its companion star.", [1, 0.5, 0.12], [110, 500], 4, [h.ra, h.dec]);

    // Other Milky Ways: each named galaxy gets a small spiral at its coordinates.
    const spiral = (pos: THREE.Vector3, size: number, seed0: number) => {
      const n = 2600, pp = new Float32Array(n * 3), cc = new Float32Array(n * 3);
      let seed = seed0;
      const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
      const e = new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3), v = new THREE.Vector3();
      for (let i = 0; i < n; i++) {
        const r = Math.pow(rnd(), 1.3) * size, t = Math.floor(rnd() * 2) * Math.PI + Math.log(1 + r / size * 8) * 2.4 + (rnd() - 0.5) * 0.9;
        v.set(Math.cos(t) * r, (rnd() - 0.5) * size * 0.14 * (1 - r / size), Math.sin(t) * r).applyEuler(e).add(pos).toArray(pp, i * 3);
        const w = 1 - r / size, b = 0.16 + 0.3 * rnd(); cc.set([b * (0.6 + 0.4 * w), b * (0.62 + 0.25 * w), b], i * 3);
      }
      points(ctx, pp, cc, 2);
    };
    let gi = 1;
    for (const x of await fromFile("nearby-galaxies.json")) {
      const pos = dirOf(x);
      if (add("Other galaxies", x.name, pos, x.ly, galaxyLook(x.name).info + " The close-up is a model of its structure.", [0.75, 0.6, 1], [180, 780], 7)) spiral(pos, 6.5, ++gi * 97);
    }
    const m87 = sky2scene(187.706, 12.391, 16.8e6).multiplyScalar(1.012);
    if (add("Other galaxies", "Messier 87", m87, 5.5e7, galaxyLook("M87").info + " The close-up is a model of its structure.", [0.75, 0.6, 1], [200, 800], 8, [187.71, 12.39])) spiral(m87, 7.5, 4242);

    const geo = ctx.keep(new THREE.BufferGeometry());
    geo.setAttribute("position", new THREE.Float32BufferAttribute(ends, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(tints, 3));
    ctx.scene.add(new THREE.LineSegments(geo, ctx.keep(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }))));
    for (const [name, sub, info] of CLIMATES) placed.push({ kind: "Planet climates (ExoPlaSim)", name, sub, info: `${info} An illustration of this ExoPlaSim planet type, not output from the model, so it has no coordinates.` });
    placed.push({ kind: "Wormholes", name: "Wormholes", sub: "No known coordinates", info: "Wormholes are allowed by Einstein's equations, but none has ever been found anywhere in the sky, so there is no true place to put one on this map. You can see an illustration under “Look at one thing at a time”." });
    stops.push(...placed);
  }
  items.push(...stops);
  items.unshift({ name: "All of existence", sub: "Brahmanda · everything at once", info: "Every dataset on this page in one picture, with the Sun at the centre. The scale is logarithmic: each step outward is many times farther than the last, which is how a satellite and a galaxy fit on one screen. Scroll or pinch to travel, or pick a stop." });
  return {
    items, eye: [330, 300, 640], bloom: window.innerWidth < 700 ? 0.08 : 0.3,
    tick: (_t, dt) => { star.rotation.y += dt * 0.03; if (earth) earth.rotation.y += dt * 0.04; },
  };
}

// ---- Full-screen close-up of one clicked object.
function seeded(text: string) {
  let seed = 7;
  for (const ch of text) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
}
// ---- Galaxies and planets drawn with their own surface detail.
type GalaxyLook = { arms: number; wind: number; bar: number; bulge: number; dust: number; ring: number; ell: number; jet?: boolean; companion?: boolean; flat: number; info: string };
const GALAXIES: [RegExp, GalaxyLook][] = [
  [/milky|akash/i, { arms: 4, wind: 2.6, bar: 1, bulge: 1, dust: 0.85, ring: 0, ell: 0, flat: 1, info: "A barred spiral about 1 lakh light years wide. We live in the Orion Arm, about 26,000 light years from the centre." }],
  [/andromeda|m31/i, { arms: 2, wind: 3.4, bar: 0, bulge: 1.5, dust: 0.95, ring: 0.45, ell: 0, flat: 1, info: "Tightly wound arms with a bright ring of star birth, around a large golden bulge. About a trillion stars." }],
  [/bode|m81/i, { arms: 2, wind: 2.5, bar: 0, bulge: 1.7, dust: 0.6, ring: 0, ell: 0, flat: 1, info: "A grand spiral: two clean, symmetric arms around a big bright core." }],
  [/pinwheel|m101/i, { arms: 5, wind: 1.7, bar: 0, bulge: 0.45, dust: 0.55, ring: 0, ell: 0, flat: 1, info: "A loose, wide spiral with many arms, a small core and thousands of pink star-forming clouds." }],
  [/whirlpool|m51/i, { arms: 2, wind: 2, bar: 0, bulge: 0.8, dust: 0.9, ring: 0, ell: 0, companion: true, flat: 1, info: "Two strong arms, stretched by the pull of a smaller companion galaxy, NGC 5195." }],
  [/sombrero|m104/i, { arms: 2, wind: 8, bar: 0, bulge: 3.2, dust: 1, ring: 1, ell: 0.35, flat: 1, info: "A huge glowing bulge circled by a dark belt of dust, like the brim of a hat." }],
  [/sculptor/i, { arms: 3, wind: 2.2, bar: 0.6, bulge: 0.55, dust: 1, ring: 0, ell: 0, flat: 1, info: "A dusty starburst galaxy, making new suns unusually fast." }],
  [/centaurus/i, { arms: 2, wind: 9, bar: 0, bulge: 4.5, dust: 1, ring: 0.8, ell: 1, jet: true, flat: 0.8, info: "A giant elliptical galaxy that swallowed a spiral: a dark dust lane crosses it, and jets shoot out from its black hole." }],
  [/87/, { arms: 0, wind: 0, bar: 0, bulge: 5.5, dust: 0, ring: 0, ell: 1, jet: true, flat: 0.88, info: "A giant ball of old golden stars with no arms. A jet about 5,000 light years long shoots out from its black hole." }],
];
const galaxyLook = (name: string) => GALAXIES.find(([re]) => re.test(name))?.[1] ?? GALAXIES[2][1];
function galaxyMaterial(ctx: Ctx, g: GalaxyLook, gain: number) {
  return ctx.keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { arms: { value: g.arms }, wind: { value: g.wind }, bar: { value: g.bar }, bulge: { value: g.bulge }, dust: { value: g.dust }, ring: { value: g.ring }, ell: { value: g.ell }, gain: { value: gain } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float arms,wind,bar,bulge,dust,ring,ell,gain; varying vec2 vUv; ${NOISE}
    void main(){ vec2 p=(vUv-.5)*2.; float r=length(p); if(r>1.) discard;
      float a=r<1e-4?0.:atan(p.y,p.x); vec3 q=vec3(p*4.5,1.7); float n=fbm(q), n2=fbm(q*3.+9.);
      float ph=arms*(a-wind*log(r+.04))+(n-.5)*3.2;
      float arm=pow(max(.5+.5*cos(ph),1e-4),2.2)*step(.5,arms);
      float disk=exp(-r*2.7)*(1.-smoothstep(.72,1.,r))*(1.-ell*.85);
      vec3 c=mix(vec3(1.,.82,.58),vec3(.5,.68,1.),smoothstep(.12,.55,r))*disk*(.28+1.7*arm)*(.55+.9*n2);
      float knots=smoothstep(.66,.8,fbm(q*7.+3.))*arm*disk;
      c+=vec3(1.,.28,.48)*knots*3.2;
      c+=vec3(1.,.78,.5)*exp(-r*r*34./bulge)*1.25;
      c+=vec3(1.,.8,.55)*bar*exp(-(p.x*p.x*13.+p.y*p.y*150.))*.85;
      float lane=smoothstep(.45,.95,.5+.5*cos(ph+1.05))*smoothstep(.32,.68,n2)*smoothstep(.06,.2,r)*step(.5,arms);
      c*=1.-dust*lane*.9;
      float rb=(r-.62)*9.; float band=exp(-rb*rb);
      if(ring>.6) c*=1.-band*.93*(.6+.6*n2); else c+=vec3(.6,.72,1.)*band*ring*(.5+n2)*.8;
      c=clamp(c*gain,0.,8.); if(!(c.r>=0.&&c.g>=0.&&c.b>=0.)) c=vec3(0.);
      gl_FragColor=vec4(c,1.);
    }`,
  }));
}
function galaxyCloseUp(ctx: Ctx, name: string) {
  const look = galaxyLook(name), rnd = seeded(name), R = 30;
  const whole = new THREE.Group(), spin = new THREE.Group();
  whole.add(spin); ctx.scene.add(whole);
  const disk = new THREE.Mesh(ctx.keep(new THREE.PlaneGeometry(R * 2, R * 2)), galaxyMaterial(ctx, look, look.ell > 0.9 ? 0.55 : 0.8));
  disk.rotation.x = -Math.PI / 2; spin.add(disk);
  const n = 70000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const g = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2831853 * rnd());
  for (let i = 0; i < n; i++) {
    let x, y, z, c: number[];
    if (!look.arms || rnd() < 0.14 + look.ell * 0.7) { const s = 1.9 * Math.sqrt(look.bulge) * (look.ell > 0.9 ? 1.5 : 1); x = g() * s; y = g() * s * 0.55 * look.flat; z = g() * s; c = [1, 0.8, 0.55]; }
    else {
      const rr = 0.06 + Math.pow(rnd(), 1.15) * 0.88;
      // Same curve as the arms in the texture, so the stars sit on them.
      const a = look.wind * Math.log(rr + 0.04) + Math.floor(rnd() * look.arms) * 6.2832 / look.arms + g() * (rnd() < 0.7 ? 0.14 : 0.65);
      x = Math.cos(a) * rr * R; z = -Math.sin(a) * rr * R; y = g() * (0.3 + 1.1 * Math.exp(-rr * 5));
      c = rnd() < 0.05 ? [1, 0.38, 0.55] : rnd() < 0.55 ? [0.55, 0.7, 1] : [1, 0.93, 0.8];
    }
    pos.set([x, y, z], i * 3);
    const b = (0.05 + rnd() * 0.13) * (look.ell > 0.9 ? 0.45 : 1); col.set([c[0] * b, c[1] * b, c[2] * b], i * 3);
  }
  spin.add(points(ctx, pos, col, 1.8));
  const items: Placed[] = [];
  if (look.companion) {
    const small = new THREE.Mesh(ctx.keep(new THREE.PlaneGeometry(22, 22)), galaxyMaterial(ctx, { ...look, arms: 0, bar: 0, ring: 0, bulge: 3, dust: 0, ell: 1 }, 0.55));
    small.position.set(32, 3, -12); small.rotation.x = -1.2; whole.add(small);
    items.push({ name: "NGC 5195", sub: "", info: "", pos: small.position });
  }
  if (look.jet) for (const side of [1, -1]) {
    const jet = new THREE.Mesh(ctx.keep(new THREE.ConeGeometry(1.6, 34, 48, 1, true)), ctx.keep(new THREE.MeshBasicMaterial({ color: 0x6fb6ff, transparent: true, opacity: side > 0 ? 0.3 : 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })));
    jet.position.y = side * 17; if (side > 0) jet.rotation.x = Math.PI; whole.add(jet);
  }
  if (/milky|akash/i.test(name)) {
    const a = 2.3, here = new THREE.Vector3(Math.cos(a) * R * 0.52, 0.6, Math.sin(a) * R * 0.52);
    const dot = new THREE.Mesh(ctx.keep(new THREE.SphereGeometry(0.35, 24, 16)), ctx.keep(new THREE.MeshBasicMaterial({ color: 0xffc04d })));
    dot.position.copy(here); whole.add(dot);
    items.push({ name: "You are here · Surya", sub: "", info: "", pos: here }, { name: "Sagittarius A*", sub: "", info: "", pos: new THREE.Vector3() });
  }
  return { items, labels: true, limits: [8, 190] as [number, number], eye: (look.ring > 0.6 ? [0, 14, 68] : [0, 38, 58]) as [number, number, number], bloom: 0.28, tick: (_t: number, dt: number) => { if (!/milky|akash/i.test(name)) spin.rotation.y -= dt * 0.025; } };
}
// kind: 0 rocky, 1 ocean, 2 lava, 3 ice giant, 4 gas giant.
function worldKind(name: string, size: number, k = 0) {
  if (/55 cnc e/i.test(name)) return 2;
  if (/k2-18 b|kepler-22 b/i.test(name)) return 1;
  if (/51 peg|209458|pic b/i.test(name)) return 4;
  if (!size) return [0, 3, 4][k % 3];
  return size < 1.6 ? [0, 1, 0, 2][(k + name.length) % 4] : size < 2.6 ? 1 : size < 6 ? 3 : 4;
}
function worldMesh(ctx: Ctx, name: string, kind: number, r: number, fromOrigin: boolean) {
  const rnd = seeded(name);
  return new THREE.Mesh(ctx.keep(new THREE.SphereGeometry(r, 128, 96)), ctx.keep(new THREE.ShaderMaterial({
    uniforms: { kind: { value: kind }, seed: { value: rnd() * 40 }, fromOrigin: { value: fromOrigin ? 1 : 0 } }, vertexShader: VERT,
    fragmentShader: `uniform float kind,seed,fromOrigin; varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vW; ${NOISE}
    void main(){ float lon=vUv.x*6.28318, lat=(vUv.y-.5)*3.14159;
      vec3 s=vec3(cos(lat)*cos(lon),sin(lat),cos(lat)*sin(lon));
      vec3 q=s*3.+seed; float n=fbm(q), m=fbm(q*4.+5.);
      vec3 c; vec3 glow=vec3(0.); vec3 air;
      if(kind<.5){ c=mix(vec3(.28,.2,.16),vec3(.72,.55,.4),n)*(.55+.8*m); air=vec3(.75,.55,.4); }
      else if(kind<1.5){ float land=smoothstep(.55,.6,n); c=mix(mix(vec3(.015,.09,.28),vec3(.04,.33,.52),m),mix(vec3(.16,.32,.1),vec3(.55,.45,.25),m),land);
        c=mix(c,vec3(.95),smoothstep(.52,.72,fbm(q*2.+31.))); air=vec3(.35,.6,1.); }
      else if(kind<2.5){ float crack=pow(1.-abs(m*2.-1.),7.); c=vec3(.07,.045,.04)*(.5+n); glow=mix(vec3(1.,.18,.02),vec3(1.,.7,.15),n)*(crack*1.7+smoothstep(.6,.75,n)); air=vec3(1.,.35,.1); }
      else if(kind<3.5){ float b=.5+.5*sin(s.y*9.+n*3.); c=mix(vec3(.16,.42,.66),vec3(.62,.86,.93),b*.65+m*.35); air=vec3(.55,.85,1.); }
      else { float b=.5+.5*sin(s.y*17.+n*6.); c=mix(mix(vec3(.55,.28,.12),vec3(.93,.78,.58),b),vec3(.78,.5,.3),m);
        vec3 sp=normalize(vec3(.8,-.3,.5)); c=mix(c,vec3(.75,.2,.08),smoothstep(.975,.992,dot(s,sp)+(m-.5)*.03)); air=vec3(1.,.8,.55); }
      vec3 L=fromOrigin>.5?normalize(-vW):normalize(vec3(-.6,.32,.73));
      float d=dot(normalize(vN),L), day=smoothstep(-.08,.18,d)*(.2+.8*max(d,0.));
      float rim=pow(1.-max(dot(normalize(vN),normalize(vV)),0.),3.);
      gl_FragColor=vec4(c*(day+.025)+glow+air*rim*(day*.9+.05),1.); }`,
  })));
}
function atmosphere(ctx: Ctx, r: number, color: number) {
  const m = new THREE.Mesh(ctx.keep(new THREE.SphereGeometry(r * 1.045, 96, 64)), ctx.keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
    uniforms: { tint: { value: new THREE.Color(color) } }, vertexShader: VERT,
    fragmentShader: `uniform vec3 tint; varying vec3 vN; varying vec3 vV; void main(){ float e=max(-dot(normalize(vN),normalize(vV)),0.); gl_FragColor=vec4(tint*pow(e,1.6)*2.2,1.); }`,
  })));
  ctx.scene.add(m);
}
const OURS: Record<string, { air?: number; moons: [string, string, number, number][] }> = {
  earth: { air: 0x3d7dff, moons: [["Moon", "/sky/tex/moon.jpg", 2.2, 17]] },
  venus_atmosphere: { air: 0xe8b060, moons: [] },
  mars: { air: 0xd0704a, moons: [["Phobos", "/sky/gaia/tex/phobos.jpg", 0.7, 12.5], ["Deimos", "/sky/gaia/tex/deimos.jpg", 0.55, 17]] },
  jupiter: { air: 0xd9a070, moons: [["Io", "/sky/gaia/tex/io.jpg", 0.9, 12.5], ["Europa", "/sky/gaia/tex/europa.jpg", 0.8, 16], ["Ganymede", "/sky/gaia/tex/ganymede.jpg", 1.25, 20.5]] },
  saturn: { air: 0xe0c080, moons: [["Tethys", "/sky/gaia/tex/tethys.jpg", 0.6, 21], ["Dione", "/sky/gaia/tex/dione.jpg", 0.65, 24.5], ["Rhea", "/sky/gaia/tex/rhea.jpg", 0.8, 28], ["Titan", "/sky/gaia/tex/titan.jpg", 1.3, 33]] },
  uranus: { air: 0x8fe8f0, moons: [] },
  neptune: { air: 0x4d7dff, moons: [] },
};
function addMoons(ctx: Ctx, key: string, tilt: number) {
  const plane = new THREE.Group(); plane.rotation.x = tilt; ctx.scene.add(plane);
  const list = (OURS[key]?.moons ?? []).map(([name, url, r, orbit], i) => {
    const t = new THREE.TextureLoader().load(url); t.colorSpace = THREE.SRGBColorSpace; ctx.keep(t);
    const m = new THREE.Mesh(ctx.keep(new THREE.SphereGeometry(r, 48, 32)), ctx.keep(new THREE.MeshStandardMaterial({ map: t, roughness: 1, emissive: 0x151515 })));
    const path = Array.from({ length: 129 }, (_, j) => new THREE.Vector3(Math.cos(j / 128 * 6.2832) * orbit, 0, Math.sin(j / 128 * 6.2832) * orbit));
    plane.add(m, new THREE.Line(ctx.keep(new THREE.BufferGeometry().setFromPoints(path)), ctx.keep(new THREE.LineBasicMaterial({ color: 0xe3b75e, transparent: true, opacity: 0.22 }))));
    return { m, orbit, i, item: { name, sub: "", info: "", pos: new THREE.Vector3() } as Placed };
  });
  const tick = (t: number) => list.forEach(({ m, orbit, i, item }) => {
    const a = t * 0.35 / (1 + i * 0.55) + i * 1.9 + 0.6;
    m.position.set(Math.cos(a) * orbit, 0, Math.sin(a) * orbit); m.rotation.y = a;
    item.pos!.copy(m.position).applyEuler(plane.rotation);
  });
  tick(0);
  return { items: list.map((x) => x.item), tick };
}

// ---- Planet types from ExoPlaSim (github.com/alphaparrot/ExoPlaSim). Illustrations of each case, not output of the model.
const CLIMATES: [string, string, string][] = [
  ["Earth-like planet", "Climate type", "Oceans, continents, clouds and polar ice around a Sun-like star."],
  ["Aquaplanet", "Climate type", "No land at all: one ocean from pole to pole, with ice where it is cold enough."],
  ["Desert planet", "Climate type", "All land and very little water. It heats and cools quickly, with small frost caps."],
  ["Tidally locked ocean planet", "Climate type", "One face always looks at its red sun. Open water under the sun, ice everywhere else: an “eyeball” world."],
  ["Tidally locked land planet", "Climate type", "One face in permanent day and baked dry, the other in permanent night and frozen."],
  ["Snowball planet", "Climate type", "So cold that ice has closed over the oceans right to the equator. Bright ice reflects sunlight and keeps it cold."],
  ["Hothouse planet", "Climate type", "Thick greenhouse air and heavy cloud. No ice anywhere."],
  ["High-tilt planet", "Climate type", "Tipped far over, so each pole takes turns facing its sun and the equator can be the coldest belt."],
  ["Eccentric-orbit planet", "Climate type", "A stretched orbit: it thaws close to its sun and freezes far away. One orbit is played here in seconds."],
  ["Glaciers through the ages", "Geological timescale", "Ice sheets growing toward the equator and retreating again. Many thousands of years are played here in seconds."],
  ["Carbon cycle", "Geological timescale", "Volcanoes add carbon dioxide and warm the planet; rain on rock draws it back out and cools it. Millions of years are played here in seconds."],
];
function climateMesh(ctx: Ctx, kind: number, r: number) {
  const u = { kind: { value: kind }, t: { value: 0 } };
  const m = new THREE.Mesh(ctx.keep(new THREE.SphereGeometry(r, 160, 112)), ctx.keep(new THREE.ShaderMaterial({
    uniforms: u, vertexShader: VERT,
    fragmentShader: `uniform float kind,t; varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vW; ${NOISE}
    bool is(float k){ return abs(kind-k)<.5; }
    void main(){ bool locked=is(3.)||is(4.);
      float lon=vUv.x*6.28318+(locked?0.:t*.07), lat=(vUv.y-.5)*3.14159;
      vec3 s=vec3(cos(lat)*cos(lon),sin(lat),cos(lat)*sin(lon));
      float n=fbm(s*2.6+4.), d2=fbm(s*9.+17.);
      vec3 L=normalize(vec3(-.6,.32,.73));
      float land=smoothstep(.52,.57,n);
      if(is(1.)||is(3.)) land=0.; if(is(2.)||is(4.)) land=1.;
      float ice=.82, cloud=.55, season=0.;
      if(is(1.)) ice=.78; if(is(2.)) { ice=.93; cloud=.08; }
      if(is(5.)) { ice=-1.; cloud=.2; } if(is(6.)) { ice=2.; cloud=.95; }
      if(is(8.)) ice=.55+.62*sin(t*.55);
      if(is(9.)) ice=.6+.34*sin(t*.4);
      if(is(10.)) { ice=.62+.5*sin(t*.33); cloud=.5+.3*sin(t*.33); }
      float cold=abs(s.y)+(d2-.5)*.2;
      if(is(7.)){ season=sin(t*.5); cold=s.y*season+.35*(1.-abs(s.y))+(d2-.5)*.2; ice=.55; }
      float frozen=smoothstep(ice-.03,ice+.03,cold);
      vec3 sea=mix(vec3(.01,.07,.25),vec3(.03,.3,.5),d2);
      vec3 soil=mix(vec3(.17,.31,.09),vec3(.6,.48,.27),smoothstep(.35,.7,fbm(s*4.+8.)));
      if(is(2.)||is(4.)) soil=mix(vec3(.5,.26,.11),vec3(.86,.64,.38),d2)*(.65+.6*n);
      if(is(6.)) soil=mix(vec3(.42,.3,.16),vec3(.7,.52,.28),d2);
      if(is(10.)) soil=mix(soil,vec3(.62,.38,.2),smoothstep(0.,1.,sin(t*.33)));
      vec3 c=mix(sea,soil,land);
      vec3 N=normalize(vN);
      if(locked){ float face=dot(N,L);
        frozen=is(3.)?1.-smoothstep(.48,.58,face+(d2-.5)*.18):1.-smoothstep(-.1,.08,face+(d2-.5)*.14); }
      c=mix(c,vec3(.86,.92,.98)*(.82+.28*d2),frozen);
      if(is(5.)) c*=.88+.2*pow(max(1.-abs(fbm(s*14.)*2.-1.),0.),6.);
      float cl=smoothstep(.72-.3*cloud,.88-.2*cloud,fbm(s*4.2+vec3(t*.025,0.,31.)))*cloud;
      if(is(3.)) cl=max(cl*.6,smoothstep(.93,.99,dot(N,L))*.3*(.6+.6*d2));
      c=mix(c,vec3(.96),clamp(cl*1.5,0.,.95));
      vec3 light=locked?vec3(1.,.68,.5):vec3(1.);
      float d=dot(N,L), day=smoothstep(-.08,.18,d)*(.16+.84*max(d,0.));
      if(is(8.)) light*=.55+.6*(.5-.5*sin(t*.55));
      float rim=pow(1.-clamp(dot(N,normalize(vV)),0.,1.),3.);
      vec3 air=is(2.)||is(4.)?vec3(.9,.6,.4):is(6.)?vec3(1.,.82,.55):vec3(.35,.6,1.);
      gl_FragColor=vec4(c*light*(day+.025)+air*rim*(day*.9+.04),1.); }`,
  })));
  ctx.scene.add(m);
  return { m, u };
}
function climates(ctx: Ctx): Built {
  dome(ctx, 0.3);
  const all = CLIMATES.map(([name, sub, info], i) => {
    const g = climateMesh(ctx, i, 4.2), row = i < 6 ? 0 : 1, n = row ? CLIMATES.length - 6 : 6;
    g.m.position.set(((i - row * 6) - (n - 1) / 2) * 13, row ? -9 : 9, 0);
    return { ...g, item: { name, sub, info: `${info} An illustration of this ExoPlaSim planet type, not output from the model.`, pos: g.m.position, r: 5 } as Placed };
  });
  return { items: all.map((x) => x.item), eye: [0, 0, 122], bloom: 0.12, tick: (t) => all.forEach((x) => { x.u.t.value = t; }) };
}

async function closeUp(ctx: Ctx, spec: DetailSpec): Promise<Built> {
  const base = { items: [] as Placed[], labels: true, limits: [6, 160] as [number, number] };
  dome(ctx, spec.type === "galaxy" ? 0.12 : 0.35);
  const lights = () => {
    const l = new THREE.DirectionalLight(0xffffff, 3.2); l.position.set(-40, 22, 55);
    ctx.scene.add(l, new THREE.HemisphereLight(0xffffff, 0x223355, 0.35));
  };
  const rnd = seeded(spec.name);
  const load = (url: string) => { const t = new THREE.TextureLoader().load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return ctx.keep(t); };
  const geo = ctx.keep(new THREE.SphereGeometry(8, 192, 128));
  switch (spec.type) {
    case "earth": {
      lights();
      const m = new THREE.Mesh(geo, ctx.keep(earthMaterial(ctx.tex, new THREE.Vector3(-0.55, 0.25, 0.8).normalize()))); ctx.scene.add(m);
      atmosphere(ctx, 8, 0x3d7dff);
      const moons = addMoons(ctx, "earth", 0.2);
      return { ...base, items: moons.items, eye: [0, 12, 41], bloom: 0.12, tick: (t, dt) => { m.rotation.y += dt * 0.05; moons.tick(t); } };
    }
    case "planet": {
      lights();
      const m = new THREE.Mesh(geo, ctx.keep(new THREE.MeshStandardMaterial({ map: load(spec.tex!), roughness: 1 }))); ctx.scene.add(m);
      const key = /\/tex\/([a-z_]+)\.jpg$/.exec(spec.tex!)?.[1] ?? "", air = spec.tex!.startsWith("/sky/tex/") ? OURS[key]?.air : undefined;
      if (air != null) atmosphere(ctx, 8, air);
      const moons = spec.tex!.startsWith("/sky/tex/") ? addMoons(ctx, key, spec.rings ? 0.47 : 0.2) : { items: [], tick: () => {} };
      if (spec.rings) {
        const rg = ctx.keep(new THREE.RingGeometry(9.9, 18.2, 256)), p = rg.attributes.position, uv = rg.attributes.uv;
        for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) - 9.9) / 8.3, 0.5);
        const ring = new THREE.Mesh(rg, ctx.keep(new THREE.MeshBasicMaterial({ map: ctx.tex("ring.png"), transparent: true, side: THREE.DoubleSide, depthWrite: false })));
        ring.rotation.x = -Math.PI / 2 + 0.47; ctx.scene.add(ring);
      }
      return { ...base, items: moons.items, eye: spec.rings ? [0, 20, 70] : moons.items.length ? [0, 15, 46] : [0, 5, 27], bloom: 0.08, tick: (t, dt) => { m.rotation.y += dt * 0.06; moons.tick(t); } };
    }
    case "star": {
      const m = sun(ctx, 8, spec.color ?? "#ffab40");
      return { ...base, eye: [0, 5, 31], bloom: 0.75, tick: (_t, dt) => { m.rotation.y += dt * 0.04; } };
    }
    case "shadow": {
      const u = { t: { value: 0 }, tint: { value: new THREE.Color(spec.color) } };
      ctx.scene.add(new THREE.Mesh(geo, ctx.keep(new THREE.ShaderMaterial({
        uniforms: u, vertexShader: VERT,
        fragmentShader: `uniform vec3 tint; uniform float t; varying vec2 vUv; varying vec3 vN; varying vec3 vV; ${NOISE}
        void main(){ float rim=pow(1.-max(dot(normalize(vN),normalize(vV)),0.),2.);
        float smoke=fbm(vec3(cos(vUv.x*6.2832)*3.,sin(vUv.x*6.2832)*3.,vUv.y*6.-t*.15));
        gl_FragColor=vec4(tint*rim*(.7+2.*smoke)+tint*.3*pow(smoke,2.),1.); }`,
      }))));
      return { ...base, eye: [0, 5, 29], bloom: 0.8, tick: (t) => { u.t.value = t; } };
    }
    case "system": {
      const list = (await (await raw("systems.json", ctx.signal)).json()) as { name: string; color: number[]; planets: { name: string; au: number; days: number; size: number }[] }[];
      const s = list.find((x) => x.name === spec.name);
      if (!s) throw new Error(`no system ${spec.name}`);
      const star = sun(ctx, 3.6, `#${new THREE.Color(s.color[0], s.color[1], s.color[2]).getHexString()}`);
      lights();
      const far = Math.max(...s.planets.map((p) => Math.sqrt(p.au)));
      const moving = s.planets.map((p, k) => {
        const r = 7 + 27 * Math.sqrt(p.au) / far;
        const path = Array.from({ length: 129 }, (_, j) => new THREE.Vector3(Math.cos(j / 128 * 6.2832) * r, 0, Math.sin(j / 128 * 6.2832) * r));
        ctx.scene.add(new THREE.Line(ctx.keep(new THREE.BufferGeometry().setFromPoints(path)), ctx.keep(new THREE.LineBasicMaterial({ color: 0x55d6a0, transparent: true, opacity: 0.35 }))));
        const m = worldMesh(ctx, p.name, worldKind(p.name, p.size, k), Math.min(2.2, 0.65 + Math.sqrt(p.size) * 0.3), true);
        ctx.scene.add(m);
        return { m, r, w: 0.9 / Math.max(0.35, Math.pow(Math.max(p.days, 1) / 10, 0.45)), p: { name: p.name, sub: "", info: "", pos: m.position } as Placed };
      });
      const tick = (t: number, dt: number) => {
        star.rotation.y += dt * 0.04;
        moving.forEach(({ m, r, w }, i) => { m.position.set(Math.cos(t * w + i * 2.1) * r, 0, Math.sin(t * w + i * 2.1) * r); m.rotation.y += dt * 0.2; });
      };
      tick(0, 0);
      return { ...base, items: moving.map((x) => x.p), eye: [0, 34, 70], bloom: 0.45, tick };
    }
    case "nebula": {
      const list = (await (await raw("nebulae.json", ctx.signal)).json()) as Named[];
      const x = list.find((e) => e.name === spec.name) ?? list.find((e) => e.name.includes(spec.name.split(" ")[0]));
      if (!x) throw new Error(`no nebula ${spec.name}`);
      // The photograph, repeated as faint layers through some depth so it has volume when you turn it.
      const tex = load(`/sky/gaia/nebulae/${x.img}`);
      for (let i = -6; i <= 6; i++) {
        const m = new THREE.Mesh(ctx.keep(new THREE.PlaneGeometry(30, 30)), ctx.keep(new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: i ? 0.11 : 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })));
        m.position.z = i * 0.75; m.scale.setScalar(1 + Math.abs(i) * 0.025); ctx.scene.add(m);
      }
      return { ...base, eye: [0, 0, 40], bloom: 0.2 };
    }
    case "galaxy":
      return galaxyCloseUp(ctx, spec.name);
    case "exoplanet": {
      const rows = (await ctx.json("exoplanets.json")) as [string, number, number, number, number, number, number][];
      const size = rows.find((x) => x[0] === spec.name)?.[6] ?? 0;
      const kind = worldKind(spec.name, size), m = worldMesh(ctx, spec.name, kind, 8, false); ctx.scene.add(m);
      return { ...base, eye: [0, 5, 27], bloom: 0.15, tick: (_t, dt) => { m.rotation.y += dt * 0.07; } };
    }
    case "climate": {
      const g = climateMesh(ctx, Math.max(0, CLIMATES.findIndex((x) => x[0] === spec.name)), 8);
      return { ...base, eye: [0, 5, 27], bloom: 0.12, tick: (t) => { g.u.t.value = t; } };
    }
    case "cluster": {
      const g = new THREE.Group();
      for (let i = 0; i < 160; i++) {
        const r = Math.pow(rnd(), 1.6) * 24, a = rnd() * 6.2832, b = Math.acos(2 * rnd() - 1);
        const m = sun(ctx, 0.18 + Math.pow(rnd(), 3) * 1.3, ["#8fb0ff", "#cfdcff", "#fff0cf", "#ffbe73"][Math.floor(rnd() * 4)]);
        m.position.set(r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a)); g.add(m);
      }
      ctx.scene.add(g);
      return { ...base, eye: [0, 16, 58], bloom: 0.85, tick: (_t, dt) => { g.rotation.y += dt * 0.04; } };
    }
    case "pulsar": {
      const core = sun(ctx, 3, "#cfe6ff"), spin = new THREE.Group();
      for (const side of [1, -1]) {
        const beam = new THREE.Mesh(ctx.keep(new THREE.ConeGeometry(5.5, 42, 64, 1, true)), ctx.keep(new THREE.MeshBasicMaterial({ color: 0x59d8ff, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })));
        beam.position.y = side * 21; if (side > 0) beam.rotation.x = Math.PI; spin.add(beam);
      }
      spin.rotation.z = 0.55;
      const axis = new THREE.Group(); axis.add(spin); ctx.scene.add(axis);
      return { ...base, eye: [0, 12, 72], bloom: 0.9, tick: (_t, dt) => { axis.rotation.y += dt * 1.6; core.rotation.y += dt * 1.6; } };
    }
    case "rock": {
      let o: THREE.Object3D;
      if (spec.file) o = new OBJLoader().parse(await (await raw(`shapes/${spec.file}`, ctx.signal)).text());
      else {
        const ig = new THREE.IcosahedronGeometry(1, 40), p = ig.attributes.position, v = new THREE.Vector3(), f = [rnd() * 6, rnd() * 6, rnd() * 6];
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i);
          v.multiplyScalar(1 + 0.2 * Math.sin(v.x * 3 + f[0]) * Math.sin(v.y * 4 + f[1]) + 0.12 * Math.sin(v.z * 7 + f[2])); p.setXYZ(i, v.x * 1.25, v.y * 0.85, v.z);
        }
        o = new THREE.Mesh(ig);
      }
      const box = new THREE.Box3().setFromObject(o), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
      o.traverse((c) => { if (c instanceof THREE.Mesh) { c.geometry.translate(-mid.x, -mid.y, -mid.z); c.geometry.computeVertexNormals(); c.material = ctx.keep(rockMaterial()); ctx.keep(c.geometry); } });
      const g = new THREE.Group(); g.add(o); g.scale.setScalar(17 / Math.max(size.x, size.y, size.z)); ctx.scene.add(g);
      return { ...base, eye: [0, 6, 31], bloom: 0.08, tick: (_t, dt) => { g.rotation.y += dt * 0.2; } };
    }
    case "craft": {
      lights();
      let o: THREE.Object3D;
      if (spec.file === "iss" || spec.file === "voyager") o = (await new GLTFLoader().loadAsync(`/sky/gaia/craft/${spec.file}.glb`)).scene;
      else {
        const mats = await new MTLLoader().setPath(`/sky/gaia/craft/${spec.file}/`).loadAsync(`${spec.file}.mtl`);
        mats.preload();
        o = await new OBJLoader().setMaterials(mats).loadAsync(`/sky/gaia/craft/${spec.file}/${spec.file}.obj`);
      }
      const box = new THREE.Box3().setFromObject(o), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
      o.position.sub(mid);
      const g = new THREE.Group(); g.add(o);
      const outer = new THREE.Group(); outer.add(g); g.scale.setScalar(24 / Math.max(size.x, size.y, size.z)); ctx.scene.add(outer);
      return { ...base, eye: [0, 10, 42], bloom: 0.1, tick: (_t, dt) => { outer.rotation.y += dt * 0.15; } };
    }
    default:
      throw new Error(`no close-up for ${spec.type}`);
  }
}

const BUILD: Record<string, (ctx: Ctx) => Built | Promise<Built>> = { climates,
  ...GAIA, all: everything, solar: (c) => solarSystem(c, false), asteroids: (c) => solarSystem(c, true), suns, stars: allStars, constellations, exoplanets, satellites, blackholes: blackHoles, wormholes, galaxy, universe,
};

export default function Cosmos({ id, selected, spec, paused = false, onItems, onPick }: { id: string; selected: string | null; spec?: DetailSpec; paused?: boolean; onItems: (items: CosmosItem[]) => void; onPick: (name: string) => void }) {
  const halted = useRef(paused);
  useEffect(() => { halted.current = paused; }, [paused]);
  const host = useRef<HTMLDivElement>(null);
  const focus = useRef<(name: string | null) => void>(() => {});
  const cb = useRef({ onItems, onPick }), sel = useRef(selected);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  useEffect(() => { cb.current = { onItems, onPick }; }, [onItems, onPick]);
  useEffect(() => { sel.current = selected; focus.current(selected); }, [selected]);

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); } catch { queueMicrotask(() => setStatus("failed")); return; }
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(devicePixelRatio, id === "blackholes" ? 1.25 : matchMedia("(pointer: coarse)").matches ? 1.5 : 2));
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:none";
    el.prepend(renderer.domElement);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(48, 1, 0.05, 12000);
    const trash: { dispose(): void }[] = [];
    const abort = new AbortController();
    const get = async (name: string) => { const r = await fetch(`/sky/cosmos/${name}`, { signal: abort.signal }); if (!r.ok) throw new Error(`${name}: ${r.status}`); return r; };
    const loader = new THREE.TextureLoader(), loaded = new Map<string, THREE.Texture>();
    const ctx: Ctx = {
      scene, camera, signal: abort.signal,
      keep: (x) => { trash.push(x); return x; },
      tex: (name) => { let t = loaded.get(name); if (!t) { t = loader.load(texUrl(name)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; trash.push(t); loaded.set(name, t); } return t; },
      json: async (n) => (await get(n)).json(),
      floats: async (n) => new Float32Array(await (await get(n)).arrayBuffer()),
      text: async (n) => (await get(n)).text(),
    };
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.autoRotateSpeed = 0.3; controls.enablePan = id !== "blackholes" && id !== "wormholes";
    const labels = document.createElement("div");
    labels.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden";
    el.append(labels);
    let fly: { eye: THREE.Vector3; at: THREE.Vector3 } | null = null;
    const stop = () => { fly = null; };
    controls.addEventListener("start", stop);
    let composer: EffectComposer | null = null, bloom: UnrealBloomPass | null = null, out: OutputPass | null = null;
    let w = 1, h = 1, gone = false;
    const resize = () => {
      w = el.clientWidth || 1; h = el.clientHeight || 1;
      renderer.setSize(w, h, false); composer?.setSize(w, h); camera.aspect = w / h; if (h > window.innerHeight) camera.setViewOffset(w, h, 0, (h - window.innerHeight * 0.92) / 2, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    Promise.resolve(spec && id === "detail" ? closeUp(ctx, spec) : BUILD[id](ctx)).then((built) => {
      if (gone) return;
      const home = new THREE.Vector3(...built.eye).multiplyScalar(camera.aspect < 1 ? 1.5 : 1);
      camera.position.copy(home);
      if (built.limits) [controls.minDistance, controls.maxDistance] = built.limits;
      else { controls.minDistance = 1; controls.maxDistance = 1500; }
      const tags = built.items.map((item) => {
        if (built.labels === false || !item.pos || id === "stars" && !item.name) return null;
        const b = document.createElement("button");
        b.type = "button"; b.textContent = item.name;
        b.style.cssText = "position:absolute;left:0;top:0;pointer-events:auto;padding:3px 9px;border-radius:999px;border:1px solid rgba(227,183,94,.45);background:rgba(0,0,0,.55);color:#f6efe0;font:11px system-ui,sans-serif;white-space:nowrap";
        b.onclick = () => cb.current.onPick(item.name);
        labels.append(b);
        return b;
      });
      focus.current = (name) => {
        if (built.labels === false) return;
        const item = built.items.find((x) => x.name === name);
        if (!item?.pos) { fly = { eye: home.clone(), at: new THREE.Vector3() }; return; }
        if (id === "constellations") { fly = { eye: item.pos.clone().multiplyScalar(-0.55), at: item.pos.clone() }; return; }
        const r = item.r ?? 2;
        fly = { eye: item.pos.clone().add(new THREE.Vector3(0.5, 0.45, 1).normalize().multiplyScalar(r * 5.5)), at: item.pos.clone() };
      };
      if (sel.current) focus.current(sel.current);
      // A click (not a drag) on an object picks it, the same as clicking its name.
      let press: [number, number] | null = null;
      renderer.domElement.addEventListener("pointerdown", (e) => { press = e.isPrimary ? [e.clientX, e.clientY] : null; });
      renderer.domElement.addEventListener("pointerup", (e) => {
        if (!press || Math.hypot(e.clientX - press[0], e.clientY - press[1]) > 6 || id === "detail") return;
        const box = renderer.domElement.getBoundingClientRect(), q = new THREE.Vector3();
        let best: string | null = null, near = 28;
        built.items.forEach((item, i) => {
          if (!item.pos) return;
          q.copy(item.pos).project(camera);
          if (q.z >= 1) return;
          const d = Math.hypot((q.x + 1) / 2 * w - (e.clientX - box.left), (1 - q.y) / 2 * h - (e.clientY - box.top));
          if (d < (tags[i]?.style.display === "none" ? Math.min(near, 14) : near)) { near = d; best = item.name; }
        });
        if (best) cb.current.onPick(best);
      });
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), built.bloom ?? 0.6, 0.45, 0.82);
      composer.addPass(bloom);
      out = new OutputPass(); composer.addPass(out);
      resize();
      cb.current.onItems(built.items.map(({ name, sub, info, list, kind }) => ({ name, sub, info, list, kind })));
      setStatus("ready");
      let prev = performance.now(), t = 0;
      const v = new THREE.Vector3();
      renderer.setAnimationLoop((now: number) => {
        if (halted.current) { prev = now; return; }
        const dt = Math.min((now - prev) / 1000, 0.05); prev = now;
        if (!still) t += dt;
        built.tick?.(still && id !== "satellites" ? 0 : id === "satellites" ? now / 1000 : t, still ? 0 : dt);
        if (fly) {
          const k = still ? 1 : 1 - Math.exp(-dt * 3.5);
          camera.position.lerp(fly.eye, k); controls.target.lerp(fly.at, k);
          if (camera.position.distanceTo(fly.eye) < 0.05) fly = null;
        }
        controls.autoRotate = !still && !sel.current;
        controls.update(dt);
        if (built.labels === false) built.tick?.(t, 0);
        composer!.render();
        const taken: [number, number, number][] = [];
        built.items.forEach((item, i) => {
          const b = tags[i];
          if (!b || !item.pos) return;
          v.copy(item.pos).project(camera);
          const on = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 && (id !== "constellations" || item.sub === "Rashi" || sel.current === item.name) && (!item.range || sel.current === item.name || camera.position.distanceTo(controls.target) >= item.range[0] && camera.position.distanceTo(controls.target) <= item.range[1] && (!sel.current || camera.position.distanceTo(item.pos) < 260));
          let show = on;
          if (show && id === "all") {
            const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h, half = item.name.length * 3.2 + 12;
            if (sel.current !== item.name && taken.some(([tx, ty, th]) => Math.abs(tx - x) < th + half && Math.abs(ty - y) < 23)) show = false;
            else taken.push([x, y, half]);
          }
          b.style.display = show ? "" : "none";
          if (show) b.style.transform = `translate(-50%,10px) translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px)`;
        });
      });
    }).catch((e) => { if (!gone && e.name !== "AbortError") { console.error(e); setStatus("failed"); } });

    return () => {
      gone = true; abort.abort(); renderer.setAnimationLoop(null); ro.disconnect(); controls.dispose(); focus.current = () => {};
      trash.forEach((x) => x.dispose()); bloom?.dispose(); out?.dispose(); composer?.dispose();
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); labels.remove();
    };
  }, [id, spec]);

  return (
    <div ref={host} className="absolute inset-0 bg-black">
      {status !== "ready" && <p role="status" className="absolute inset-0 grid place-items-center px-6 text-center text-sm text-ivory/80">{status === "loading" ? "Loading…" : "This could not load. Check your connection or try another section."}</p>}
    </div>
  );
}
