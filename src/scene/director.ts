import * as THREE from "three";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import type { Timeline } from "../engine/timeline";
import { clamp, range, smoothstep } from "../engine/math";
import { createDawn } from "./dawn";
import { createDiscovery } from "./discovery";
import { fullscreenQuad } from "./gl";
import { createOrbit, type Tag } from "./orbit";
import { createRoom } from "./room";
import { createStargate } from "./stargate";
import type { FrameCtx, SceneSet } from "./types";

type SetName = "dawn" | "orbit" | "discovery" | "stargate" | "room";

export interface Plan {
  a: SetName;
  b: SetName | null;
  mix: number;
  fade: number;
  fadeColor: "black" | "white";
}

/** Which WebGL set(s) the timeline calls for, and how they blend. Pure, so it is unit tested. */
export function plan(t: Timeline): Plan {
  let a: SetName = "dawn";
  let b: SetName | null = null;
  let mix = 0;
  let fade = 0;
  let fadeColor: Plan["fadeColor"] = "black";
  switch (t.active) {
    case "inicio":
    case "aurora":
      a = "dawn";
      break;
    case "salto":
      if (t.act2 < 0.22) a = "dawn";
      else if (t.act2 < 0.26) {
        a = "dawn";
        b = "orbit";
        mix = smoothstep(range(t.act2, 0.22, 0.26));
      } else a = "orbit";
      break;
    case "orbita":
      a = "orbit";
      break;
    case "missao":
      a = "discovery";
      break;
    case "infinito":
      if (t.act4 < 0.13) a = "discovery";
      else if (t.act4 < 0.19) {
        a = "discovery";
        b = "stargate";
        mix = smoothstep(range(t.act4, 0.13, 0.19));
      } else a = "stargate";
      fade = smoothstep(range(t.act4, 0.84, 0.98));
      fadeColor = "white";
      break;
    case "contato":
      a = "room";
      break;
  }
  if (t.boundary) {
    const k = smoothstep(1 - clamp(Math.abs(t.boundary.dist) / (0.32 * t.vh)));
    if (k > fade) {
      fade = k;
      fadeColor = t.boundary.color;
    }
  }
  return { a, b, mix, fade, fadeColor };
}


