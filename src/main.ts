import "./styles/main.css";
import { copy } from "./content/copy";
import type { Locale } from "./content/types";
import { onFrame, reducedMotion, scrollToTarget, startLoop, stopScroll } from "./engine/loop";
import { damp } from "./engine/math";
import { createBeats, createReel } from "./engine/stages";
import { createTimeline, type Timeline } from "./engine/timeline";
import { createHal } from "./ui/hal";
import { createSound } from "./ui/sound";
import { clockAt, type ClockFace, type LogEntry } from "./engine/clock";
import { hudText, monolithCode, TRACK } from "./content/journey";
import { clamp, range, smoothstep } from "./engine/math";

const root = document.documentElement;
const locale: Locale = root.lang.startsWith("en") ? "en" : "pt";
const c = copy[locale];
const reduced = reducedMotion();

/** Resolve a CSS colour token to sRGB 0..1 through a 1px canvas, so WebGL fades match the DOM exactly. */
function cssRGB(token: string): [number, number, number] {
  const probe = document.createElement("canvas");
  probe.width = probe.height = 1;
  const ctx = probe.getContext("2d")!;
  ctx.fillStyle = getComputedStyle(root).getPropertyValue(token).trim() || "#000";
  ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data;
  return [d[0] / 255, d[1] / 255, d[2] / 255];
}

// ---------- pointer ----------
const pointer = { x: 0, y: 0 };
const target = { x: 0, y: 0 };
let pointerPx: { x: number; y: number } | null = null;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
addEventListener("pointermove", (e) => {
  if (e.pointerType === "touch") return;
  target.x = (e.clientX / innerWidth) * 2 - 1;
  target.y = -((e.clientY / innerHeight) * 2 - 1);
  pointerPx = { x: e.clientX, y: e.clientY };
}, { passive: true });
document.addEventListener("pointerleave", () => {
  pointerPx = null;
  target.x = target.y = 0;
});

// ---------- cursor reticle ----------
let cursor: HTMLElement | null = null;
const cur = { x: innerWidth / 2, y: innerHeight / 2 };
if (finePointer && !reduced) {
  cursor = document.createElement("div");
  cursor.className = "cursor";
  cursor.setAttribute("aria-hidden", "true");
  document.body.append(cursor);
  document.addEventListener("pointerover", (e) => {
    const el = (e.target as HTMLElement).closest("a, button, summary, label, [role='button']");
    cursor!.classList.toggle("is-link", !!el);
  });
}

// ---------- in-page links glide ----------
document.addEventListener("click", (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a) return;
  const hash = a.getAttribute("href")!;
  if (hash.length < 2 || !document.querySelector(hash)) return;
  e.preventDefault();
  scrollToTarget(hash);
  history.replaceState(null, "", hash);
  const el = document.querySelector<HTMLElement>(hash);
  el?.setAttribute("tabindex", "-1");
  el?.focus({ preventScroll: true });
});

// ---------- project dialogs ----------
const dialogs = [...document.querySelectorAll<HTMLDialogElement>("dialog.dlg")];
document.querySelectorAll<HTMLButtonElement>("[data-open]").forEach((b) => {
  b.removeAttribute("command");
  b.removeAttribute("commandfor");
  b.addEventListener("click", () => {
    const d = document.getElementById(b.dataset.open!) as HTMLDialogElement | null;
    if (!d) return;
    d.showModal();
    root.classList.add("dlg-open");
    stopScroll(true);
    d.querySelector<HTMLButtonElement>("[data-close]")?.focus();
    d.addEventListener("close", () => b.focus({ preventScroll: true }), { once: true });
  });
});
dialogs.forEach((d) => {
  d.querySelector("[data-close]")?.removeAttribute("command");
  d.querySelector("[data-close]")?.removeAttribute("commandfor");
  d.querySelector("[data-close]")?.addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => {
    if (e.target === d) d.close();
  });
  d.addEventListener("close", () => {
    root.classList.remove("dlg-open");
    stopScroll(false);
  });
});

// ---------- engine ----------
startLoop();
const measure = createTimeline();
const beats = createBeats(reduced);
let measured: Timeline = measure();
const reel = createReel(() => {
  measured = measure();
});
reel.setLabel(c.act3.progress);
reel.layout();

// Keep focus inside the reel visible: scroll the page to the focused compartment.
const reelPin = document.querySelector<HTMLElement>(".reel__pin")!;
document.querySelector("[data-reel-track]")!.addEventListener("focusin", (e) => {
  if (!reel.isWide()) return;
  const pod = (e.target as HTMLElement).closest<HTMLElement>(".pod");
  if (!pod) return;
  reelPin.scrollLeft = 0;
  scrollToTarget(reel.scrollYFor(pod), true);
});
reelPin.addEventListener("scroll", () => (reelPin.scrollLeft = 0));

const hal = createHal(locale, reduced, () => {
  reel.reset();
  reel.layout();
  readLog();
});

