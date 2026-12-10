import * as THREE from "three";
import type { Timeline } from "../engine/timeline";
import { range, smoothstep } from "../engine/math";
import { fullscreenQuad, noiseGLSL } from "./gl";
import type { FrameCtx, SceneSet } from "./types";

/*
 * ACT IV: Beyond the infinite. The slit-scan corridor as a single fragment
 * shader: two planes of streaming light rushing toward a bright horizon,
 * turning vertical halfway, then burning out to white.
 *   act4 .13-.19  crossfade in from the monolith
 *   act4 .19-.55  horizontal corridor, speed rising with scroll
 *   act4 .55-.72  the corridor turns vertical
 *   act4 .84-.98  whiteout (the director fades to white)
 */
export function createStargate(): SceneSet {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    uRes: { value: new THREE.Vector2(1, 1) },
    uTravel: { value: 0 },
    uPhase: { value: 0 },
    uGain: { value: 1 },
    uHue: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader: /* glsl */ `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec2 uRes; uniform float uTravel; uniform float uPhase; uniform float uGain; uniform float uHue;
      ${noiseGLSL}
      vec3 pal(float t){ return 0.5 + 0.5 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67))); }
      vec3 corridor(vec2 p, float travel, float seed){
        float y = abs(p.y) + 1e-4;
        float z = 0.3 / y;
        float side = sign(p.y);
        float u = p.x * z * 0.8 + side * 7.3 + seed;
        float v = z * 0.22 - travel;
        float n = snoise(vec3(u * 1.6, v * 0.3, side + seed));
        float n2 = snoise(vec3(u * 6.0, v * 0.1, side + seed + 4.0));
        float streak = smoothstep(0.05, 0.95, 0.5 + 0.5 * n) * (0.55 + 0.45 * n2);
        vec3 col = pal(u * 0.16 + v * 0.035 + side * 0.31 + uHue) * streak;
        col = pow(col, vec3(1.4)) * 1.6;
        float fog = exp(-z * 0.05);
        float horizon = exp(-y * 34.0);
        return col * (0.25 + 1.4 * fog) * smoothstep(0.0, 0.015, y) + vec3(1.0, 0.94, 0.86) * horizon * 0.9;
      }
      void main(){
        vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
        vec3 col = corridor(p, uTravel, 0.0);
        if (uPhase > 0.001) col = mix(col, corridor(vec2(p.y, p.x), uTravel * 1.15, 3.0), uPhase);
        gl_FragColor = vec4(col * uGain, 1.0);
      }`,
  });
  scene.add(fullscreenQuad(mat));
  let travel = 0;

  function update(t: Timeline, ctx: FrameCtx) {
    const p = t.active === "contato" ? 1 : t.act4;
    const speed = 0.25 + 1.6 * smoothstep(range(p, 0.15, 0.8));
    if (!ctx.reduced) travel += ctx.dt * speed;
    uniforms.uTravel.value = travel + p * 14;
    uniforms.uPhase.value = smoothstep(range(p, 0.55, 0.72));
    uniforms.uHue.value = p * 0.6;
    uniforms.uGain.value = 0.45 + 0.55 * smoothstep(range(p, 0.15, 0.85));
  }

  function resize(w: number, h: number) {
    uniforms.uRes.value.set(w, h);
  }

  return { name: "stargate", scene, camera, clear: new THREE.Color(0x000000), post: { vignette: 0.6, grain: 0.04, aberration: 1.6 }, update, resize, setRes: (w: number, h: number) => uniforms.uRes.value.set(w, h) } as SceneSet & { setRes(w: number, h: number): void };
}
