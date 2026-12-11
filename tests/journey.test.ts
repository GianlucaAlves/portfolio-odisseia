import { describe, expect, it } from "vitest";
import { act1Months, act2Months, milestoneAt, milestones, monthOf, NOW, through } from "../src/content/journey";
import { clockAt, type LogEntry } from "../src/engine/clock";
import type { Timeline } from "../src/engine/timeline";
import { projects } from "../src/content/data";
import { renderPage } from "../src/render";

const base: Timeline = {
  vw: 1440, vh: 900, doc: 0, hero: 0, act1: 0, act2: 0, orbit: 0, missionIntro: 0, reel: 0, act4: 0, contact: 0, reelTop: 0,
  active: "inicio", boundary: null,
};
const at = (patch: Partial<Timeline>): Timeline => ({ ...base, ...patch });
const log: LogEntry[] = projects.map((p) => ({ m: monthOf(p.date), ym: p.date, title: p.text.pt.title }));

describe("journey", () => {
  it("indexes months from January 2025", () => {
    expect(monthOf("2025-01")).toBe(0);
    expect(monthOf("2025-09")).toBe(8);
    expect(monthOf("2026-12")).toBe(NOW);
  });

  it("interpolates scroll anchors and clamps at the ends", () => {
    expect(through(act2Months, 0)).toBe(act2Months[0][1]);
    expect(through(act2Months, 1)).toBe(act2Months[act2Months.length - 1][1]);
    const mid = through(act1Months, (act1Months[2][0] + act1Months[3][0]) / 2);
    expect(mid).toBeGreaterThan(act1Months[2][1]);
    expect(mid).toBeLessThan(act1Months[3][1]);
  });

  it("finds the latest milestone reached", () => {
    expect(milestoneAt(-10)).toBeNull();
    const fatec = milestones.find((s) => s.m === monthOf("2025-08"));
    expect(milestoneAt(monthOf("2025-08") + 0.2)).toBe(fatec);
  });

  it("lists projects in chronological order", () => {
    const ms = projects.map((p) => monthOf(p.date));
    expect([...ms].sort((a, b) => a - b)).toEqual(ms);
    expect(projects[0].date).toBe("2025-09");
  });

  it("renders era markers and dated pods", () => {
    const html = renderPage("pt");
    expect((html.match(/class="era"/g) ?? []).length).toBeGreaterThanOrEqual(4);
    expect(html).toContain('data-ym="2025-09"');
  });
});

describe("mission clock", () => {
  it("is off the track before the story starts", () => {
    expect(clockAt(at({ active: "inicio" }), log, 0, "pt").m).toBeNull();
  });

  it("only moves forward through Act I and Act II", () => {
    let last = -Infinity;
    for (const [active, key] of [["aurora", "act1"], ["salto", "act2"]] as const) {
      for (let p = 0; p <= 1; p += 0.05) {
        const m = clockAt(at({ active, [key]: p }), log, 0, "pt").m!;
        expect(m).toBeGreaterThanOrEqual(last);
        last = m;
      }
    }
    expect(last).toBe(monthOf("2026-05"));
  });

  it("walks the reel through the project dates", () => {
    const t = at({ active: "missao", missionIntro: 1, reel: 0.5 });
    expect(clockAt(t, log, 0, "pt").m).toBe(log[0].m);
    const lastFace = clockAt(t, log, log.length - 1, "pt");
    expect(lastFace.m).toBe(log[log.length - 1].m);
    expect(lastFace.place).toBe(log[log.length - 1].title);
  });

  it("reaches now at the contact", () => {
    expect(clockAt(at({ active: "contato" }), log, 0, "en").m).toBe(NOW);
  });
});
