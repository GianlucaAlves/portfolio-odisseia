import { act1Months, act2Months, formatMonth, hudText, milestoneAt, monthOf, NOW, through } from "../content/journey";
import type { Locale } from "../content/types";
import { clamp, lerp, range, smoothstep } from "./math";
import type { Timeline } from "./timeline";

export interface LogEntry {
  /** Month index of the project. */
  m: number;
  ym: string;
  title: string;
}

export interface ClockFace {
  /** Month index on the track, or null when the clock is off the track (deep past). */
  m: number | null;
  label: string;
  place: string;
}

/**
 * The mission clock: maps where the reader is in the story to a month of the
 * real chronology. Pure, so every act's mapping is unit tested.
 */
export function clockAt(t: Timeline, log: LogEntry[], reelF: number, l: Locale): ClockFace {
  const h = hudText[l];
  const fromMilestone = (m: number): ClockFace => {
    const s = milestoneAt(m);
    return s ? { m, label: s.label[l], place: s.place[l] } : { m, label: h.before.label, place: h.before.place };
  };
  switch (t.active) {
    case "inicio":
      return { m: null, ...h.deep };
    case "aurora":
      return fromMilestone(through(act1Months, t.act1));
    case "salto":
      return fromMilestone(through(act2Months, t.act2));
    case "orbita":
      return fromMilestone(lerp(monthOf("2026-05"), monthOf("2026-07"), clamp(t.orbit)));
    case "missao": {
      if (!log.length) return fromMilestone(NOW);
      // The intro rewinds the log from the Ericsson months back to the first entry.
      const back = smoothstep(range(t.missionIntro, 0.12, 0.62));
      if (back < 1 && t.reel <= 0) {
        const m = lerp(monthOf("2026-07"), log[0].m, back);
        return back > 0.02 ? { m, ...h.rewind } : fromMilestone(m);
      }
      const f = clamp(reelF, 0, log.length - 1);
      const i = Math.min(log.length - 2, Math.floor(f));
      const m = log.length > 1 ? lerp(log[i].m, log[i + 1].m, smoothstep(clamp(f - i))) : log[0].m;
      const cur = log[Math.round(f)];
      return { m, label: formatMonth(cur.ym, l), place: cur.title };
    }
    case "infinito": {
      const m = lerp(NOW, NOW + 3, smoothstep(range(t.act4, 0.2, 0.9)));
      return m < NOW + 0.5 ? fromMilestone(m) : { m, ...h.future };
    }
    default:
      return { m: NOW, ...h.contact };
  }
}
