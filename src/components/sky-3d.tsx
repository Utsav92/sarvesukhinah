"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import type { Mark } from "@/components/sky";
import { NOISE, earthMaterial, starMaterial, texUrl } from "@/components/sky-materials";

// Catalogue axes are equatorial with z to the north pole; three.js has y up.
const axes = (p: readonly number[]) => new THREE.Vector3(p[0], p[2], -p[1]);
const PLANETS: Record<string, { tex: string; r: number }> = {
  Sun: { tex: "sun", r: 2.6 }, Moon: { tex: "moon", r: 0.75 }, Mercury: { tex: "mercury", r: 0.8 }, Venus: { tex: "venus_atmosphere", r: 1.2 },
  Mars: { tex: "mars", r: 1 }, Jupiter: { tex: "jupiter", r: 2 }, Saturn: { tex: "saturn", r: 1.75 },
};
const VERT = `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`;
const LIT = `uniform sampler2D map; uniform vec3 sun; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){ float d=dot(normalize(vN),sun); float day=smoothstep(-.04,.12,d)*(.25+.75*max(d,0.));
gl_FragColor=vec4(texture2D(map,vUv).rgb*(day*.95+.025),1.);
#include <colorspace_fragment>
}`;
const SHADOW = `uniform vec3 tint; uniform float t; varying vec2 vUv; varying vec3 vN; varying vec3 vV; ${NOISE}
void main(){ float rim=pow(1.-max(dot(normalize(vN),normalize(vV)),0.),2.2);
float smoke=fbm(vec3(cos(vUv.x*6.2832)*3.,sin(vUv.x*6.2832)*3.,vUv.y*6.-t*.15));
gl_FragColor=vec4(tint*rim*(.7+1.9*smoke)+tint*.22*pow(smoke,2.),1.);
#include <colorspace_fragment>
}`;
const starColor = (ci: number) => new THREE.Color(ci < 0 ? "#8fb0ff" : ci < 0.4 ? "#cfdcff" : ci < 0.8 ? "#fff0cf" : ci < 1.3 ? "#ffbe73" : "#ff8a4c");

