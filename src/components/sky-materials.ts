import * as THREE from "three";

// 3D value noise for surfaces that have no photograph: it is sampled in object space, so it stays sharp at any zoom.
export const NOISE = `
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vnoise(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*vnoise(p); p=p*2.03+1.7; a*=.5; } return s; }
`;

/** Texture URL, using the 8K version on large screens for the few maps that have one. */
export function texUrl(name: string) {
  const big = ["sun.jpg", "milky_way.jpg", "earth_daymap.jpg"].includes(name) && typeof window !== "undefined" && window.innerWidth >= 1024 && !matchMedia("(pointer: coarse)").matches;
  return `/sky/tex/${big ? "8k/" : ""}${name}`;
}

/** Earth with a day side, city lights on the night side and clouds. `sun` is the direction to the Sun, or null when the Sun is at the origin. */
export function earthMaterial(tex: (name: string) => THREE.Texture, sun: THREE.Vector3 | null) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: tex("earth_daymap.jpg") }, night: { value: tex("earth_night.jpg") }, clouds: { value: tex("earth_clouds.jpg") }, sun: { value: sun ?? new THREE.Vector3() }, fromOrigin: { value: sun ? 0 : 1 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vW;
    void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform sampler2D map, night, clouds; uniform vec3 sun; uniform float fromOrigin; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
    void main(){ vec3 n=normalize(vN); vec3 L=fromOrigin>.5 ? normalize(-vW) : sun; float d=dot(n,L);
      float c=texture2D(clouds,vUv).r;
      vec3 ground=mix(texture2D(map,vUv).rgb, vec3(.95), c*.85);
      float day=smoothstep(-.08,.18,d);
      vec3 col=ground*(day*(.22+.78*max(d,0.))+.02) + texture2D(night,vUv).rgb*(1.-day)*(1.-c*.7)*1.5;
      vec3 V=normalize(cameraPosition-vW); col+=vec3(.3,.55,1.)*pow(1.-max(dot(n,V),0.),3.)*(.15+.85*day);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
  });
}

const STAR_VERT = `varying vec3 vO; varying vec3 vN; varying vec3 vV;
void main(){ vO=normalize(position); vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`;

/** A star's surface: the solar photo map plus moving 3D granulation and dark spots, in the star's own colour. */
export function starMaterial(map: THREE.Texture, tint: THREE.Color, t: { value: number }) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, tint: { value: tint }, t },
    vertexShader: STAR_VERT,
    fragmentShader: `uniform sampler2D map; uniform vec3 tint; uniform float t; varying vec3 vO; varying vec3 vN; varying vec3 vV; ${NOISE}
    void main(){ vec3 o=normalize(vO);
      vec2 uv=vec2(atan(o.z,-o.x)/6.2831853+.5, asin(clamp(o.y,-1.,1.))/3.14159265+.5);
      vec3 a=texture2D(map,uv).rgb; float l=dot(a,vec3(.5,.4,.1));
      float g=fbm(o*9.+vec3(0,t*.05,0)); float fine=fbm(o*38.-vec3(t*.08));
      float spots=smoothstep(.66,.74,fbm(o*3.2+7.));
      float mu=max(dot(normalize(vN),normalize(vV)),0.);
      vec3 c=tint*(.25+1.25*l+.75*g+.55*fine)*(1.-.65*spots)*(.3+.85*pow(mu,.55));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  });
}

/** Cratered rock for irregular bodies that have a shape model but no photo map or texture coordinates. */
export function rockMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: `varying vec3 vO; varying vec3 vW;
    void main(){ vO=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vO; varying vec3 vW; ${NOISE}
    float surf(vec3 p){ float b=fbm(p); float cr=smoothstep(.58,.7,vnoise(p*2.3+4.)); return b-.35*cr; }
    void main(){ vec3 p=normalize(vO)*4.5;
      vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));
      float e=.02; float s=surf(p);
      vec3 grad=vec3(surf(p+vec3(e,0,0))-s, surf(p+vec3(0,e,0))-s, surf(p+vec3(0,0,e))-s)/e;
      n=normalize(n-grad*.22);
      float d=max(dot(n,normalize(vec3(.6,.7,.5))),0.);
      vec3 base=mix(vec3(.23,.21,.19),vec3(.62,.56,.48),s*1.25)*(.85+.3*fbm(p*7.));
      gl_FragColor=vec4(base*(.08+1.15*d),1.);
      #include <colorspace_fragment>
    }`,
  });
}
