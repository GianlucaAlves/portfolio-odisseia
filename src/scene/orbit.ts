import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Timeline } from "../engine/timeline";
import { clamp, damp, easeInOutCubic, easeOutCubic, lerp, range, smoothstep } from "../engine/math";
import { makeBoneGeometry, makeEarth, makeStars, panelTexture, rng } from "./gl";
import type { FrameCtx, SceneSet } from "./types";

/*
 * ACT II: The leap. The thrown bone, cut to orbit, dissolves into a cloud of
 * points that reassembles as a two-wheel station. Each of its five modules is
 * one part of the stack; scroll turns the wheel to bring each to the front.
 *   act2 .22-.30  bone tumbling against the stars
 *   act2 .30-.50  bone -> particles -> station
 *   act2 .46-1.0  modules 01..05 rotate to the front
 *   orbit         the station drifts aside while the experience scrolls past
 */

export const MODULE_COUNT = 5;
const RING_R = 2.6;
const TILT = 0.42;

function buildStation(hullMat: THREE.Material) {
  const parts: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry) => parts.push(g);
  add(new THREE.CylinderGeometry(0.34, 0.34, 2.6, 28, 1));
  add(new THREE.CylinderGeometry(0.2, 0.26, 0.6, 20).translate(0, 1.55, 0));
  add(new THREE.CylinderGeometry(0.55, 0.2, 0.18, 24).translate(0, -1.4, 0));
  for (const y of [-0.6, 0.6]) {
    add(new THREE.TorusGeometry(RING_R, 0.17, 18, 160).rotateX(Math.PI / 2).translate(0, y, 0));
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + (y > 0 ? 0 : Math.PI / 4);
      const spoke = new THREE.CylinderGeometry(0.055, 0.055, RING_R - 0.35, 10).rotateZ(Math.PI / 2);
      spoke.translate((RING_R - 0.35) / 2 + 0.3, y, 0).rotateY(-a);
      add(spoke);
    }
    for (let k = 0; k < 20; k++) {
      const a = (k / 20) * Math.PI * 2;
      const box = new THREE.BoxGeometry(0.12, 0.22, 0.3).rotateY(-a).translate(Math.cos(a) * (RING_R + 0.17), y, Math.sin(a) * (RING_R + 0.17));
      add(box);
    }
  }
  const hull = mergeGeometries(parts)!;
  const hullMesh = new THREE.Mesh(hull, hullMat);

  // the five stack modules sit on the upper wheel
  const modules: THREE.Mesh[] = [];
  const moduleGeo = new THREE.BoxGeometry(0.62, 0.42, 0.95);
  for (let i = 0; i < MODULE_COUNT; i++) {
    const a = (i / MODULE_COUNT) * Math.PI * 2;
    const mat = new THREE.MeshStandardMaterial({ color: 0xcfcac0, roughness: 0.5, metalness: 0.25, emissive: 0xd8301f, emissiveIntensity: 0 });
    const m = new THREE.Mesh(moduleGeo, mat);
    m.position.set(Math.cos(a) * RING_R, 0.6 + 0.36, Math.sin(a) * RING_R);
    m.rotation.y = -a;
    m.userData.angle = a;
    modules.push(m);
  }
  // window band: a thin warm line around each wheel
  const windows = new THREE.Group();
  for (const y of [-0.6, 0.6]) {
    const w = new THREE.Mesh(new THREE.TorusGeometry(RING_R + 0.175, 0.02, 6, 220).rotateX(Math.PI / 2).translate(0, y, 0), new THREE.MeshBasicMaterial({ color: 0xffd7a0, transparent: true, opacity: 0.85 }));
    windows.add(w);
  }
  // geometry used only for sampling the particle targets (hull + modules)
  // (the modules are left out: they are not part of the bone, they dock later, one per stack area)
  const sampleGeo = hull.clone();
  return { hullMesh, modules, windows, sampleGeo };
}

export interface Tag { x: number; y: number; o: number; active: boolean }

