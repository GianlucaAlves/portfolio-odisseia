import { beatOpacity, clamp } from "./math";
import type { Timeline } from "./timeline";

interface Beat {
  el: HTMLElement;
  a: number;
  b: number;
  hold: boolean;
  last: number;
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
      return { el, a, b, hold: el.hasAttribute("data-hold"), last: -1 };
    });
    stages.push({ key, beats });
  }

  return function update(t: Timeline) {
    for (const s of stages) {
      const p = t[s.key];
      for (const beat of s.beats) {
        const o = beatOpacity(p, beat.a, beat.b, beat.hold);
        if (Math.abs(o - beat.last) < 0.002) continue;
        beat.last = o;
        beat.el.style.opacity = o.toFixed(3);
        beat.el.style.visibility = o > 0.001 ? "visible" : "hidden";
        const rise = reduced ? 0 : (1 - o) * (p < (beat.a + beat.b) / 2 ? 18 : -18);
        beat.el.style.transform = `translate3d(0, ${rise.toFixed(1)}px, 0)`;
        beat.el.classList.toggle("is-on", o > 0.5);
      }
    }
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
  let label: (i: number, n: number) => string = (i, n) => `${i} / ${n}`;

  function layout() {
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
    onLayout();
  }

  const visiblePods = () => [...track.querySelectorAll<HTMLElement>(".pod:not([hidden])")];

  function update(t: Timeline) {
    if (!wide.matches) return;
    const x = -t.reel * distance;
    track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    const pods = visiblePods();
    if (!pods.length) return;
    const i = clamp(Math.round(t.reel * (pods.length - 1)), 0, pods.length - 1);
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
    const p = pods.length > 1 ? i / (pods.length - 1) : 0;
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
    setLabel(fn: (i: number, n: number) => string) {
      label = fn;
      lastIndex = -1;
    },
    reset() {
      lastIndex = -1;
    },
  };
}
