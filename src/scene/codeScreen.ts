import * as THREE from "three";
import { clamp, damp, range } from "../engine/math";

/*
 * The monolith as a screen. In Act I the scroll types the code Gianluca
 * learned to write, one file per beat, onto the monolith's face: older files
 * dim and scroll up like a terminal, so the evolution stays visible. Scroll
 * back and it un-types. The canvas is redrawn only when the typed count, the
 * scroll offset or the caret blink actually change.
 */

const W = 512;
const H = 1152;
const FONT = 31;
const LH = Math.round(FONT * 1.42);
const PAD_X = 40;
const PAD_Y = 70;
const ROWS = Math.floor((H - PAD_Y * 2) / LH);

interface Line { text: string; header: boolean; beat: number; start: number }

export function createCodeScreen(files: string[][], beatStarts: number[], width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  // A CPU-backed canvas: uploading a GPU-accelerated 2D canvas into WebGL forces a slow
  // cross-context readback each time the code changes, which stalled the whole Act I.
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  // Flatten the files into one log; a blank line separates files.
  const lines: Line[] = [];
  let total = 0;
  const beatChars: [number, number][] = [];
  files.forEach((file, beat) => {
    const from = total;
    if (file.length && lines.length) lines.push({ text: "", header: false, beat, start: total });
    for (const raw of file) {
      const header = raw.startsWith("#");
      const text = header ? raw.slice(1) : raw;
      lines.push({ text, header, beat, start: total });
      total += Math.max(1, text.length);
    }
    beatChars.push([from, total]);
  });

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    color: new THREE.Color(1.5, 1.6, 1.9),
    opacity: 0,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.renderOrder = 2;

  let fontReady = false;
  document.fonts?.load(`${FONT}px "IBM Plex Mono"`).then(() => {
    fontReady = true;
    last = "";
  });

  let scroll = 0;
  let last = "";

  function draw(typed: number, beat: number, caretOn: boolean) {
    // caret line = last line that has started
    let caretLine = 0;
    for (let i = 0; i < lines.length; i++) if (lines[i].start <= typed && (lines[i].text.length || i === 0)) caretLine = i;
    const target = Math.max(0, caretLine - Math.floor(ROWS * 0.5));
    scroll = Math.abs(target - scroll) < 0.01 ? target : scroll;
    const key = `${typed}|${beat}|${caretOn}|${scroll.toFixed(2)}|${fontReady}`;
    if (key === last) return target;
    last = key;

    g.clearRect(0, 0, W, H);
    g.font = `${FONT}px "IBM Plex Mono", ui-monospace, monospace`;
    g.textBaseline = "alphabetic";
    let cx = PAD_X, cy = PAD_Y + LH;
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      const y = PAD_Y + LH * (i + 1 - scroll);
      const shown = clamp(typed - ln.start, 0, ln.text.length);
      if (ln.start > typed) break;
      if (y < PAD_Y * 0.6 || y > H - PAD_Y * 0.4) {
        if (ln.start <= typed) { cx = PAD_X + g.measureText(ln.text.slice(0, shown)).width; cy = y; }
        continue;
      }
      const old = ln.beat < beat;
      const edgeFade = clamp((y - PAD_Y * 0.6) / LH) * clamp((H - PAD_Y * 0.4 - y) / LH);
      const a = (old ? 0.17 : 1) * edgeFade;
      g.shadowColor = "rgba(150,180,255,0.9)";
      g.shadowBlur = old ? 0 : 7;
      g.fillStyle = ln.header ? `rgba(255,150,120,${a})` : `rgba(215,228,255,${a})`;
      const s = ln.text.slice(0, shown);
      g.fillText(s, PAD_X, y);
      cx = PAD_X + g.measureText(s).width;
      cy = y;
    }
    if (caretOn) {
      g.shadowBlur = 16;
      g.fillStyle = "rgba(225,235,255,0.95)";
      g.fillRect(cx + 3, cy - FONT * 0.78, FONT * 0.55, FONT * 0.95);
    }
    tex.needsUpdate = true;
    return target;
  }

  /**
   * act1: Act I progress. hero: 0..1 through the hero (a blank screen with a caret).
   * fade: overall visibility multiplier (the throw in Act II hides it).
   */
  function update(act1: number, hero: number, fade: number, time: number, dt: number, reduced: boolean) {
    let typed = 0;
    let beat = 0;
    for (let b = 0; b < beatChars.length; b++) {
      const a = beatStarts[b];
      if (act1 < a) break;
      beat = b;
      const [from, to] = beatChars[b];
      typed = from + Math.round((to - from) * range(act1, a + 0.02, a + 0.15));
    }
    const caretOn = reduced ? true : Math.floor(time * 1.8) % 2 === 0;
    const visible = act1 > 0 ? 1 : 0.55 * range(hero, 0, 0.12) + 0.35;
    mat.opacity = clamp(visible * fade);
    mesh.visible = mat.opacity > 0.002;
    // canvas text + shadow blur + texture upload is the costly part; skip it while nobody sees it
    if (!mesh.visible) return;
    // while the scroll types, the face is redrawn and re-uploaded at most 30 times a second;
    // typing reads the same and the upload cost halves on slow machines
    if (time - lastDraw < 1 / 30 && time >= lastDraw) return;
    const elapsed = lastDraw < 0 || time < lastDraw ? dt : Math.min(0.1, time - lastDraw);
    lastDraw = time;
    const target = draw(typed, beat, caretOn);
    scroll = damp(scroll, target, 6, elapsed);
  }
  let lastDraw = -1;

  return { mesh, update };
}