export default function Sky3D({ marks, stars, group, picked, onPick }: { marks: Mark[]; stars: number[][]; group: string; picked: Mark | null; onPick: (m: Mark | null) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const focus = useRef<(id: string | null) => void>(() => {});
  const pick = useRef(onPick), sel = useRef(picked);
  const [failed, setFailed] = useState(false);
  useEffect(() => { pick.current = onPick; }, [onPick]);
  useEffect(() => { sel.current = picked; focus.current(picked?.id ?? null); }, [picked]);

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); } catch { queueMicrotask(() => setFailed(true)); return; }
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:none";
    el.prepend(renderer.domElement);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(48, 1, 0.05, 4000);
    const trash: { dispose(): void }[] = [];
    const keep = <T extends { dispose(): void }>(x: T) => { trash.push(x); return x; };
    const loader = new THREE.TextureLoader();
    const tex = (name: string) => { const t = keep(loader.load(texUrl(name))); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

    const dome = new THREE.Mesh(keep(new THREE.SphereGeometry(2000, 64, 32)), keep(new THREE.MeshBasicMaterial({ map: tex("milky_way.jpg"), side: THREE.BackSide, color: 0x777777 })));
    dome.rotation.z = 1.05; scene.add(dome);
    const far = new Float32Array(stars.length * 3);
    stars.forEach((s, i) => axes(s).normalize().multiplyScalar(1500).toArray(far, i * 3));
    const fg = keep(new THREE.BufferGeometry()); fg.setAttribute("position", new THREE.BufferAttribute(far, 3));
    scene.add(new THREE.Points(fg, keep(new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, color: 0xdde6ff, transparent: true, opacity: 0.55 }))));

    const glowCanvas = document.createElement("canvas"); glowCanvas.width = glowCanvas.height = 128;
    const gx = glowCanvas.getContext("2d")!, gr = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,.75)"); gr.addColorStop(0.25, "rgba(255,255,255,.2)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    gx.fillStyle = gr; gx.fillRect(0, 0, 128, 128);
    const glowTex = keep(new THREE.CanvasTexture(glowCanvas));

    const shown = marks.filter((m) => m.group === group);
    const sunMark = marks.find((m) => m.id === "Sun");
    const sphere = keep(new THREE.SphereGeometry(1, 96, 64));
    const time = { value: 0 };
    const bodies: { m: Mark; mesh: THREE.Mesh; r: number; label: HTMLButtonElement }[] = [];
    const labels = document.createElement("div");
    labels.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden";
    el.append(labels);
    const lines: THREE.Vector3[] = [];

    for (const m of shown) {
      let mat: THREE.ShaderMaterial, r: number, dist: number, glow: THREE.Color | null = null;
      const pl = PLANETS[m.id];
      if (m.group === "graha") {
        dist = m.au != null ? 8 + 13 * Math.log10(1 + m.au * 6) : 19;
        if (m.id === "Sun") { r = pl.r; glow = new THREE.Color("#ff9a2e"); mat = starMaterial(tex("sun.jpg"), new THREE.Color(1.3, 0.62, 0.19), time); }
        else if (pl) {
          r = pl.r;
          // Light each body from where the Sun really is relative to it, so the phase is today's phase.
          const s = sunMark!, toSun = axes(s.p).multiplyScalar(s.au!).sub(axes(m.p).multiplyScalar(m.au!)).normalize();
          mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: LIT, uniforms: { map: { value: tex(`${pl.tex}.jpg`) }, sun: { value: toSun } } });
        } else { r = 0.9; glow = new THREE.Color(m.color); mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: SHADOW, uniforms: { tint: { value: new THREE.Color(m.color) }, t: time } }); }
      } else {
        dist = m.group === "rishi" ? m.ly! / 3.6 : 4 + 11 * Math.log10(m.ly!);
        r = Math.min(1.5, Math.max(0.65, 1.3 - m.mag! * 0.13));
        const near = stars.find((s) => s[0] === m.p[0] && s[1] === m.p[1] && s[2] === m.p[2]);
        glow = starColor(near?.[4] ?? 0.6);
        mat = starMaterial(tex("sun.jpg"), glow.clone(), time);
      }
      const mesh = new THREE.Mesh(sphere, keep(mat));
      mesh.position.copy(axes(m.p).normalize().multiplyScalar(dist)); mesh.scale.setScalar(r);
      if (glow) {
        const sp = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: glowTex, color: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })));
        sp.scale.setScalar(m.id === "Sun" ? 4.2 : 5); mesh.add(sp);
      }
      if (m.id === "Saturn") {
        const rg = keep(new THREE.RingGeometry(1.24, 2.27, 160));
        const pos = rg.attributes.position, uv = rg.attributes.uv;
        for (let i = 0; i < pos.count; i++) uv.setXY(i, (Math.hypot(pos.getX(i), pos.getY(i)) - 1.24) / 1.03, 0.5);
        const ring = new THREE.Mesh(rg, keep(new THREE.MeshBasicMaterial({ map: tex("ring.png"), transparent: true, side: THREE.DoubleSide, depthWrite: false })));
        ring.rotation.x = -Math.PI / 2 + 0.47; mesh.add(ring);
      }
      scene.add(mesh);
      lines.push(new THREE.Vector3(), mesh.position.clone());
      const label = document.createElement("button");
      label.type = "button"; label.textContent = m.name;
      label.style.cssText = "position:absolute;left:0;top:0;pointer-events:auto;padding:3px 9px;border-radius:999px;border:1px solid rgba(227,183,94,.45);background:rgba(0,0,0,.55);color:#f6efe0;font:11px system-ui,sans-serif;white-space:nowrap";
      label.onclick = () => pick.current(m);
      labels.append(label);
      bodies.push({ m, mesh, r, label });
    }
    if (group === "rishi") lines.splice(0, lines.length, ...bodies.slice(1).flatMap((b, i) => [bodies[i].mesh.position, b.mesh.position]));
    scene.add(new THREE.LineSegments(keep(new THREE.BufferGeometry().setFromPoints(lines)), keep(new THREE.LineBasicMaterial({ color: 0xe3b75e, transparent: true, opacity: group === "rishi" ? 0.45 : 0.12 }))));
    const earth = new THREE.Mesh(sphere, keep(earthMaterial(tex, sunMark ? axes(sunMark.p).normalize() : new THREE.Vector3(1, 0, 0))));
    earth.scale.setScalar(1.3); scene.add(earth);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.minDistance = 2; controls.maxDistance = 400; controls.autoRotateSpeed = 0.35;
    const centre = new THREE.Vector3();
    bodies.forEach((b) => centre.add(b.mesh.position));
    centre.divideScalar(bodies.length + 1);
    const span = Math.max(20, ...bodies.map((b) => b.mesh.position.distanceTo(centre)));
    const overview = () => centre.clone().add(new THREE.Vector3(0.75, 0.55, 1).normalize().multiplyScalar(span * (camera.aspect < 1 ? 3.3 : 2.35)));
    let fly: { eye: THREE.Vector3; at: THREE.Vector3 } | null = null;
    focus.current = (id) => {
      const b = bodies.find((x) => x.m.id === id);
      if (!b) { fly = { eye: overview(), at: centre.clone() }; return; }
      let side = new THREE.Vector3(0.6, 0.35, 1);
      const u = (b.mesh.material as THREE.ShaderMaterial).uniforms.sun;
      if (u) side = (u.value as THREE.Vector3).clone().add(new THREE.Vector3(0.25, 0.3, 0.25));
      fly = { eye: b.mesh.position.clone().add(side.normalize().multiplyScalar(b.r * (b.m.id === "Saturn" ? 7.5 : 5))), at: b.mesh.position.clone() };
    };
    const stop = () => { fly = null; };
    controls.addEventListener("start", stop);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.45, 0.88);
    composer.addPass(bloom);
    const out = new OutputPass(); composer.addPass(out);
    let w = 1, h = 1, first = true;
    const ro = new ResizeObserver(() => {
      w = el.clientWidth || 1; h = el.clientHeight || 1;
      renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; if (h > window.innerHeight) camera.setViewOffset(w, h, 0, (h - window.innerHeight * 0.92) / 2, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix();
      if (first) { first = false; camera.position.copy(overview()); controls.target.copy(centre); if (sel.current) focus.current(sel.current.id); }
    });
    ro.observe(el);
    const clock = new THREE.Timer(), v = new THREE.Vector3();
    renderer.setAnimationLoop((now) => {
      clock.update(now);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!still) { time.value += dt; earth.rotation.y += dt * 0.05; bodies.forEach((b) => { b.mesh.rotation.y += dt * 0.08; }); }
      if (fly) {
        const k = still ? 1 : 1 - Math.exp(-dt * 3.5);
        camera.position.lerp(fly.eye, k); controls.target.lerp(fly.at, k);
        if (camera.position.distanceTo(fly.eye) < 0.03) fly = null;
      }
      controls.autoRotate = !still && !sel.current;
      controls.update(dt);
      composer.render();
      for (const b of bodies) {
        v.copy(b.mesh.position); v.y -= b.r * 1.35; v.project(camera);
        const on = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
        b.label.style.display = on ? "" : "none";
        if (on) b.label.style.transform = `translate(-50%,0) translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px)`;
      }
    });
    return () => {
      renderer.setAnimationLoop(null); ro.disconnect(); controls.dispose(); focus.current = () => {};
      trash.forEach((x) => x.dispose()); bloom.dispose(); out.dispose(); composer.dispose();
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); labels.remove();
    };
  }, [marks, stars, group]);

  return (
    <div ref={host} className="absolute inset-0 bg-black">
      {failed && <p role="alert" className="absolute inset-0 grid place-items-center px-6 text-center text-sm text-ivory/80">This browser cannot show 3D graphics. Choose “Sky view” instead.</p>}
    </div>
  );
}