/** roomRGB / inkRGB: the CSS room and page colours in sRGB 0..1, so fades land exactly on the DOM ground. */
export function createDirector(canvas: HTMLCanvasElement, roomRGB: [number, number, number], inkRGB: [number, number, number], code: string[][]) {
  const fadeWhite = new THREE.Vector3(...roomRGB);
  const fadeBlack = new THREE.Vector3(...inkRGB);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.autoClear = true;
  // Checking shader errors makes every first draw wait for the driver to finish linking
  // (getProgramInfoLog blocks the main thread); production shaders are known good, so skip it.
  renderer.debug.checkShaderErrors = !import.meta.env.PROD;

  const coarse = matchMedia("(pointer: coarse)").matches;
  let dpr = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 1.75);
  // phones: tile GPUs pay per MSAA sample on float targets; 2 samples at their high DPR look the same
  const rtOpts = { type: THREE.HalfFloatType, samples: coarse ? 2 : 4, depthBuffer: true };
  const rtA = new THREE.WebGLRenderTarget(1, 1, rtOpts);
  const rtB = new THREE.WebGLRenderTarget(1, 1, rtOpts);

  const post = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tA: { value: rtA.texture },
      tB: { value: rtB.texture },
      uMix: { value: 0 },
      uFade: { value: 0 },
      uFadeColor: { value: new THREE.Vector3() },
      uToneA: { value: 1 },
      uToneB: { value: 1 },
      uVignette: { value: 0.9 },
      uGrain: { value: 0.05 },
      uAberration: { value: 0.6 },
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
    },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D tA; uniform sampler2D tB; uniform float uMix; uniform float uFade; uniform vec3 uFadeColor;
      uniform float uToneA; uniform float uToneB; uniform float uVignette; uniform float uGrain; uniform float uAberration;
      uniform float uTime; uniform vec2 uRes; varying vec2 vUv;
      vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
      vec3 toSRGB(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
      vec3 grab(sampler2D t, vec2 uv, float tone){
        vec2 o = (uv - 0.5) * 0.004 * uAberration;
        vec3 c = vec3(texture2D(t, uv + o).r, texture2D(t, uv).g, texture2D(t, uv - o).b);
        c = mix(c, aces(c * 1.1), tone);
        return toSRGB(c);
      }
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec3 col = grab(tA, vUv, uToneA);
        if (uMix > 0.001) col = mix(col, grab(tB, vUv, uToneB), uMix);
        vec2 q = vUv - 0.5; q.x *= uRes.x / uRes.y;
        float v = smoothstep(1.15, 0.25, length(q));
        col *= mix(1.0, v, uVignette);
        col += (hash(vUv * uRes + fract(uTime * 7.13) * 100.0) - 0.5) * uGrain;
        col = mix(col, uFadeColor, uFade);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const postScene = new THREE.Scene();
  postScene.add(fullscreenQuad(post));
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const dawn = createDawn(renderer, code);
  const orbit = createOrbit(renderer) as ReturnType<typeof createOrbit> & { setPixel(px: number): void };
  const discovery = createDiscovery(renderer);
  const stargate = createStargate();
  const room = createRoom(new THREE.Color().setRGB(roomRGB[0], roomRGB[1], roomRGB[2], THREE.SRGBColorSpace), renderer);
  const sets: Record<SetName, SceneSet> = { dawn, orbit, discovery, stargate, room };
  const tone: Record<SetName, number> = { dawn: 1, orbit: 1, discovery: 1, stargate: 0, room: 0 };
  // Bloom: light bleeds where the film would have it bleed (sun, monolith screen, engines, the Stargate).
  const glowOf: Record<SetName, number> = { dawn: 0.38, orbit: 0.45, discovery: 0.5, stargate: 0.85, room: 0 };
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.55, 0.82);
  // Software GL (SwiftShader, llvmpipe) cannot afford the extra blur passes; the scenes read fine without them.
  const glInfo = renderer.getContext().getExtension("WEBGL_debug_renderer_info");
  const softGL = /swiftshader|llvmpipe|software/i.test(glInfo ? String(renderer.getContext().getParameter(glInfo.UNMASKED_RENDERER_WEBGL)) : "");
  // and a CPU rasteriser pays for every pixel and MSAA sample, so render smaller and unsampled there
  if (softGL) { dpr = 0.75; rtA.samples = 0; rtB.samples = 0; }

  let w = 1, h = 1;
  // Phones resize the viewport each time the URL bar slides in or out while scrolling. Reallocating
  // every render target on each of those is a visible hitch, so on touch screens the canvas is sized
  // to the tallest viewport (CSS: 100lvh) and only a width change or real growth reallocates.
  const viewH = () => (coarse ? Math.max(innerHeight, canvas.clientHeight || 0) : innerHeight);
  function resize() {
    w = innerWidth;
    h = viewH();
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    const pw = Math.floor(w * dpr), ph = Math.floor(h * dpr);
    rtA.setSize(pw, ph);
    rtB.setSize(pw, ph);
    bloom.setSize(Math.max(2, Math.floor(pw / 1.5)), Math.max(2, Math.floor(ph / 1.5)));
    post.uniforms.uRes.value.set(pw, ph);
    for (const s of Object.values(sets)) s.resize(w, h);
    (stargate as unknown as { setRes(w: number, h: number): void }).setRes(pw, ph);
    orbit.setPixel(dpr);
    for (const s of [dawn, discovery]) {
      s.scene.traverse((o) => {
        const m = (o as THREE.Points).material as THREE.ShaderMaterial | undefined;
        if (m && "uniforms" in m && m.uniforms.uPixel) m.uniforms.uPixel.value = dpr;
      });
    }
  }
  resize();
  let resizeTimer = 0;
  addEventListener("resize", () => {
    if (coarse && innerWidth === w && viewH() <= h) return;
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 120);
  });

  // Adaptive resolution: track a smoothed frame time and, when the machine cannot hold ~45 fps,
  // render fewer pixels, one step at a time. Frames right after boot or a step are ignored, so a
  // one-off hitch does not read as a slow GPU.
  let ema = 1 / 60, settle = 90;
  const floorDpr = 0.6;
  function adapt(dt: number) {
    if (settle > 0) { settle--; return; }
    ema += (Math.min(dt, 0.1) - ema) * 0.05;
    if (ema > 1 / 45 && dpr > floorDpr) {
      dpr = Math.max(floorDpr, dpr * 0.85);
      ema = 1 / 60;
      settle = 45;
      resize();
    }
  }

  // Compile every set's shaders up front in the background (parallel compile where the driver
  // supports it), so scrolling into a new act does not freeze while its programs link.
  // compile() skips hidden objects, so everything is shown for the pass and restored after.
  async function warm() {
    const order: SetName[] = ["dawn", "orbit", "discovery", "stargate", "room"];
    try { await renderer.compileAsync(postScene, postCam); } catch { /* compiles on first use */ }
    for (const name of order) {
      const s = sets[name];
      const hidden: THREE.Object3D[] = [];
      s.scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true; } });
      try { await renderer.compileAsync(s.scene, s.camera); } catch { /* compiles on first use */ }
      // sets fade solid hulls in and out by switching `transparent`, which is a different program;
      // build that variant too so the fade does not stall on its first frame
      const solid: THREE.Material[] = [];
      s.scene.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | undefined;
        if (m && !Array.isArray(m) && !m.transparent && (m as THREE.MeshStandardMaterial).isMeshStandardMaterial) solid.push(m);
      });
      if (solid.length) {
        for (const m of solid) m.transparent = true;
        try { await renderer.compileAsync(s.scene, s.camera); } catch { /* compiles on first use */ }
        for (const m of solid) m.transparent = false;
      }
      for (const o of hidden) o.visible = false;
    }
  }
  const warmed = warm();

  function draw(set: SceneSet, target: THREE.WebGLRenderTarget) {
    renderer.setRenderTarget(target);
    renderer.setClearColor(set.clear, 1);
    renderer.clear();
    renderer.render(set.scene, set.camera);
  }

  function glow(name: SetName, target: THREE.WebGLRenderTarget, dt: number) {
    bloom.strength = glowOf[name];
    if (softGL || bloom.strength < 0.01) return;
    bloom.render(renderer, null as unknown as THREE.WebGLRenderTarget, target, dt, false);
  }

  let current: Plan | null = null;
  function frame(t: Timeline, ctx: FrameCtx) {
    const p = plan(t);
    current = p;
    const A = sets[p.a];
    A.update(t, ctx);
    draw(A, rtA);
    glow(p.a, rtA, ctx.dt);
    const useB = p.b && p.mix > 0.001;
    if (useB) {
      const B = sets[p.b!];
      B.update(t, ctx);
      draw(B, rtB);
      glow(p.b!, rtB, ctx.dt);
    }
    const B = useB ? sets[p.b!] : A;
    const m = useB ? p.mix : 0;
    const u = post.uniforms;
    u.uMix.value = m;
    u.uToneA.value = tone[p.a];
    u.uToneB.value = useB ? tone[p.b!] : 0;
    u.uVignette.value = A.post.vignette + (B.post.vignette - A.post.vignette) * m;
    u.uGrain.value = A.post.grain + (B.post.grain - A.post.grain) * m;
    u.uAberration.value = A.post.aberration + (B.post.aberration - A.post.aberration) * m;
    u.uFade.value = p.fade;
    (u.uFadeColor.value as THREE.Vector3).copy(p.fadeColor === "white" ? fadeWhite : fadeBlack);
    u.uTime.value = ctx.time;
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
    adapt(ctx.dt);
  }

  return {
    frame,
    warmed,
    renderer,
    get plan() {
      return current;
    },
    /** Station module tags for the DOM, valid when the orbit set rendered this frame. */
    tags(): Tag[] | null {
      return current && (current.a === "orbit" || current.b === "orbit") ? orbit.tags : null;
    },
    monolith: () => dawn.monolithScreen(),
  };
}
