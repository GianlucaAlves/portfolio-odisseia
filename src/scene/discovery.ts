import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Timeline } from "../engine/timeline";
import { easeInCubic, easeInOutCubic, lerp, range, smoothstep } from "../engine/math";
import { makeMonolith, makeStars, noiseGLSL, panelTexture } from "./gl";
import type { FrameCtx, SceneSet } from "./types";

/*
 * ACT III: Jupiter mission. Discovery One, white and silent, Jupiter ahead.
 *   mission intro   wide shot of the whole ship
 *   reel 0 -> 1     the camera glides along the hull, tail to command sphere,
 *                   one compartment per project
 *   act4 0 -> .16   the camera leaves the ship and rushes the floating monolith
 */

function buildShip(hullMat: THREE.Material, darkMat: THREE.Material) {
  const g: THREE.BufferGeometry[] = [];
  const dark: THREE.BufferGeometry[] = [];
  g.push(new THREE.SphereGeometry(1.3, 56, 40));
  g.push(new THREE.CylinderGeometry(0.4, 0.55, 1.4, 24).rotateX(Math.PI / 2).translate(0, 0, 1.75));
  g.push(new THREE.CylinderGeometry(0.17, 0.17, 15.5, 14).rotateX(Math.PI / 2).translate(0, 0, 10));
  for (let z = 2.8; z < 16.5; z += 0.95) {
    g.push(new THREE.BoxGeometry(0.62, 0.62, 0.26).translate(0, 0, z));
  }
  for (const [x, y] of [[0.55, 0.55], [-0.55, 0.55], [0.55, -0.55], [-0.55, -0.55]]) {
    g.push(new THREE.BoxGeometry(0.5, 0.5, 2.8).translate(x, y, 13.4));
  }
  g.push(new THREE.BoxGeometry(1.9, 1.45, 2.8).translate(0, 0, 18));
  g.push(new THREE.BoxGeometry(2.4, 0.18, 1.4).translate(0, 0.82, 17.6));
  for (const x of [-0.6, 0, 0.6]) {
    g.push(new THREE.CylinderGeometry(0.22, 0.42, 0.9, 20, 1, true).rotateX(Math.PI / 2).translate(x, 0, 19.85));
  }
  // antenna mast and dish under the neck
  g.push(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8).translate(0, -0.95, 2.4));
  g.push(new THREE.CylinderGeometry(0.55, 0.08, 0.22, 24, 1, true).rotateX(-Math.PI / 2.4).translate(0, -1.55, 2.6));
  // pod bay: the dark window band and three doors on the sphere's face
  dark.push(new THREE.BoxGeometry(1.15, 0.2, 0.3).translate(0, 0.42, -1.14));
  for (const x of [-0.5, 0, 0.5]) dark.push(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 24).rotateX(Math.PI / 2).translate(x, -0.3, -1.2));
  const ship = new THREE.Group();
  ship.add(new THREE.Mesh(mergeGeometries(g.map((x) => x.toNonIndexed()))!, hullMat));
  ship.add(new THREE.Mesh(mergeGeometries(dark.map((x) => x.toNonIndexed()))!, darkMat));
  const windowGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.12), new THREE.MeshBasicMaterial({ color: 0xffc58a, transparent: true, opacity: 0.55 }));
  windowGlow.position.set(0, 0.42, -1.3);
  windowGlow.rotation.y = Math.PI;
  ship.add(windowGlow);
  return ship;
}

