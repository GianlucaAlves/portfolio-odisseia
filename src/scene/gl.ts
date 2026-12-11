import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Deterministic PRNG so every visit gets the same sky. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Small 2D value noise for CPU-side terrain. */
export function valueNoise2(seed = 7) {
  const r = rng(seed);
  const perm = new Uint8Array(512);
  const p = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const grad = (h: number) => (h / 255) * 2 - 1;
  const fade = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const X = xi & 255, Y = yi & 255;
    const a = grad(perm[perm[X] + Y]), b = grad(perm[perm[X + 1] + Y]);
    const c = grad(perm[perm[X] + Y + 1]), d = grad(perm[perm[X + 1] + Y + 1]);
    const u = fade(xf), v = fade(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

/** Ashima 3D simplex noise + fbm, for shaders. */
export const noiseGLSL = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm(vec3 p){ float a=0.5, s=0.0; for(int i=0;i<5;i++){ s+=a*snoise(p); p*=2.03; a*=0.5; } return s; }
`;

/** A star field on a sphere shell, twinkling, with per-star size and warmth. */
export function makeStars(count: number, radius: number, seed = 3) {
  const r = rng(seed);
  const pos = new Float32Array(count * 3);
  const extra = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const u = r() * 2 - 1;
    const th = r() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const rad = radius * (0.85 + r() * 0.15);
    pos.set([s * Math.cos(th) * rad, u * rad, s * Math.sin(th) * rad], i * 3);
    extra.set([r() ** 6 * 3 + 0.6, r()], i * 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aExtra", new THREE.BufferAttribute(extra, 2));
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 1 }, uPixel: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute vec2 aExtra; uniform float uTime; uniform float uPixel; varying float vA; varying float vW;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        gl_Position = projectionMatrix * mv;
        float tw = 0.75 + 0.25 * sin(uTime * (0.6 + aExtra.y * 2.0) + aExtra.y * 40.0);
        gl_PointSize = aExtra.x * uPixel * 1.6;
        vA = tw * min(1.0, aExtra.x * 0.7); vW = aExtra.y;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOpacity; varying float vA; varying float vW;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        vec3 c = mix(vec3(0.75,0.82,1.0), vec3(1.0,0.88,0.74), vW);
        gl_FragColor = vec4(c, a * vA * uOpacity);
      }`,
  });
  const pts = new THREE.Points(g, m);
  pts.frustumCulled = false;
  return pts;
}

/** Procedural Earth with an atmosphere shell. */
export function makeEarth(radius: number) {
  const group = new THREE.Group();
  const sunDir = new THREE.Vector3(-0.6, 0.35, 0.7).normalize();
  const mat = new THREE.ShaderMaterial({
    uniforms: { uSun: { value: sunDir }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vP; varying vec3 vW;
      void main(){ vN = normalize(mat3(modelMatrix) * normal); vP = position; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun; uniform float uTime; varying vec3 vN; varying vec3 vP; varying vec3 vW;
      ${noiseGLSL}
      void main(){
        vec3 p = normalize(vP);
        float land = fbm(p * 2.2 + vec3(1.7, 0.0, 3.1));
        float isLand = smoothstep(0.02, 0.06, land);
        vec3 ocean = mix(vec3(0.01,0.04,0.12), vec3(0.03,0.12,0.28), smoothstep(-0.4, 0.05, land));
        vec3 ground = mix(vec3(0.16,0.13,0.07), vec3(0.07,0.13,0.05), smoothstep(0.1, 0.35, land));
        float ice = smoothstep(0.78, 0.9, abs(p.y));
        vec3 col = mix(ocean, ground, isLand);
        col = mix(col, vec3(0.85,0.88,0.92), ice);
        float clouds = smoothstep(0.25, 0.65, fbm(p * 4.0 + vec3(uTime * 0.01, 0.0, 0.0)));
        col = mix(col, vec3(0.8), clouds * 0.55);
        float l = dot(normalize(vN), uSun);
        float day = smoothstep(-0.12, 0.25, l);
        vec3 night = vec3(0.0);
        col = mix(night, col * (0.15 + 0.75 * max(l, 0.0)), day);
        vec3 V = normalize(cameraPosition - vW);
        float rim = pow(1.0 - max(dot(normalize(vN), V), 0.0), 3.0);
        col += vec3(0.25, 0.5, 1.0) * rim * day * 0.9;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(radius, 96, 64), mat);
  const atm = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.035, 64, 48),
    new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uSun: { value: sunDir } },
      vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader: /* glsl */ `uniform vec3 uSun; varying vec3 vN; varying vec3 vW;
        void main(){ vec3 V = normalize(cameraPosition - vW); float f = pow(1.0 - abs(dot(normalize(vN), V)), 2.0);
          float day = smoothstep(-0.3, 0.4, dot(normalize(vN), uSun));
          gl_FragColor = vec4(vec3(0.3,0.6,1.0) * f * day * 1.4, f * day); }`,
    }),
  );
  group.add(earth, atm);
  return { group, material: mat };
}