// ---------- sound ----------
const sound = createSound();
const soundBtn = document.querySelector<HTMLButtonElement>("[data-sound]");
if (soundBtn && sound.supported) {
  soundBtn.hidden = false;
  const label = soundBtn.querySelector<HTMLElement>(".nav__sound-label")!;
  soundBtn.addEventListener("click", () => {
    const next = !sound.on;
    sound.setOn(next);
    soundBtn.setAttribute("aria-pressed", String(next));
    soundBtn.title = next ? hudText[locale].sound.on : hudText[locale].sound.off;
    label.textContent = hudText[locale].sound.short;
  });
}
function score(t: Timeline) {
  if (!sound.on) return;
  const a = t.active;
  const dawnish = a === "inicio" || a === "aurora" || (a === "salto" && t.act2 < 0.2);
  sound.mix({
    wind: dawnish ? (a === "salto" ? 1 - range(t.act2, 0, 0.2) : 1) : 0,
    choir: a === "inicio" ? 0.15 : a === "aurora" ? 0.15 + 0.55 * smoothstep(range(t.act1, 0.72, 0.9)) : a === "salto" ? 0.7 * (1 - range(t.act2, 0.08, 0.3)) : 0,
    hum: (a === "salto" && t.act2 > 0.2) || a === "orbita" || a === "missao" ? 0.7 : a === "infinito" ? 0.7 * (1 - range(t.act4, 0.1, 0.25)) : 0,
    gate: a === "infinito" ? range(t.act4, 0.12, 0.3) * (1 - range(t.act4, 0.84, 0.98)) : 0,
    room: a === "contato" ? 1 : 0,
    sweep: a === "infinito" ? range(t.act4, 0.15, 0.85) : 0,
  });
}

// ---------- the Ericsson metrics count up as they rise into view ----------
const counters = [...document.querySelectorAll<HTMLElement>("[data-count]")].map((el) => {
  const raw = el.dataset.count!;
  const m = raw.match(/^(\D*)(\d+)$/);
  return { el, raw, prefix: m?.[1] ?? "", n: m ? Number(m[2]) : NaN, digits: m?.[2].length ?? 0, last: "" };
});
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
function countUp(t: Timeline) {
  if (t.active !== "orbita" && !(t.active === "salto" && t.act2 > 0.9)) return;
  const tops = counters.map((k) => k.el.getBoundingClientRect().top); // all reads before any write
  counters.forEach((k, i) => {
    const p = reduced ? 1 : smoothstep(range(innerHeight - tops[i], innerHeight * 0.06, innerHeight * 0.42));
    let s: string;
    if (!Number.isNaN(k.n)) s = k.prefix + String(Math.round(k.n * p)).padStart(k.digits, "0");
    else {
      const done = Math.floor(p * k.raw.length + 1e-6);
      const seed = Math.floor(p * 24);
      s = [...k.raw].map((ch, i) => (i < done ? ch : GLYPHS[(i * 7 + seed * 13) % GLYPHS.length])).join("");
    }
    if (s !== k.last) {
      k.last = s;
      k.el.textContent = s;
    }
  });
}

// ---------- nav + HUD ----------
const navLinks = [...document.querySelectorAll<HTMLAnchorElement>("[data-nav]")];
const progress = document.querySelector<HTMLElement>("[data-progress]")!;
const hudEra = document.querySelector<HTMLElement>("[data-hud-era]")!;
const hudPlace = document.querySelector<HTMLElement>("[data-hud-place]")!;
const hudDot = document.querySelector<HTMLElement>("[data-hud-dot]")!;
const hudFill = document.querySelector<HTMLElement>("[data-hud-fill]")!;
const hud = document.querySelector<HTMLElement>(".hud")!;
let log: LogEntry[] = [];
const readLog = () =>
  (log = reel.visiblePods().map((p) => ({ m: Number(p.dataset.month), ym: p.dataset.ym!, title: p.dataset.title! })));
