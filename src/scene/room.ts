import * as THREE from "three";
import type { Timeline } from "../engine/timeline";
import { damp, lerp, smoothstep } from "../engine/math";
import { makeMonolith, noiseGLSL } from "./gl";
import type { FrameCtx, SceneSet } from "./types";

/*
 * The white room. A floor of lit tiles, the monolith standing at the foot of
 * the room, and a small luminous orb (the star child) drifting near it.
 * Calm on purpose: the contact copy is the point of this screen.
 */
export function createRoom(roomColor: THREE.Color, renderer?: THREE.WebGLRenderer): SceneSet {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
  const clear = roomColor.clone();
  scene.fog = new THREE.Fog(roomColor.clone(), 9, 34);

  const floorMat = new THREE.ShaderMaterial({
    fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 } }]),
    vertexShader: /* glsl */ `
      #include <fog_pars_vertex>
      varying vec2 vXZ;
      void main(){ vec4 w = modelMatrix * vec4(position,1.0); vXZ = w.xz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <fog_pars_fragment>
      uniform float uTime; varying vec2 vXZ;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
      void main(){
        vec2 g = vXZ / 1.6;
        vec2 f = fract(g); vec2 id = floor(g);
        float e = 0.035;
        float seam = smoothstep(0.0, e, f.x) * smoothstep(1.0, 1.0 - e, f.x) * smoothstep(0.0, e, f.y) * smoothstep(1.0, 1.0 - e, f.y);
        float lum = 0.93 + 0.07 * hash(id) + 0.04 * sin(uTime * 0.3 + hash(id) * 6.0);
        vec3 tile = vec3(1.0, 0.985, 0.95) * lum;
        vec3 seamC = vec3(0.72, 0.7, 0.66);
        vec2 c = abs(f - 0.5) * 2.0;
        float inner = 1.0 - 0.06 * max(c.x, c.y);
        // a glossy floor: let the mirrored monolith show through faintly
        gl_FragColor = vec4(mix(seamC, tile * inner, seam), 0.84 + 0.1 * (1.0 - seam));
        #include <fog_fragment>
      }`,
  });
  floorMat.transparent = true;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), floorMat);
  floor.renderOrder = 1;
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xf3eee4, 2.2));
  const key = new THREE.DirectionalLight(0xffffff, 1.2);
  key.position.set(-3, 6, 4);
  scene.add(key);

  // a white-room environment (bright ceiling, pale walls, grey floor) so the
  // lacquered monolith picks up crisp edge reflections instead of reading as a flat slab
  let env: THREE.Texture | null = null;
  if (renderer) {
    const e = new THREE.Scene();
    e.background = new THREE.Color(0.55, 0.53, 0.5);
    const panel = (w: number, h: number, pos: THREE.Vector3, rotX: number, c: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c, c, c * 0.97), side: THREE.DoubleSide }));
      m.position.copy(pos); m.rotation.x = rotX; e.add(m);
    };
    panel(30, 30, new THREE.Vector3(0, 10, 0), Math.PI / 2, 3.2);
    panel(40, 40, new THREE.Vector3(0, -6, 0), Math.PI / 2, 0.35);
    for (const x of [-8, -3, 2, 7]) panel(2.4, 18, new THREE.Vector3(x, 9.9, 0), Math.PI / 2, 6);
    const pm = new THREE.PMREMGenerator(renderer);
    env = pm.fromScene(e, 0.02).texture;
    pm.dispose();
  }
  const monolith = makeMonolith(3.6, env);
  const monoMat = monolith.material as THREE.MeshPhysicalMaterial;
  monoMat.color.set(0x040405);
  monoMat.envMapIntensity = 0.55;
  monoMat.fog = false;
  scene.add(monolith);
  // its reflection in the floor
  const mirror = new THREE.Mesh(monolith.geometry, new THREE.MeshBasicMaterial({ color: 0x1a1918, fog: true }));
  mirror.scale.y = -1;
  scene.add(mirror);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3, 1.6),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `varying vec2 vUv; void main(){ vec2 c = (vUv - 0.5) * vec2(2.0, 2.0); float a = smoothstep(1.0, 0.1, length(c)); gl_FragColor = vec4(0.15,0.14,0.13, a * 0.35); }`,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);

  const orbMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vW; varying vec3 vP; void main(){ vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; vP = position; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */ `uniform float uTime; varying vec3 vN; varying vec3 vW; varying vec3 vP;
      ${noiseGLSL}
      void main(){ vec3 V = normalize(cameraPosition - vW); float f = 1.0 - abs(dot(normalize(vN), V));
        float n = fbm(vP * 2.2 + vec3(0.0, uTime * 0.12, 0.0));
        vec3 core = vec3(0.86, 0.92, 1.0);
        vec3 rim = vec3(0.45, 0.62, 0.95);
        vec3 col = mix(vec3(1.0), mix(core, rim, pow(f, 0.9)), smoothstep(0.0, 0.7, f)) + n * 0.06;
        float a = smoothstep(1.0, 0.2, f) * 0.9;
        gl_FragColor = vec4(col, a); }`,
  });
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 48, 32), orbMat);
  scene.add(orb);
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 2.4),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `varying vec2 vUv; void main(){ float d = length(vUv - 0.5) * 2.0; float a = smoothstep(1.0, 0.35, d) * 0.35; gl_FragColor = vec4(0.62, 0.74, 1.0, a); }`,
    }),
  );
  scene.add(halo);

  let ambient = 0;
  let px = 0, py = 0;

  function update(t: Timeline, ctx: FrameCtx) {
    if (!ctx.reduced) ambient += ctx.dt;
    const tall = ctx.aspect < 0.9;
    monolith.position.set(tall ? 1.1 : 2.7, 1.8, tall ? -6.5 : -4.2);
    monolith.rotation.y = -0.35;
    mirror.position.set(monolith.position.x, -monolith.position.y, monolith.position.z);
    mirror.rotation.y = monolith.rotation.y;
    shadow.position.set(monolith.position.x + 0.4, 0.01, monolith.position.z + 0.5);
    orb.position.set(monolith.position.x - 1.5, 2.3 + Math.sin(ambient * 0.7) * 0.12, monolith.position.z + 2.4);
    halo.position.copy(orb.position);
    halo.quaternion.copy(camera.quaternion);
    orbMat.uniforms.uTime.value = ambient;
    floorMat.uniforms.uTime.value = ambient;

    px = damp(px, ctx.pointer.x, 3, ctx.dt);
    py = damp(py, ctx.pointer.y, 3, ctx.dt);
    const k = smoothstep(t.contact);
    camera.position.set(lerp(0.6, 0, k) + px * 0.5, lerp(2.2, 1.6, k) + py * 0.2, lerp(9.5, 7.6, k) + (tall ? 3 : 0));
    camera.lookAt(tall ? 0.6 : 0.4, 1.4, -3.5);
  }

  function resize(w: number, h: number) {
    camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 52 : 40;
    camera.updateProjectionMatrix();
  }

  return { name: "room", scene, camera, clear, post: { vignette: 0.15, grain: 0.025, aberration: 0.1 }, update, resize };
}
