import { beatOpacity, clamp } from "./math";
import type { Timeline } from "./timeline";

interface Beat {
  el: HTMLElement;
  a: number;
  b: number;
  hold: boolean;
  last: number;
  title: boolean;
}

/** Fades every [data-window] beat of the pinned stages from its section's progress. */
export function createBeats(reduced: boolean) {
  const stages: { key: "act1" | "act2" | "act4"; beats: Beat[] }[] = [];
  const map: Record<string, "act1" | "act2" | "act4"> = { aurora: "act1", salto: "act2", infinito: "act4" };
  for (const [id, key] of Object.entries(map)) {
    const section = document.getElementById(id);
    if (!section) continue;
    const beats = [...section.querySelectorAll<HTMLElement>("[data-window]")].map((el) => {
      const [a, b] = el.dataset.window!.split(",").map(Number);
      return { el, a, b, hold: el.hasAttribute("data-hold"), last: -1, title: el.classList.contains("intertitle") };
    });
    stages.push({ key, beats });
  }

  /** Returns how much an intertitle is on screen (0..1), which drives the letterbox. */
  return function update(t: Timeline): number {
    let titles = 0;
    for (const s of stages) {
      const p = t[s.key];
      for (const beat of s.beats) {
        const o = beatOpacity(p, beat.a, beat.b, beat.hold);
        if (beat.title) {
          titles = Math.max(titles, o);
          // Kubrick-style intertitle: the tracking opens slowly while it is held.
          if (o > 0.001 && !reduced) beat.el.style.setProperty("--k", clamp((p - beat.a) / (beat.b - beat.a)).toFixed(3));
        }
        if (Math.abs(o - beat.last) < 0.002) continue;
        beat.last = o;
        beat.el.style.opacity = o.toFixed(3);
        beat.el.style.visibility = o > 0.001 ? "visible" : "hidden";
        const rise = reduced ? 0 : (1 - o) * (p < (beat.a + beat.b) / 2 ? 18 : -18);
        beat.el.style.transform = `translate3d(0, ${rise.toFixed(1)}px, 0)`;
        beat.el.classList.toggle("is-on", o > 0.5);
      }
    }
    return titles;
  };
}

/**
 * Act III: a sideways reel of project compartments, pinned and driven by
 * vertical scroll on wide screens. Narrow screens and no-JS get a grid.
 */
export function createReel(onLayout: () => void) {
  const reel = document.querySelector<HTMLElement>("[data-reel]")!;
  const track = reel.querySelector<HTMLElement>("[data-reel-track]")!;
  const count = reel.querySelector<HTMLElement>("[data-reel-count]")!;
  const wide = matchMedia("(min-width: 56rem)");
  let distance = 0;
  let lastIndex = -1;
  let centers: number[] = [];
  let fNow = 0;
  const READ = 0.42;
  let label: (i: number, n: number) => string = (i, n) => `${i} / ${n}`;

  function syncEras() {
    // An era marker stays only while at least one of its compartments is visible.
    for (const era of track.querySelectorAll<HTMLElement>("[data-era]")) {
      let any = false;
      for (let el = era.nextElementSibling; el && !el.hasAttribute("data-era"); el = el.nextElementSibling) {
        if (el.classList.contains("pod") && !(el as HTMLElement).hidden) any = true;
      }
      era.hidden = !any;
    }
  }

  function layout() {
    podCache = null; // the HAL filter changes which pods are hidden, then calls layout()
    syncEras();
    const on = wide.matches;
    document.documentElement.classList.toggle("reel-on", on);
    if (!on) {
      reel.style.height = "";
      track.style.transform = "";
      distance = 0;
      onLayout();
      return;
    }
    distance = Math.max(0, track.scrollWidth - innerWidth);
    reel.style.height = `${Math.round(distance + innerHeight)}px`;
    const tr = track.getBoundingClientRect();
    centers = visiblePods().map((p) => {
      const r = p.getBoundingClientRect();
      return r.left - tr.left + r.width / 2;
    });
    onLayout();
  }

  const visiblePods = () => (podCache ??= [...track.querySelectorAll<HTMLElement>(".pod:not([hidden])")]);
  let podCache: HTMLElement[] | null = null;

  /** Fractional index of the compartment at the reading line. */
  function indexAt(read: number): number {
    if (centers.length < 2) return 0;
    if (read <= centers[0]) return 0;
    for (let k = 1; k < centers.length; k++) {
      if (read <= centers[k]) return k - 1 + (read - centers[k - 1]) / (centers[k] - centers[k - 1] || 1);
    }
    return centers.length - 1;
  }

  function update(t: Timeline) {
    const pods = visiblePods();
    if (!wide.matches) {
      fNow = clamp(t.reel) * Math.max(0, pods.length - 1);
      return;
    }
    const x = -t.reel * distance;
    track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    if (!pods.length) return;
    fNow = indexAt(t.reel * distance + innerWidth * READ);
    const i = clamp(Math.round(fNow), 0, pods.length - 1);
    if (i !== lastIndex) {
      lastIndex = i;
      pods.forEach((p, k) => p.classList.toggle("is-current", k === i));
      count.textContent = label(i + 1, pods.length);
    }
  }

  /** Scroll position that brings a pod to the reel's reading position. */
  function scrollYFor(pod: HTMLElement): number {
    const pods = visiblePods();
    const i = Math.max(0, pods.indexOf(pod));
    const p = distance > 0 && centers[i] != null ? clamp((centers[i] - innerWidth * READ) / distance) : 0;
    const top = reel.getBoundingClientRect().top + scrollY;
    return top + p * distance;
  }

  wide.addEventListener("change", layout);
  addEventListener("resize", layout);
  return {
    layout,
    update,
    scrollYFor,
    isWide: () => wide.matches,
    /** Fractional index of the current compartment among the visible ones. */
    get position() {
      return fNow;
    },
    visiblePods,
    setLabel(fn: (i: number, n: number) => string) {
      label = fn;
      lastIndex = -1;
    },
    reset() {
      lastIndex = -1;
    },
  };
}
