import type { Locale, Localized } from "./types";

/*
 * The narrative spine of the page: one real chronology that the scroll walks
 * through. Month index 0 = January 2025. Every milestone is a dated fact from
 * the content sources (Fatec start, repository creation dates, Ericsson start).
 * Small and data-only, so the client bundle can import it.
 */

export const monthOf = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return (y - 2025) * 12 + (m - 1);
};

const MONTHS: Localized<string[]> = {
  pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};
export const formatMonth = (ym: string, l: Locale) => {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS[l][m - 1]} ${y}`;
};

export interface Milestone {
  m: number;
  /** Shown as the clock face once the scroll passes it. */
  label: Localized<string>;
  place: Localized<string>;
}

/** Track runs from a little before 2025 to the start of 2027. */
export const TRACK = { from: -3, to: 24 };
export const NOW = monthOf("2026-12");

export const milestones: Milestone[] = [
  { m: 0, label: { pt: "2025", en: "2025" }, place: { pt: "primeiras linhas", en: "first lines" } },
  { m: monthOf("2025-08"), label: { pt: "ago 2025", en: "Aug 2025" }, place: { pt: "Fatec Jacareí", en: "Fatec Jacareí" } },
  { m: monthOf("2025-09"), label: { pt: "set 2025", en: "Sep 2025" }, place: { pt: "AgriRS Lab, INPE", en: "AgriRS Lab, INPE" } },
  { m: monthOf("2026-02"), label: { pt: "fev 2026", en: "Feb 2026" }, place: { pt: "três projetos pessoais", en: "three personal projects" } },
  { m: monthOf("2026-03"), label: { pt: "mar 2026", en: "Mar 2026" }, place: { pt: "dois apps da Mega-Sena", en: "two Mega-Sena apps" } },
  { m: monthOf("2026-05"), label: { pt: "mai 2026", en: "May 2026" }, place: { pt: "Ericsson", en: "Ericsson" } },
  { m: monthOf("2026-09"), label: { pt: "set 2026", en: "Sep 2026" }, place: { pt: "A Jornada do Estágio", en: "The Internship Journey" } },
  { m: monthOf("2026-10"), label: { pt: "out 2026", en: "Oct 2026" }, place: { pt: "GreenER, como PO", en: "GreenER, as PO" } },
  { m: NOW, label: { pt: "dez 2026", en: "Dec 2026" }, place: { pt: "hoje", en: "today" } },
];

export const hudText = {
  pt: {
    deep: { label: "há 4 milhões de anos", place: "África" },
    before: { label: "antes de 2025", place: "nenhuma linha de código" },
    rewind: { label: "rebobinando", place: "ao primeiro registro" },
    future: { label: "2027 →", place: "o próximo salto" },
    contact: { label: "agora", place: "aqui" },
    log: "diário de bordo",
    sound: { on: "Som ligado", off: "Som desligado", short: "Som" },
  },
  en: {
    deep: { label: "4 million years ago", place: "Africa" },
    before: { label: "before 2025", place: "not a line of code" },
    rewind: { label: "rewinding", place: "to the first entry" },
    future: { label: "2027 →", place: "the next leap" },
    contact: { label: "now", place: "here" },
    log: "ship’s log",
    sound: { on: "Sound on", off: "Sound off", short: "Sound" },
  },
} as const;

/**
 * What the monolith "teaches" in Act I, typed by the scroll, one file per beat.
 * Lines starting with "#" are file headers. Each line fits 23 monospace columns.
 */
export const monolithCode: Localized<string[][]> = {
  pt: [
    [],
    ["#index.html", "<h1>Olá, mundo</h1>", "", "#style.css", "h1 { color: white; }", "", "#app.js", "h1.onclick = () =>", "  alert(\"funcionou\");"],
    ["#server.js  (Fatec)", "const app = express();", "app.get(\"/noticias\",", "  async (req, res) => {", "  const r = await db", "    .query(sql);", "  res.json(r.rows);", "});"],
    ["#AgriRS Lab, INPE", "router.use(jwt());", "router.post(\"/admin\",", "  salvarNoticia);", "", "$ git push", "  main -> origin ok"],
  ],
  en: [
    [],
    ["#index.html", "<h1>Hello, world</h1>", "", "#style.css", "h1 { color: white; }", "", "#app.js", "h1.onclick = () =>", "  alert(\"it works\");"],
    ["#server.js  (Fatec)", "const app = express();", "app.get(\"/news\",", "  async (req, res) => {", "  const r = await db", "    .query(sql);", "  res.json(r.rows);", "});"],
    ["#AgriRS Lab, INPE", "router.use(jwt());", "router.post(\"/admin\",", "  saveNews);", "", "$ git push", "  main -> origin ok"],
  ],
};

/** Scroll anchors (act progress -> month) for the acts that walk forward in time. */
export const act1Months: [number, number][] = [[0.2, -3], [0.42, 0], [0.62, monthOf("2025-08")], [0.82, monthOf("2025-09")]];
export const act2Months: [number, number][] = [[0.3, monthOf("2025-09")], [0.52, monthOf("2026-02")], [0.78, monthOf("2026-03")], [0.88, monthOf("2026-05")]];

/** Piecewise-linear lookup through sorted [x, y] anchors, clamped at both ends. */
export function through(anchors: [number, number][], x: number): number {
  if (x <= anchors[0][0]) return anchors[0][1];
  for (let i = 1; i < anchors.length; i++) {
    const [x1, y1] = anchors[i];
    if (x <= x1) {
      const [x0, y0] = anchors[i - 1];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0 || 1);
    }
  }
  return anchors[anchors.length - 1][1];
}

/** The last milestone at or before month m. */
export function milestoneAt(m: number): Milestone | null {
  let best: Milestone | null = null;
  for (const s of milestones) if (s.m <= m + 1e-6) best = s;
  return best;
}