export function createOrbit(): SceneSet & { tags: Tag[] } {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 1200);
  const clear = new THREE.Color(0x020306);

  const stars = makeStars(5000, 600, 8);
  scene.add(stars);
  const starMat = stars.material as THREE.ShaderMaterial;

  const { group: earth, material: earthMat } = makeEarth(42);
  earth.position.set(-14, -58, -46);
  earth.rotation.z = 0.35;
  scene.add(earth);

  const sun = new THREE.DirectionalLight(0xfff1e0, 2.6);
  sun.position.set(-8, 5, 7);
  scene.add(sun, new THREE.AmbientLight(0x1a2236, 0.55));
  const rimLight = new THREE.DirectionalLight(0x9aaccc, 0.35);
  rimLight.position.set(6, -2, -6);
  scene.add(rimLight);

  // The rig carries bone, particles and station so they share one orientation.
  const rig = new THREE.Group();
  scene.add(rig);

  const tex = panelTexture(4);
  tex.repeat.set(6, 2);
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.55, metalness: 0.2, transparent: true, opacity: 0 });
  const station = buildStation(hullMat);
  const stationGroup = new THREE.Group();
  stationGroup.add(station.hullMesh, station.windows, ...station.modules);
  rig.add(stationGroup);

  // ---- the shuttle that docks while the Ericsson chapter scrolls by
  const shuttle = new THREE.Group();
  const shMat = new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.45, metalness: 0.3 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.62, 18), shMat);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 18).rotateX(Math.PI), shMat);
  nose.position.y = -0.42;
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.16), shMat);
  wing.position.y = 0.12;
  const engine = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.5, 0.7), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  engine.position.y = 0.36;
  shuttle.add(body, nose, wing, engine);
  shuttle.visible = false;
  stationGroup.add(shuttle);
  const port = new THREE.Vector3(0, 1.85 + 0.53, 0);
  const approach = new THREE.Vector3(2.6, 6.2, 3.4);
  const dockLight = new THREE.PointLight(0xffc890, 0, 4, 1.5);
  dockLight.position.set(0, 1.9, 0);
  stationGroup.add(dockLight);

  const boneGeo = makeBoneGeometry();
  const BONE_SCALE = 1.25;
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xd8c9a8, roughness: 0.72, transparent: true, opacity: 1 });
  const bone = new THREE.Mesh(boneGeo, boneMat);
  bone.scale.setScalar(BONE_SCALE);
  rig.add(bone);

  // ---- particles: aFrom on the bone, aTo on the station
  const N = 7000;
  const random = rng(42);
  const from = new Float32Array(N * 3);
  const to = new Float32Array(N * 3);
  const rnd = new Float32Array(N * 4);
  // seeded sampling (setRandomGenerator exists at runtime but is missing from @types/three)
  const seeded = (s: MeshSurfaceSampler) => ((s as unknown as { randomFunction: () => number }).randomFunction = random, s.build());
  const sBone = seeded(new MeshSurfaceSampler(new THREE.Mesh(boneGeo)));
  const sSt = seeded(new MeshSurfaceSampler(new THREE.Mesh(station.sampleGeo)));
  const v = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    sBone.sample(v);
    v.multiplyScalar(BONE_SCALE);
    from.set([v.x, v.y, v.z], i * 3);
    sSt.sample(v);
    to.set([v.x, v.y, v.z], i * 3);
    rnd.set([random(), random(), random(), random()], i * 4);
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute("position", new THREE.BufferAttribute(from.slice(), 3));
  pg.setAttribute("aFrom", new THREE.BufferAttribute(from, 3));
  pg.setAttribute("aTo", new THREE.BufferAttribute(to, 3));
  pg.setAttribute("aRand", new THREE.BufferAttribute(rnd, 4));
  const pMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uMorph: { value: 0 }, uTime: { value: 0 }, uOpacity: { value: 0 }, uPixel: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute vec3 aFrom; attribute vec3 aTo; attribute vec4 aRand;
      uniform float uMorph; uniform float uTime; uniform float uPixel; varying float vHeat;
      void main(){
        float d = aRand.x * 0.42;
        float t = clamp((uMorph - d) / 0.58, 0.0, 1.0);
        t = t * t * (3.0 - 2.0 * t);
        vec3 p = mix(aFrom, aTo, t);
        float s = sin(t * 3.14159);
        vec3 dir = normalize(aRand.yzw - 0.5 + 0.0001);
        p += dir * s * (0.15 + aRand.x * 0.55);
        p += vec3(sin(uTime * 1.3 + aRand.y * 6.28), cos(uTime * 1.1 + aRand.z * 6.28), sin(uTime * 0.9 + aRand.w * 6.28)) * 0.04 * s;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (1.4 + s * 2.2 + aRand.w) * uPixel * (7.0 / -mv.z);
        vHeat = s;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOpacity; varying float vHeat;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.05, d);
        vec3 c = mix(vec3(1.0, 0.9, 0.74), vec3(0.62, 0.78, 1.0), vHeat);
        gl_FragColor = vec4(c, a * uOpacity * (0.55 + 0.6 * vHeat));
      }`,
  });
  const points = new THREE.Points(pg, pMat);
  points.frustumCulled = false;
  rig.add(points);

  // ---- state
  const qBone = new THREE.Quaternion();
  const qStation = new THREE.Quaternion();
  const e = new THREE.Euler();
  const tags: Tag[] = Array.from({ length: MODULE_COUNT }, () => ({ x: 0, y: 0, o: 0, active: false }));
  const wp = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  const toCam = new THREE.Vector3();
  let vw = 1, vh = 1;
  let ambient = 0;
  let rotY = -Math.PI / 2;
  const glow = new Float32Array(MODULE_COUNT);
  const dock = new Float32Array(MODULE_COUNT);
  const flash = new Float32Array(MODULE_COUNT);

  function update(t: Timeline, ctx: FrameCtx) {
    const p = t.active === "orbita" || t.active === "missao" ? 1 : t.act2;
    const o = t.orbit;
    const tall = ctx.aspect < 0.9;
    if (!ctx.reduced) ambient += ctx.dt;

    starMat.uniforms.uTime.value = ctx.time;
    earthMat.uniforms.uTime.value = ambient;
    earth.rotation.y = ambient * 0.004 + p * 0.25;
    earth.position.y = lerp(-64, -54, smoothstep(range(p, 0.28, 0.7))) + o * 6;

    // morph
    const morph = range(p, 0.3, 0.5);
    pMat.uniforms.uMorph.value = morph;
    pMat.uniforms.uTime.value = ambient;
    pMat.uniforms.uOpacity.value = smoothstep(range(p, 0.27, 0.31)) * (1 - smoothstep(range(p, 0.5, 0.57)));
    points.visible = pMat.uniforms.uOpacity.value > 0.001;
    boneMat.opacity = 1 - smoothstep(range(p, 0.29, 0.34));
    bone.visible = boneMat.opacity > 0.001;
    hullMat.opacity = smoothstep(range(p, 0.44, 0.53));
    stationGroup.visible = hullMat.opacity > 0.001;
    // modules dock one at a time, in the order the stack was learned
    const start = 0.46, step = (0.975 - start) / MODULE_COUNT;
    let docked = 0;
    for (let i = 0; i < MODULE_COUNT; i++) {
      const a = start + i * step;
      const d = p >= 1 ? 1 : easeOutCubic(range(p, a - 0.035, a + 0.045));
      dock[i] = d;
      flash[i] = smoothstep(range(p, a + 0.03, a + 0.045)) * (1 - smoothstep(range(p, a + 0.045, a + 0.1)));
      docked += d;
      const m = station.modules[i];
      const ang = m.userData.angle as number;
      const out = 1 - d;
      m.position.set(Math.cos(ang) * (RING_R + out * 5), 0.96 + out * 2.4, Math.sin(ang) * (RING_R + out * 5));
      m.rotation.set(out * 1.1, -ang + out * 2.4, out * 0.5);
      const mm = m.material as THREE.MeshStandardMaterial;
      mm.transparent = true;
      mm.opacity = hullMat.opacity * smoothstep(clamp(d * 2.5));
      m.visible = mm.opacity > 0.002;
    }
    const life = 0.25 + 0.75 * (docked / MODULE_COUNT);
    (station.windows.children as THREE.Mesh[]).forEach((w) => ((w.material as THREE.MeshBasicMaterial).opacity = hullMat.opacity * 0.85 * life));

    // the shuttle docks during the Ericsson chapter
    const sd = easeInOutCubic(range(o, 0.04, 0.4));
    shuttle.visible = o > 0.01 && hullMat.opacity > 0.5;
    shuttle.position.lerpVectors(approach, port, sd);
    shuttle.rotation.set((1 - sd) * 0.5, 0, (1 - sd) * -0.7);
    (engine.material as THREE.MeshBasicMaterial).opacity = 1 - smoothstep(range(o, 0.36, 0.42));
    dockLight.intensity = smoothstep(range(o, 0.38, 0.42)) * (1 - smoothstep(range(o, 0.42, 0.6))) * 6 + smoothstep(range(o, 0.4, 0.45)) * 0.6;

    // orientation: tumbling bone -> tilted station turned to the active module
    const spin = p * 16 + ambient * 0.7;
    e.set(0.15, 0.3, spin);
    qBone.setFromEuler(e);
    const f = range(p, start + step / 2, 0.975 - step / 2) * (MODULE_COUNT - 1);
    const targetY = (f * Math.PI * 2) / MODULE_COUNT - Math.PI / 2 + o * 1.6 + ambient * 0.03 * smoothstep(o * 3);
    rotY = targetY;
    e.set(TILT, rotY, 0, "XYZ");
    qStation.setFromEuler(e);
    const k = easeInOutCubic(range(p, 0.3, 0.52));
    rig.quaternion.slerpQuaternions(qBone, qStation, k);

    // camera
    const dist = lerp(6.2, tall ? 15 : 10.8, smoothstep(range(p, 0.3, 0.52))) + o * 3;
    const side = tall ? 0 : lerp(0, -2.2, smoothstep(range(p, 0.46, 0.56)));
    rig.position.set(lerp(0, tall ? 0 : 3.6, smoothstep(o * 1.4)), tall ? lerp(0, 1.4, smoothstep(range(p, 0.46, 0.56))) : 0, 0);
    camera.position.set(side + ctx.pointer.x * 0.5, 1.1 + ctx.pointer.y * 0.35 + o * 1.5, dist);
    camera.lookAt(side * 0.4 + rig.position.x * 0.5, rig.position.y * 0.8, 0);
    camera.updateMatrixWorld();

    // modules: glow the active one, project tags for the DOM layer
    const activeIdx = p >= start && t.active === "salto" ? Math.round(f) : -1;
    rig.updateMatrixWorld();
    for (let i = 0; i < MODULE_COUNT; i++) {
      const m = station.modules[i];
      glow[i] = damp(glow[i], i === activeIdx ? 1 : 0, 6, ctx.dt);
      (m.material as THREE.MeshStandardMaterial).emissiveIntensity = glow[i] * 0.9 + flash[i] * 2.4;
      m.getWorldPosition(wp);
      nrm.set(Math.cos(m.userData.angle), 0, Math.sin(m.userData.angle)).applyQuaternion(rig.quaternion);
      toCam.copy(camera.position).sub(wp).normalize();
      const facing = clamp(nrm.dot(toCam) * 2 + 0.3);
      wp.project(camera);
      const tg = tags[i];
      tg.x = (wp.x * 0.5 + 0.5) * vw;
      tg.y = (-wp.y * 0.5 + 0.5) * vh;
      tg.active = i === activeIdx;
      tg.o = t.active === "salto" ? hullMat.opacity * facing * smoothstep(range(dock[i], 0.85, 1)) : 0;
    }
  }

  function resize(w: number, h: number) {
    vw = w;
    vh = h;
    camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 50 : 40;
    camera.updateProjectionMatrix();
  }

  return {
    name: "orbit",
    scene,
    camera,
    clear,
    post: { vignette: 0.85, grain: 0.05, aberration: 0.8 },
    update,
    resize,
    tags,
    setPixel(px: number) {
      pMat.uniforms.uPixel.value = px;
      starMat.uniforms.uPixel.value = px;
    },
  } as SceneSet & { tags: Tag[]; setPixel(px: number): void };
}