/** The monolith: proportions 1 : 4 : 9, glossy black. */
export function makeMonolith(height = 3.6, env: THREE.Texture | null = null) {
  const u = height / 9;
  const geo = new THREE.BoxGeometry(4 * u, 9 * u, 1 * u);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x050506,
    roughness: 0.16,
    metalness: 0.0,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMap: env,
    envMapIntensity: 0.9,
  });
  return new THREE.Mesh(geo, mat);
}

/** A femur: a lathe shaft with paired condyles at each end. Length 2 along Y. */
export function makeBoneGeometry() {
  const prof: THREE.Vector2[] = [];
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = -1 + 2 * t;
    const e = Math.abs(y);
    const r = 0.065 + 0.1 * Math.pow(Math.max(0, e - 0.62) / 0.38, 2.2) + 0.012 * Math.sin(t * Math.PI * 3);
    prof.push(new THREE.Vector2(Math.max(0.001, r * (e > 0.985 ? (1 - e) * 60 : 1)), y));
  }
  const shaft = new THREE.LatheGeometry(prof, 20);
  const parts: THREE.BufferGeometry[] = [shaft.toNonIndexed()];
  for (const sy of [-1, 1]) {
    for (const sx of [-1, 1]) {
      const s = new THREE.SphereGeometry(0.12, 16, 12).toNonIndexed();
      s.translate(sx * 0.085, sy * 0.98, sy * 0.02);
      parts.push(s);
    }
  }
  const g = mergeGeometries(parts.map((p) => { p.deleteAttribute("uv"); return p; }))!;
  g.computeVertexNormals();
  return g;
}

/** Fullscreen triangle helpers. */
export function fullscreenQuad(material: THREE.Material) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  const m = new THREE.Mesh(g, material);
  m.frustumCulled = false;
  return m;
}

/** Procedural panel-line texture for spacecraft hulls. */
export function panelTexture(seed = 11, size = 512) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const r = rng(seed);
  ctx.fillStyle = "#cfcbc2";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 70; i++) {
    const w = 20 + r() * 160, h = 20 + r() * 110;
    const x = r() * size, y = r() * size;
    const v = 190 + Math.floor(r() * 30);
    ctx.fillStyle = `rgb(${v},${v - 3},${v - 8})`;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "rgba(60,58,55,0.55)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x + 0.5, y + 0.5, w, h);
  }
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = "rgba(40,40,40,0.35)";
    ctx.fillRect(r() * size, r() * size, 2 + r() * 4, 2 + r() * 4);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}


/**
 * Clean spacecraft skin: off-white plating in long rows, thin seams with a
 * lit lip, the odd hatch and rivet line, and a faint grime wash. The same
 * canvas doubles as a bump map so the seams catch a raking sun.
 */
