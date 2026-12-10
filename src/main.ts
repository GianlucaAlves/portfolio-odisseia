import "./styles/main.css";
import { copy } from "./content/copy";
import type { Locale } from "./content/types";
import { onFrame, reducedMotion, scrollToTarget, startLoop, stopScroll } from "./engine/loop";
import { damp } from "./engine/math";
import { createBeats, createReel } from "./engine/stages";
import { createTimeline, type Timeline } from "./engine/timeline";
import { createHal } from "./ui/hal";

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
});

// ---------- nav + HUD ----------
const navLinks = [...document.querySelectorAll<HTMLAnchorElement>("[data-nav]")];
const progress = document.querySelector<HTMLElement>("[data-progress]")!;
const hudEra = document.querySelector<HTMLElement>("[data-hud-era]")!;
const hudPlace = document.querySelector<HTMLElement>("[data-hud-place]")!;
const actOf: Record<string, string> = { aurora: "aurora", salto: "salto", orbita: "salto", missao: "missao", infinito: "infinito" };
let lastActive = "";
function chrome(t: Timeline) {
  progress.style.transform = `scaleX(${t.doc.toFixed(4)})`;
  root.classList.toggle("hud-off", (t.active === "salto" && t.act2 > 0.97) || t.active === "orbita" || t.active === "missao" || t.active === "contato");
  if (t.active === lastActive) return;
  lastActive = t.active;
  const act = actOf[t.active] ?? "";
  navLinks.forEach((a) => (a.dataset.nav === act ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  const era = c.hud.eras.find((e) => e.id === t.active) ?? c.hud.eras[0];
  hudEra.textContent = era.era;
  hudPlace.textContent = era.place;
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
    director = createDirector(canvas, cssRGB("--color-room"), cssRGB("--color-paper"));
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

function drawTags() {
  const list = director?.tags();
  for (let i = 0; i < tags.length; i++) {
    const el = tags[i];
    const tg = list?.[i];
    if (!tg || tg.o < 0.01) {
      if (el.style.opacity !== "0") el.style.opacity = "0";
      continue;
    }
    el.style.opacity = tg.o.toFixed(3);
    el.style.transform = `translate3d(${tg.x.toFixed(1)}px, ${tg.y.toFixed(1)}px, 0) translateY(-50%)`;
    el.classList.toggle("is-active", tg.active);
  }
}

onFrame((time, dt) => {
  measured = measure();
  pointer.x = damp(pointer.x, target.x, 4, dt);
  pointer.y = damp(pointer.y, target.y, 4, dt);
  beats(measured);
  reel.update(measured);
  chrome(measured);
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
    drawTags();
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
