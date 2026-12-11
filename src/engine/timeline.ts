import { passProgress, pinProgress, range } from "./math";

/** Every section the film cares about, measured once per frame. */
export interface Timeline {
  vw: number;
  vh: number;
  /** 0..1 over the whole document. */
  doc: number;
  hero: number;
  act1: number;
  act2: number;
  orbit: number;
  missionIntro: number;
  reel: number;
  act4: number;
  contact: number;
  /** Top of the project reel in viewport px (it pins at 0). */
  reelTop: number;
  /** id of the section under the viewport's centre line. */
  active: string;
  /** Signed distance (px) from viewport centre to the nearest boundary between two sets, and the boundary's fade colour. */
  boundary: { dist: number; color: "black" | "white" } | null;
}

const ids = ["inicio", "aurora", "salto", "orbita", "missao", "infinito", "contato"] as const;
type Id = (typeof ids)[number];

export function createTimeline() {
  const el = Object.fromEntries(ids.map((id) => [id, document.getElementById(id)!])) as Record<Id, HTMLElement>;
  const reel = document.querySelector<HTMLElement>("[data-reel]")!;
  const intro = document.querySelector<HTMLElement>(".mission__intro")!;

  const t: Timeline = {
    vw: innerWidth, vh: innerHeight, doc: 0, hero: 0, act1: 0, act2: 0, orbit: 0, missionIntro: 0, reel: 0, act4: 0, contact: 0, reelTop: 0,
    active: "inicio", boundary: null,
  };

  return function measure(): Timeline {
    const vh = innerHeight;
    t.vw = innerWidth;
    t.vh = vh;
    const max = document.documentElement.scrollHeight - vh;
    t.doc = max > 0 ? scrollY / max : 0;
    const r = {} as Record<Id, DOMRect>;
    for (const id of ids) r[id] = el[id].getBoundingClientRect();
    const rr = reel.getBoundingClientRect();
    const ri = intro.getBoundingClientRect();

    t.hero = range(-r.inicio.top, 0, r.inicio.height);
    t.act1 = pinProgress(r.aurora.top, r.aurora.height, vh);
    t.act2 = pinProgress(r.salto.top, r.salto.height, vh);
    t.orbit = passProgress(r.orbita.top, r.orbita.height, vh);
    t.missionIntro = passProgress(ri.top, ri.height, vh);
    t.reel = pinProgress(rr.top, rr.height, vh);
    t.reelTop = rr.top;
    t.act4 = pinProgress(r.infinito.top, r.infinito.height, vh);
    t.contact = range(vh - r.contato.top, 0, vh);

    const mid = vh / 2;
    t.active = ids.find((id) => r[id].top <= mid && r[id].bottom > mid) ?? (r.inicio.top > mid ? "inicio" : "contato");

    // Cuts between WebGL sets that are not covered by a choreographed transition.
    const cuts: { y: number; color: "black" | "white" }[] = [
      { y: r.missao.top, color: "black" },
      { y: r.contato.top, color: "white" },
    ];
    let best: Timeline["boundary"] = null;
    for (const c of cuts) {
      const d = c.y - mid;
      if (!best || Math.abs(d) < Math.abs(best.dist)) best = { dist: d, color: c.color };
    }
    t.boundary = best;
    return t;
  };
}