export function createDiscovery(): SceneSet {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 3000);
  const clear = new THREE.Color(0x010204);

  const stars = makeStars(6000, 1500, 31);
  scene.add(stars);
  const starMat = stars.material as THREE.ShaderMaterial;

  const tex = panelTexture(9);
  tex.repeat.set(4, 4);
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.62, metalness: 0.12 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.25, metalness: 0.4 });
  const ship = buildShip(hullMat, darkMat);
  scene.add(ship);

  const sunDir = new THREE.Vector3(0.85, 0.3, 0.45).normalize();
  const sun = new THREE.DirectionalLight(0xfff6ea, 3.2);
  sun.position.copy(sunDir).multiplyScalar(40);
  scene.add(sun, new THREE.AmbientLight(0x10141e, 0.6));
  const fill = new THREE.DirectionalLight(0xffb27a, 0.35);
  fill.position.set(-10, -4, -30);
  scene.add(fill);

  // Jupiter
  const jupMat = new THREE.ShaderMaterial({
    uniforms: { uSun: { value: sunDir }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(mat3(modelMatrix)*normal); vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `uniform vec3 uSun; uniform float uTime; varying vec3 vN; varying vec3 vP;
      ${noiseGLSL}
      void main(){
        vec3 p = normalize(vP);
        float turb = fbm(vec3(p.x * 2.5, p.y * 9.0, p.z * 2.5) + vec3(uTime * 0.01, 0.0, 0.0));
        float lat = p.y * 11.0 + turb * 1.3;
        float b = 0.5 + 0.5 * sin(lat * 2.2);
        vec3 cream = vec3(0.93, 0.85, 0.72), tan = vec3(0.74, 0.55, 0.38), brown = vec3(0.42, 0.27, 0.18);
        vec3 col = mix(brown, cream, b);
        col = mix(col, tan, smoothstep(0.3, 0.8, sin(lat * 0.7 + 1.0)) * 0.5);
        vec2 spot = vec2(atan(p.z, p.x) - 0.9, p.y + 0.36) * vec2(1.0, 2.6);
        float grs = smoothstep(0.32, 0.0, length(spot) + turb * 0.05);
        col = mix(col, vec3(0.75, 0.33, 0.2), grs * 0.85);
        float l = max(dot(normalize(vN), uSun), 0.0);
        col *= 0.03 + 1.05 * pow(l, 0.8);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const jupiter = new THREE.Mesh(new THREE.SphereGeometry(70, 96, 64), jupMat);
  jupiter.position.set(46, -12, -290);
  jupiter.rotation.z = 0.05;
  scene.add(jupiter);
  const moonMat = new THREE.MeshStandardMaterial({ color: 0xbdb3a3, roughness: 1 });
  for (const [x, y, z, r] of [[-40, 18, -230, 2.4], [-12, -16, -180, 1.4], [110, 30, -340, 3.2]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), moonMat);
    m.position.set(x, y, z);
    scene.add(m);
  }

  // the monolith waiting in orbit
  const monolith = makeMonolith(12);
  monolith.position.set(7, 2, -92);
  monolith.rotation.set(0.15, 0.6, 0.35);
  (monolith.material as THREE.MeshPhysicalMaterial).color.set(0x030304);
  scene.add(monolith);

  // camera paths
  const posPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(4.2, 1.6, 24),
    new THREE.Vector3(3.4, 1.2, 17),
    new THREE.Vector3(2.9, -0.6, 11),
    new THREE.Vector3(3.1, 1.0, 5.5),
    new THREE.Vector3(2.6, 0.7, 1.2),
    new THREE.Vector3(1.9, 0.5, -3.2),
  ]);
  const lookPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 18),
    new THREE.Vector3(0, 0, 13),
    new THREE.Vector3(0, 0, 7),
    new THREE.Vector3(0, 0, 2),
    new THREE.Vector3(0, 0.1, -2),
    new THREE.Vector3(2, 0.6, -40),
  ]);
  const wide = { pos: new THREE.Vector3(16, 5, 34), look: new THREE.Vector3(0, 0, 8) };
  const wideTall = { pos: new THREE.Vector3(10, 6, 44), look: new THREE.Vector3(0, 0, 9) };
  const pos = new THREE.Vector3();
  const look = new THREE.Vector3();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  let ambient = 0;

  function update(t: Timeline, ctx: FrameCtx) {
    if (!ctx.reduced) ambient += ctx.dt;
    starMat.uniforms.uTime.value = ctx.time;
    jupMat.uniforms.uTime.value = ambient;
    jupiter.rotation.y = ambient * 0.01;
    monolith.rotation.y = 0.6 + ambient * 0.02;

    const tall = ctx.aspect < 0.9;
    const w = tall ? wideTall : wide;
    // intro: wide shot easing toward the tail
    const intro = smoothstep(range(t.missionIntro, 0.3, 1));
    const q = easeInOutCubic(t.reel);
    posPath.getPoint(q, a);
    lookPath.getPoint(q, b);
    if (tall) a.x *= 1.35, a.z += 2.5;
    pos.lerpVectors(w.pos, a, intro);
    look.lerpVectors(w.look, b, intro);

    // act IV: leave the ship and rush the monolith
    if (t.active === "infinito" || t.active === "contato") {
      const rush = easeInCubic(range(t.act4, 0, 0.17));
      pos.lerp(b.set(monolith.position.x - 1.2, monolith.position.y + 0.5, monolith.position.z + 9), rush);
      look.lerp(monolith.position, smoothstep(range(t.act4, 0, 0.08)));
    }

    pos.x += ctx.pointer.x * 0.4;
    pos.y += ctx.pointer.y * 0.25;
    camera.position.copy(pos);
    camera.lookAt(look);
    // a gentle roll as it flies along the hull
    camera.rotateZ(lerp(0.04, -0.03, t.reel) + ctx.pointer.x * -0.015);
  }

  function resize(w: number, h: number) {
    camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 52 : 38;
    camera.updateProjectionMatrix();
  }

  return { name: "discovery", scene, camera, clear, post: { vignette: 0.95, grain: 0.055, aberration: 0.7 }, update, resize };
}