readLog();
let lastFace = "";
function drawClock(f: ClockFace) {
  const key = f.label + "|" + f.place;
  if (key !== lastFace) {
    lastFace = key;
    hudEra.textContent = f.label;
    hudPlace.textContent = f.place;
    hud.classList.remove("is-tick");
    void hud.offsetWidth;
    hud.classList.add("is-tick");
  }
  hud.classList.toggle("is-deep", f.m == null);
  const x = f.m == null ? 0 : clamp((f.m - TRACK.from) / (TRACK.to - TRACK.from), 0, 1.06);
  hudDot.style.setProperty("--x", x.toFixed(4));
  hudFill.style.transform = `scaleX(${Math.min(1, x).toFixed(4)})`;
}
const actOf: Record<string, string> = { aurora: "aurora", salto: "salto", orbita: "salto", missao: "missao", infinito: "infinito" };
let lastActive = "";
function chrome(t: Timeline) {
  progress.style.transform = `scaleX(${t.doc.toFixed(4)})`;
  // while the reel slides up into its pinned spot, its cards pass under the corner widgets: hide them for that moment
  root.classList.toggle("reel-entering", t.active === "missao" && t.reelTop > 1 && t.reelTop < innerHeight * 0.98);
  root.classList.toggle("hud-off", t.active === "inicio" || (t.active === "salto" && t.act2 > 0.97) || t.active === "orbita" || t.active === "contato" || t.contact > 0.02 || (t.active === "missao" && t.missionIntro < 0.12));
  drawClock(clockAt(t, log, reel.position, locale));
  if (t.active === lastActive) return;
  lastActive = t.active;
  const act = actOf[t.active] ?? "";
  navLinks.forEach((a) => (a.dataset.nav === act ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  root.classList.toggle("is-light", t.active === "contato");
  root.classList.toggle("in-mission", t.active === "missao");
  root.dataset.act = t.active;
  if (t.active !== "missao" && hal.isOpen()) hal.close();
}

// ---------- WebGL ----------
type Director = Awaited<ReturnType<typeof import("./scene/director")["createDirector"]>>;
let director: Director | null = null;
const tags = [...document.querySelectorAll<HTMLElement>("[data-tag]")];
const canvas = document.createElement("canvas");
canvas.className = "webgl";
canvas.setAttribute("aria-hidden", "true");

function noWebgl() {
  root.classList.add("no-webgl");
  const note = document.querySelector<HTMLElement>("[data-nowebgl]");
  if (note) {
    note.hidden = false;
    setTimeout(() => (note.hidden = true), 9000);
  }
}

async function bootWebgl() {
  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl2");
  if (!gl) return noWebgl();
  try {
    const { createDirector } = await import("./scene/director");
    document.body.prepend(canvas);
    director = createDirector(canvas, cssRGB("--color-room"), cssRGB("--color-paper"), monolithCode[locale]);
    root.classList.add("has-webgl");
    requestAnimationFrame(() => requestAnimationFrame(() => canvas.classList.add("is-ready")));
  } catch (err) {
    console.warn("WebGL disabled:", err);
    canvas.remove();
    director = null;
    noWebgl();
  }
}
bootWebgl();

function drawTags(layerTop: number) {
  const list = director?.tags();
  for (let i = 0; i < tags.length; i++) {
    const el = tags[i];
    const tg = list?.[i];
    if (!tg || tg.o < 0.01) {
      if (el.style.opacity !== "0") el.style.opacity = "0";
      continue;
    }
    // fade tags out as they near the nav bar or the viewport edges instead of clipping under them
    // (the tag layer scrolls with its section, so add where that layer sits on screen)
    const y = tg.y + layerTop;
    const tw = (tagWidth[i] ||= el.offsetWidth);
    const edge = Math.min(1, Math.max(0, (y - 96) / 60), Math.max(0, (innerHeight - y - 40) / 60), Math.max(0, (innerWidth - tg.x - tw - 8) / 40));
    el.style.opacity = (tg.o * edge).toFixed(3);
    el.style.transform = `translate3d(${tg.x.toFixed(1)}px, ${tg.y.toFixed(1)}px, 0) translateY(-50%)`;
    el.classList.toggle("is-active", tg.active);
  }
}
const tagWidth: number[] = [];
const tagLayer = tags[0]?.parentElement ?? null;
addEventListener("resize", () => (tagWidth.length = 0));

let lastLb = "";
onFrame((time, dt) => {
  // reads first: everything that measures layout runs before this frame writes any style,
  // so the browser lays the page out once per frame instead of once per read
  measured = measure();
  countUp(measured);
  const layerTop = director && tagLayer && (measured.active === "salto" || measured.active === "orbita") ? tagLayer.getBoundingClientRect().top : 0;
  pointer.x = damp(pointer.x, target.x, 4, dt);
  pointer.y = damp(pointer.y, target.y, 4, dt);
  // --lb sits on <html>: rewriting it restyles the whole page, so only when it changes
  const lb = beats(measured).toFixed(3);
  if (lb !== lastLb) root.style.setProperty("--lb", (lastLb = lb));
  reel.update(measured);
  chrome(measured);
  score(measured);
  if (cursor) {
    if (pointerPx) {
      cur.x = damp(cur.x, pointerPx.x, 18, dt);
      cur.y = damp(cur.y, pointerPx.y, 18, dt);
      cursor.style.transform = `translate3d(${cur.x.toFixed(1)}px, ${cur.y.toFixed(1)}px, 0)`;
    }
    cursor.classList.toggle("is-on", !!pointerPx);
  }
  if (measured.active === "missao") hal.look(pointerPx?.x ?? null, pointerPx?.y ?? null);
  if (director) {
    director.frame(measured, { time, dt, pointer, pointerPx, reduced, aspect: innerWidth / innerHeight });
    drawTags(layerTop);
  }
});

// Expose a tiny read-only hook for the e2e suite.
(window as unknown as { __odyssey: object }).__odyssey = {
  get active() {
    return measured.active;
  },
  get plan() {
    return director?.plan ?? null;
  },
  get webgl() {
    return !!director;
  },
};
