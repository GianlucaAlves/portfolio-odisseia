import * as THREE from "three";
import type { Timeline } from "../engine/timeline";
import { easeInCubic, easeInOutCubic, lerp, range, smoothstep } from "../engine/math";
import { hullTexture, makeMonolith, makeStars, noiseGLSL, spaceEnv } from "./gl";
import { buildShip } from "./discoveryShip";
import type { FrameCtx, SceneSet } from "./types";

/*
 * ACT III: Jupiter mission. Discovery One, white and silent, Jupiter ahead.
 *   mission intro   wide shot of the whole ship
 *   reel 0 -> 1     the camera glides along the hull, tail to command sphere,
 *                   one compartment per project
 *   act4 0 -> .16   the camera leaves the ship and rushes the floating monolith
 */

export function createDiscovery(renderer: THREE.WebGLRenderer): SceneSet {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 3000);
  const clear = new THREE.Color(0x010204);

  const stars = makeStars(6000, 1500, 31);
  scene.add(stars);
  const starMat = stars.material as THREE.ShaderMaterial;

  const sunDir = new THREE.Vector3(0.85, 0.3, 0.45).normalize();
  const jupDir = new THREE.Vector3(46, -12, -290).normalize();
  scene.environment = spaceEnv(renderer, sunDir, { dir: jupDir, color: 0xc89a6a, size: 9 });

  const { map, bump } = hullTexture(9);
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map, bumpMap: bump, bumpScale: 0.35, roughness: 0.58, metalness: 0.08, envMapIntensity: 0.55, side: THREE.DoubleSide });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x6f6a64, roughness: 0.45, metalness: 0.7, envMapIntensity: 0.6, side: THREE.DoubleSide });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x07080a, roughness: 0.08, metalness: 0.2, envMapIntensity: 1.6 });
  const ship = buildShip(hullMat, metalMat, glassMat);
  scene.add(ship.group);

  // key: a hard, slightly warm sun; fill: Jupiter's tan bounce from ahead; rim: cold starlight from behind
  const sun = new THREE.DirectionalLight(0xfff4e6, 3.4);
  sun.position.copy(sunDir).multiplyScalar(40);
  const bounce = new THREE.DirectionalLight(0xffc48e, 0.55);
  bounce.position.copy(jupDir).multiplyScalar(40);
  const rim = new THREE.DirectionalLight(0x9db2ff, 0.8);
  rim.position.set(-14, 6, 30);
  scene.add(sun, bounce, rim, new THREE.HemisphereLight(0x1d2434, 0x0d0906, 0.5));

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
  const wide = { pos: new THREE.Vector3(16, 5, 34), look: new THREE.Vector3(0, 2.6, 8) };
  const wideTall = { pos: new THREE.Vector3(10, 6, 44), look: new THREE.Vector3(0, 4, 9) };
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
    ship.tick(ctx.time, ctx.reduced);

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
