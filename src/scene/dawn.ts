import * as THREE from "three";
import type { Timeline } from "../engine/timeline";
import { clamp, damp, easeInOutCubic, easeOutCubic, lerp, range, smoothstep } from "../engine/math";
import { makeBoneGeometry, makeMonolith, makeStars, rng, valueNoise2 } from "./gl";
import type { FrameCtx, SceneSet } from "./types";
import { createCodeScreen } from "./codeScreen";

/*
 * ACT I: The Dawn of Man. A desert before sunrise, the monolith, a bone.
 * Choreography (s = hero * 0.2 + act1 * 0.8, then act2 for the throw):
 *   hero        wide shot, sun under the horizon behind the monolith
 *   act1 .20    push in on the monolith
 *   act1 .40    the bone on the ground catches the first light
 *   act1 .60    orbit to the other side
 *   act1 .80    low angle: sun and crescent moon aligned over the monolith
 *   act2 0-.24  the bone is thrown, tumbles up, the sky drains to black
 */

interface Key { pos: THREE.Vector3; look: THREE.Vector3 }
const K = (px: number, py: number, pz: number, lx: number, ly: number, lz: number): Key => ({
  pos: new THREE.Vector3(px, py, pz),
  look: new THREE.Vector3(lx, ly, lz),
});

