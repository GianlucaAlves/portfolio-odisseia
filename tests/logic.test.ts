import { describe, expect, it } from "vitest";
import { beatOpacity, clamp, passProgress, pinProgress, range } from "../src/engine/math";
import { filterProjects } from "../src/content/filter";
import { projects, splitHighlight } from "../src/content/data";
import { plan } from "../src/scene/director";
import type { Timeline } from "../src/engine/timeline";

describe("math", () => {
  it("clamps and ranges", () => {
    expect(clamp(2)).toBe(1);
    expect(clamp(-1)).toBe(0);
    expect(range(0.5, 0, 1)).toBe(0.5);
    expect(range(5, 0, 1)).toBe(1);
  });
  it("beat opacity fades in, holds and fades out", () => {
    expect(beatOpacity(0, 0.2, 0.6)).toBe(0);
    expect(beatOpacity(0.4, 0.2, 0.6)).toBe(1);
    expect(beatOpacity(0.7, 0.2, 0.6)).toBe(0);
    expect(beatOpacity(0.9, 0.2, 0.6, true)).toBe(1);
  });
  it("pin progress runs 0..1 over the pinned distance", () => {
    expect(pinProgress(0, 3000, 1000)).toBe(0);
    expect(pinProgress(-1000, 3000, 1000)).toBe(0.5);
    expect(pinProgress(-5000, 3000, 1000)).toBe(1);
    expect(passProgress(1000, 1000, 1000)).toBe(0);
    expect(passProgress(-1000, 1000, 1000)).toBe(1);
  });
});

describe("content", () => {
  it("splits a highlight at the first spaced em dash", () => {
    expect(splitHighlight("Título \u2014 corpo do texto")).toEqual({ title: "Título", body: "Corpo do texto" });
    expect(splitHighlight("Sem separador")).toEqual({ title: "Sem separador", body: "" });
  });
  it("has nine unique projects", () => {
    expect(projects).toHaveLength(9);
    expect(new Set(projects.map((p) => p.id)).size).toBe(9);
  });
  it("filters by kind and technology", () => {
    expect(filterProjects(projects, "all", "any")).toHaveLength(9);
    const academic = filterProjects(projects, "academic", "any");
    expect(academic.length).toBe(projects.filter((p) => p.kind === "academic").length);
    const react = filterProjects(projects, "all", "React");
    expect(react.length).toBeGreaterThan(0);
    for (const id of react) expect(projects.find((p) => p.id === id)!.stack).toContain("React");
    expect(filterProjects(projects, "all", "Cobol")).toEqual([]);
  });
});

const tl = (o: Partial<Timeline>): Timeline => ({
  vw: 1440, vh: 900, doc: 0, hero: 0, act1: 0, act2: 0, orbit: 0, missionIntro: 0, reel: 0, act4: 0, contact: 0, reelTop: 0,
  active: "inicio", boundary: null, ...o,
});

describe("director plan", () => {
  it("maps each act to its set", () => {
    expect(plan(tl({ active: "inicio" })).a).toBe("dawn");
    expect(plan(tl({ active: "salto", act2: 0.1 })).a).toBe("dawn");
    expect(plan(tl({ active: "salto", act2: 0.5 })).a).toBe("orbit");
    expect(plan(tl({ active: "missao" })).a).toBe("discovery");
    expect(plan(tl({ active: "infinito", act4: 0.5 })).a).toBe("stargate");
    expect(plan(tl({ active: "contato" })).a).toBe("room");
  });
  it("crossfades dawn into orbit during the throw", () => {
    const p = plan(tl({ active: "salto", act2: 0.24 }));
    expect(p.b).toBe("orbit");
    expect(p.mix).toBeGreaterThan(0);
    expect(p.mix).toBeLessThan(1);
  });
  it("fades to white at the end of the stargate", () => {
    const p = plan(tl({ active: "infinito", act4: 0.99 }));
    expect(p.fade).toBe(1);
    expect(p.fadeColor).toBe("white");
  });
  it("fades at a set boundary", () => {
    const p = plan(tl({ active: "orbita", boundary: { dist: 0, color: "black" } }));
    expect(p.fade).toBe(1);
  });
});