export function hullTexture(seed = 5, size = 1024) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const r = rng(seed);
  g.fillStyle = "#e6e2da";
  g.fillRect(0, 0, size, size);
  let y = 0;
  while (y < size) {
    const h = 48 + Math.floor(r() * 5) * 24;
    let x = Math.floor(r() * -200);
    while (x < size) {
      const w = 90 + Math.floor(r() * 6) * 40;
      const v = 222 + Math.floor((r() - 0.5) * 16);
      g.fillStyle = `rgb(${v},${v - 3},${v - 9})`;
      g.fillRect(x, y, w, h);
      // seam: dark groove with a lit lip under it
      g.fillStyle = "rgba(70,66,60,0.55)";
      g.fillRect(x, y, w, 2);
      g.fillRect(x, y, 2, h);
      g.fillStyle = "rgba(255,255,250,0.5)";
      g.fillRect(x + 2, y + 2, w - 2, 1);
      if (r() < 0.12) {
        // access hatch
        const hw = 18 + r() * 30, hh = 14 + r() * 18;
        const hx = x + 10 + r() * Math.max(1, w - hw - 20), hy = y + 8 + r() * Math.max(1, h - hh - 16);
        g.strokeStyle = "rgba(60,58,54,0.6)";
        g.lineWidth = 1.5;
        g.strokeRect(hx, hy, hw, hh);
        g.strokeRect(hx + 3, hy + 3, hw - 6, hh - 6);
      } else if (r() < 0.1) {
        // rivet line
        g.fillStyle = "rgba(80,76,70,0.45)";
        for (let k = x + 8; k < x + w - 6; k += 9) g.fillRect(k, y + h - 7, 2, 2);
      } else if (r() < 0.05) {
        g.fillStyle = "rgba(40,40,44,0.75)";
        g.fillRect(x + 6, y + 6, Math.min(w - 12, 50), Math.min(h - 12, 20));
      }
      x += w;
    }
    y += h;
  }
  // grime: soft, wide, barely there
  for (let i = 0; i < 26; i++) {
    const gx = r() * size, gy = r() * size, gr = 60 + r() * 220;
    const grad = g.createRadialGradient(gx, gy, 0, gx, gy, gr);
    grad.addColorStop(0, `rgba(${r() < 0.5 ? "90,80,66" : "255,255,255"},${0.04 + r() * 0.05})`);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  const bump = new THREE.CanvasTexture(c);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  return { map, bump };
}

/**
 * Box-projected UVs in object space: every face gets texels at the same
 * density whatever the part's size, so plating never stretches or shrinks
 * into noise across differently sized parts.
 */
export function boxUV(geo: THREE.BufferGeometry, scale: number) {
  const p = geo.attributes.position, n = geo.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    let u: number, v: number;
    if (ax >= ay && ax >= az) (u = z), (v = y);
    else if (ay >= az) (u = x), (v = z);
    else (u = x), (v = y);
    uv[i * 2] = u * scale;
    uv[i * 2 + 1] = v * scale;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
}

/**
 * A tiny environment for space: near-black sky, a hard sun and an optional
 * warm planet glow, pre-filtered so metals get real speculars.
 */
export function spaceEnv(renderer: THREE.WebGLRenderer, sunDir: THREE.Vector3, glow?: { dir: THREE.Vector3; color: number; size: number }) {
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x030408);
  const add = (dir: THREE.Vector3, color: THREE.Color, size: number) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(size, 16, 12), new THREE.MeshBasicMaterial({ color }));
    m.position.copy(dir).normalize().multiplyScalar(40);
    env.add(m);
  };
  add(sunDir, new THREE.Color(12, 11, 10), 3);
  if (glow) add(glow.dir, new THREE.Color(glow.color).multiplyScalar(1.4), glow.size);
  // a faint cool sky dome opposite the sun, so shadow sides are not dead black
  add(sunDir.clone().negate(), new THREE.Color(0x111826), 22);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.02).texture;
  pm.dispose();
  return tex;
}
