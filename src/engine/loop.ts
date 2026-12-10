import Lenis from "lenis";

type FrameFn = (time: number, dt: number) => void;

const subscribers = new Set<FrameFn>();
let lenis: Lenis | null = null;
let raf = 0;
let last = 0;

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** One requestAnimationFrame loop for the whole page. Lenis advances first, then every subscriber. */
export function startLoop(): () => void {
  if (!reducedMotion()) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9, anchors: { offset: 0 } });
  }
  const loop = (time: number) => {
    const dt = Math.min(0.1, last ? (time - last) / 1000 : 1 / 60);
    last = time;
    lenis?.raf(time);
    subscribers.forEach((fn) => fn(time / 1000, dt));
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
  };
}

export function onFrame(fn: FrameFn): () => void {
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}

/** In-page links glide through Lenis; without it they jump. */
export function scrollToTarget(target: string | number | HTMLElement, immediate = false) {
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (el == null) return;
  if (lenis) {
    lenis.scrollTo(el, { duration: immediate ? 0 : 1.8, immediate, easing: (t) => 1 - (1 - t) ** 4 });
  } else if (typeof el === "number") {
    window.scrollTo({ top: el });
  } else {
    el.scrollIntoView();
  }
}

export function stopScroll(stop: boolean) {
  if (!lenis) return;
  if (stop) lenis.stop();
  else lenis.start();
}