export function createDawn(renderer: THREE.WebGLRenderer, code: string[][]): SceneSet & { monolithScreen(): { x: number; y: number; r: number } } {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 900);
  const clear = new THREE.Color(0x05060a);

  // ---- Sky dome
  const skyUniforms = {
    uSun: { value: new THREE.Vector3(0, -0.05, -1).normalize() },
    uMoon: { value: new THREE.Vector3(0, 0.05, -1).normalize() },
    uDawn: { value: 0 },
    uSpace: { value: 0 },
  };
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: /* glsl */ `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun; uniform vec3 uMoon; uniform float uDawn; uniform float uSpace; varying vec3 vDir;
      float disk(vec3 d, vec3 c, float r, float soft){ float a = acos(clamp(dot(d,c),-1.0,1.0)); return 1.0 - smoothstep(r - soft, r, a); }
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 zen = mix(vec3(0.006,0.008,0.022), vec3(0.04,0.075,0.17), uDawn);
        vec3 hor = mix(vec3(0.03,0.024,0.035), vec3(0.9,0.4,0.15), uDawn);
        vec3 flatSun = normalize(vec3(uSun.x, 0.0001, uSun.z));
        float az = pow(max(dot(normalize(vec3(d.x, 0.0001, d.z)), flatSun), 0.0), 2.5);
        float band = exp(-max(h, 0.0) * mix(9.0, 4.0, uDawn));
        vec3 col = mix(zen, hor, band * (0.25 + 0.75 * az));
        col = mix(col, vec3(0.5,0.16,0.08) * uDawn * 0.4, smoothstep(0.0, -0.12, h));
        float s = max(dot(d, uSun), 0.0);
        col += vec3(1.0,0.62,0.32) * (pow(s, 12.0) * 0.35 + pow(s, 120.0) * 0.8) * uDawn;
        col += vec3(1.0,0.93,0.82) * disk(d, uSun, 0.014, 0.003) * 6.0 * smoothstep(-0.03, 0.02, dot(uSun, vec3(0,1,0)));
        vec3 off = normalize(uMoon + normalize(cross(uMoon, vec3(1,0,0))) * 0.0075);
        float moon = disk(d, uMoon, 0.0095, 0.0015) * (1.0 - disk(d, off, 0.0098, 0.0015));
        col += vec3(0.92,0.92,0.88) * moon * 2.2;
        col = mix(col, vec3(0.004,0.005,0.012), uSpace);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 48, 32), skyMat);
  sky.frustumCulled = false;
  scene.add(sky);

  const stars = makeStars(2400, 700, 21);
  scene.add(stars);
  const starMat = stars.material as THREE.ShaderMaterial;

  // Environment for the monolith's reflections: the dawn sky, baked once.
  const envScene = new THREE.Scene();
  const envSky = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), skyMat.clone());
  (envSky.material as THREE.ShaderMaterial).uniforms.uDawn.value = 0.85;
  (envSky.material as THREE.ShaderMaterial).uniforms.uSun.value = new THREE.Vector3(0, 0.12, -1).normalize();
  envScene.add(envSky);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(envScene, 0.02).texture;
  pmrem.dispose();

  // ---- Terrain
  const noise = valueNoise2(19);
  const height = (x: number, z: number) => {
    const d = Math.hypot(x, z);
    let h = noise(x * 0.025, z * 0.025) * 4.5 + noise(x * 0.09, z * 0.09) * 1.1 + noise(x * 0.4, z * 0.4) * 0.12;
    h += Math.max(0, -z - 50) * 0.06 * (0.6 + noise(x * 0.05, 3.1));
    return h * smoothstep(clamp((d - 5) / 40));
  };
  const tg = new THREE.PlaneGeometry(520, 520, 220, 220);
  tg.rotateX(-Math.PI / 2);
  const tp = tg.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < tp.count; i++) tp.setY(i, height(tp.getX(i), tp.getZ(i)));
  tg.computeVertexNormals();
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x6e4c33, roughness: 0.97, metalness: 0, flatShading: true });
  const ground = new THREE.Mesh(tg, groundMat);
  scene.add(ground);

  const rocksMat = new THREE.MeshStandardMaterial({ color: 0x4a362a, roughness: 1, flatShading: true });
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), rocksMat, 110);
  const r = rng(5);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < rocks.count; i++) {
    const a = r() * Math.PI * 2;
    const d = 5 + r() ** 1.4 * 70;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    const s = 0.15 + r() ** 2 * (d > 20 ? 3.2 : 1.1);
    m4.compose(
      new THREE.Vector3(x, height(x, z) - s * 0.35, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3)),
      new THREE.Vector3(s * (0.8 + r() * 0.6), s * (0.5 + r() * 0.5), s * (0.8 + r() * 0.6)),
    );
    rocks.setMatrixAt(i, m4);
  }
  scene.add(rocks);

  // ---- Monolith, rim glow and the light that follows the cursor
  const monolith = makeMonolith(3.6, env);
  monolith.position.set(0, 1.8, 0);
  scene.add(monolith);
  const rimMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uGlow: { value: 0 }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vW; varying vec3 vP; void main(){ vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; vP = position; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */ `uniform float uGlow; uniform float uTime; varying vec3 vN; varying vec3 vW; varying vec3 vP;
      void main(){ vec3 V = normalize(cameraPosition - vW); float f = pow(1.0 - abs(dot(normalize(vN), V)), 2.5);
        float scan = 0.65 + 0.35 * sin(vP.y * 9.0 - uTime * 2.2);
        gl_FragColor = vec4(vec3(0.75,0.82,1.0) * f * uGlow * scan, 1.0); }`,
  });
  const rim = new THREE.Mesh(monolith.geometry, rimMat);
  rim.scale.setScalar(1.04);
  monolith.add(rim);
  // The monolith's face is a screen: Act I types the code he learned onto it.
  const codeW = 1.44;
  const screenFace = createCodeScreen(code, [0.2, 0.4, 0.6, 0.8], codeW, codeW * (1152 / 512));
  screenFace.mesh.position.set(0, 0.02, 0.214);
  monolith.add(screenFace.mesh);

  const pointerLight = new THREE.PointLight(0xd8e0ff, 0, 7, 1.6);
  scene.add(pointerLight);

  // ---- The bone
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xd8c9a8, roughness: 0.75, metalness: 0, emissive: 0x2a2014, emissiveIntensity: 0 });
  const bone = new THREE.Mesh(makeBoneGeometry(), boneMat);
  bone.scale.setScalar(0.42);
  const boneRest = new THREE.Vector3(1.7, 0.07, 2.7);
  bone.position.copy(boneRest);
  bone.rotation.set(0, 0.7, Math.PI / 2);
  scene.add(bone);

  // ---- Dust in the air
  const dustCount = 500;
  const dp = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) dp.set([(r() - 0.5) * 30, r() * 6, (r() - 0.5) * 30 + 2], i * 3);
  const dustG = new THREE.BufferGeometry();
  dustG.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dustMat = new THREE.PointsMaterial({ color: 0xffc89a, size: 0.035, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending });
  const dust = new THREE.Points(dustG, dustMat);
  scene.add(dust);

  // ---- Light
  const sun = new THREE.DirectionalLight(0xffb27a, 0);
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0x33406a, 0x2a1a10, 0.35);
  scene.add(hemi);
  scene.fog = new THREE.FogExp2(0x1a1416, 0.012);
  const fog = scene.fog as THREE.FogExp2;

  // ---- Camera keys
  const wideKeys = [
    K(1.2, 1.7, 13, -3.4, 2.2, 0), // hero: monolith sits right of the headline
    K(0.6, 1.5, 7.2, 0, 2.0, 0), // act1 .20 face to face: a blank screen
    K(1.5, 1.05, 6.6, 0.5, 1.5, 1.2), // act1 .40 first code, the bone lit at its foot
    K(-2.2, 1.2, 6.0, 0, 2.2, 0), // act1 .60 the server code
    K(0.25, 0.5, 5.6, 0, 3.3, 0), // act1 .80 alignment over the first project
  ];
  const tallKeys = [
    K(0, 1.8, 15, 0, 2.6, 0),
    K(0.3, 1.5, 8.6, 0, 2.1, 0),
    K(1.2, 1.1, 8.2, 0.4, 1.7, 1.0),
    K(-2.0, 1.2, 8.0, 0, 2.3, 0),
    K(0.2, 0.5, 6.6, 0, 3.3, 0),
  ];

  const pos = new THREE.Vector3();
  const look = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const sunDir = new THREE.Vector3();
  const alignDir = new THREE.Vector3();
  let glow = 0;
  let spin = 0;
  const proj = new THREE.Vector3();
  const screen = { x: 0, y: 0, r: 0 };
  let vw = 1, vh = 1;

  function sample(keys: Key[], s: number) {
    // s in 0..4 across the keys
    const i = Math.min(keys.length - 2, Math.floor(s));
    const f = easeInOutCubic(clamp(s - i));
    pos.lerpVectors(keys[i].pos, keys[i + 1].pos, f);
    look.lerpVectors(keys[i].look, keys[i + 1].look, f);
  }

  function update(t: Timeline, ctx: FrameCtx) {
    const keys = ctx.aspect < 0.9 ? tallKeys : wideKeys;
    // key index: 0 at the hero top, 1 when act I pins (held through its intertitle), then keys at act I .48, .68, .88
    const times = [0.2, 0.48, 0.68, 0.88];
    let sKey = range(t.hero, 0.3, 1);
    if (t.act1 > 0) {
      sKey = 1;
      for (let j = 0; j < 3; j++) if (t.act1 > times[j]) sKey = 1 + j + range(t.act1, times[j], times[j + 1]);
    }
    sample(keys, sKey);

    // dawn rises across hero + act1
    const dawn = clamp(0.12 + t.hero * 0.18 + t.act1 * 0.75);
    const throwP = range(t.act2, 0, 0.24);
    const space = smoothstep(range(t.act2, 0.02, 0.16));

    // sun elevation, then aligned over the monolith for the low-angle shot
    const e = lerp(-0.035, 0.16, smoothstep(clamp(dawn * 1.2)));
    sunDir.set(0.08, Math.sin(e), -Math.cos(e)).normalize();
    const align = smoothstep(range(t.act1, 0.7, 0.9));
    alignDir.set(0, 3.6 + 1.15, 0).sub(pos).normalize();
    sunDir.lerp(alignDir, align).normalize();
    skyUniforms.uSun.value.copy(sunDir);
    tmp.copy(sunDir).applyAxisAngle(new THREE.Vector3(1, 0, 0), 0.085 + 0.05 * (1 - align));
    skyUniforms.uMoon.value.copy(tmp);
    skyUniforms.uDawn.value = dawn;
    skyUniforms.uSpace.value = space;
    starMat.uniforms.uOpacity.value = clamp(1 - dawn * 1.4) * 0.9 + space;
    starMat.uniforms.uTime.value = ctx.time;

    sun.position.copy(sunDir).multiplyScalar(50);
    sun.intensity = 2.4 * smoothstep(clamp(dawn * 1.3 - 0.15)) * (1 - space);
    hemi.intensity = (0.18 + 0.4 * dawn) * (1 - space * 0.9);
    fog.color.setRGB(lerp(0.03, 0.5, dawn), lerp(0.025, 0.24, dawn), lerp(0.035, 0.13, dawn)).lerp(new THREE.Color(0x020306), space);
    fog.density = lerp(0.018, 0.009, dawn) + space * 0.02;

    // ---- the throw: bone tumbles up, camera follows it into a black sky
    if (throwP > 0) {
      const up = easeOutCubic(throwP);
      bone.position.set(lerp(boneRest.x, 0.4, up), lerp(boneRest.y, 11, up), lerp(boneRest.z, 1.2, up));
      spin += ctx.dt * (ctx.reduced ? 0 : 2.4);
      bone.rotation.set(0.25, 0.7 * (1 - up), Math.PI / 2 + throwP * 9 + spin);
      const k = smoothstep(throwP);
      pos.lerp(tmp.set(0.2, 2.2, 10), k);
      look.lerp(bone.position, smoothstep(range(throwP, 0, 0.5)));
    } else {
      bone.position.copy(boneRest);
      bone.rotation.set(0, 0.7, Math.PI / 2);
      spin = 0;
    }
    boneMat.emissiveIntensity = smoothstep(range(t.act1, 0.36, 0.46)) * (1 - smoothstep(range(t.act1, 0.58, 0.68))) * 1.2;

    // pointer parallax and the monolith turning toward the cursor
    const px = ctx.pointer.x, py = ctx.pointer.y;
    pos.x += px * 0.35 * (1 - throwP);
    pos.y += py * 0.18 * (1 - throwP);
    camera.position.copy(pos);
    camera.lookAt(look);
    camera.updateMatrixWorld();

    monolith.rotation.y = damp(monolith.rotation.y, px * 0.22, 3, ctx.dt);
    monolith.rotation.x = damp(monolith.rotation.x, -py * 0.03, 3, ctx.dt);

    // screen-space proximity of the cursor to the monolith drives the hum
    proj.copy(monolith.position).project(camera);
    screen.x = (proj.x * 0.5 + 0.5) * vw;
    screen.y = (-proj.y * 0.5 + 0.5) * vh;
    tmp.set(0, 3.6, 0).project(camera);
    screen.r = Math.abs(((-tmp.y * 0.5 + 0.5) * vh) - screen.y) * 1.1 + 40;
    let near = 0;
    if (ctx.pointerPx && proj.z < 1) {
      const d = Math.hypot(ctx.pointerPx.x - screen.x, ctx.pointerPx.y - screen.y);
      near = clamp(1 - d / (screen.r * 1.5));
    }
    glow = damp(glow, near, 4, ctx.dt);
    rimMat.uniforms.uGlow.value = glow * 0.9 + (ctx.reduced ? 0 : 0.05 * Math.sin(ctx.time * 0.8) + 0.05);
    rimMat.uniforms.uTime.value = ctx.time;

    // pointer light sits on a plane just in front of the monolith
    tmp.set(px, py, 0.5).unproject(camera).sub(camera.position).normalize();
    const planeZ = 0.9;
    const dist = (planeZ - camera.position.z) / (tmp.z || -1e-4);
    if (dist > 0) pointerLight.position.copy(camera.position).addScaledVector(tmp, dist);
    pointerLight.position.y = clamp(pointerLight.position.y, 0.3, 4.2);
    pointerLight.intensity = ctx.pointerPx ? 0.4 + glow * 9 : 0;

    // dust drifts
    if (!ctx.reduced) dust.rotation.y += ctx.dt * 0.01;
    dustMat.opacity = 0.45 * dawn * (1 - space);
    ground.visible = space < 0.995;
    screenFace.update(t.act1, t.hero, 1 - smoothstep(range(t.act2, 0, 0.07)), ctx.time, ctx.dt, ctx.reduced);
  }

  function resize(w: number, h: number) {
    vw = w;
    vh = h;
    camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 52 : 42;
    camera.updateProjectionMatrix();
  }

  return {
    name: "dawn",
    scene,
    camera,
    clear,
    post: { vignette: 0.9, grain: 0.06, aberration: 0.6 },
    update,
    resize,
    monolithScreen: () => screen,
  };
}
