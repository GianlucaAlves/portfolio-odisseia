import { copy, halTech } from "../content/copy";
import { filterProjects, type KindFilter } from "../content/filter";
import type { Locale } from "../content/types";

/**
 * HAL 9000: the red eye in Act III. Opens a small console that filters the
 * project compartments, follows the cursor with its pupil and talks back.
 */
export function createHal(locale: Locale, reduced: boolean, onFilter: () => void) {
  const c = copy[locale].hal;
  const eye = document.querySelector<HTMLButtonElement>(".hal-eye")!;
  const panel = document.getElementById("hal")!;
  const form = panel.querySelector<HTMLFormElement>("[data-hal-form]")!;
  const say = panel.querySelector<HTMLElement>("[data-hal-say]")!;
  const sr = panel.querySelector<HTMLElement>("[data-hal-sr]")!;
  const core = eye.querySelector<SVGCircleElement>("[data-hal-core]")!;
  const toggles = document.querySelectorAll<HTMLButtonElement>("[data-hal-toggle]");
  const pods = [...document.querySelectorAll<HTMLElement>("[data-pod]")];
  // Read the crew from the DOM so the content module stays out of the client bundle.
  const crew = pods.map((p) => ({ id: p.dataset.pod!, kind: p.dataset.kind as "academic" | "personal", stack: (p.dataset.stack ?? "").split("|") }));
  let typing = 0;

  function speak(text: string) {
    sr.textContent = text;
    clearInterval(typing);
    eye.classList.add("is-speaking");
    if (reduced) {
      say.textContent = text;
      setTimeout(() => eye.classList.remove("is-speaking"), 1200);
      return;
    }
    let i = 0;
    say.textContent = "";
    typing = window.setInterval(() => {
      i += 1;
      say.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(typing);
        setTimeout(() => eye.classList.remove("is-speaking"), 900);
      }
    }, 22);
  }

  function open(state: boolean) {
    panel.hidden = !state;
    toggles.forEach((t) => t.setAttribute("aria-expanded", String(state)));
    if (state) {
      speak(c.greet);
      panel.querySelector<HTMLInputElement>("input:checked")?.focus();
    }
  }

  // the eye on wide screens, a button in the mission intro on phones; focus goes back to whichever opened it
  let opener: HTMLButtonElement = eye;
  const back = () => (opener.offsetParent ? opener : eye).focus();
  toggles.forEach((b) => b.addEventListener("click", () => {
    const willOpen = panel.hidden;
    if (willOpen) opener = b;
    open(willOpen);
    if (!willOpen) back();
  }));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      open(false);
      back();
    }
  });

  function apply() {
    const data = new FormData(form);
    const kind = (data.get("kind") as KindFilter) ?? "all";
    const techRaw = (data.get("tech") as string) ?? "any";
    const tech = techRaw === "any" || halTech.includes(techRaw) ? techRaw : "any";
    const ids = new Set(filterProjects(crew, kind, tech));
    pods.forEach((p) => (p.hidden = !ids.has(p.dataset.pod!)));
    speak(ids.size === 0 ? c.none : c.found(ids.size, crew.length));
    // With nothing to show, HAL refuses and keeps every compartment open.
    if (ids.size === 0) pods.forEach((p) => (p.hidden = false));
    onFilter();
  }
  form.addEventListener("change", apply);
  form.addEventListener("reset", () => setTimeout(apply, 0));
  form.addEventListener("submit", (e) => e.preventDefault());

  /** Pupil drifts toward the cursor. */
  function look(px: number | null, py: number | null) {
    if (reduced || px == null || py == null) return;
    const r = eye.getBoundingClientRect();
    if (!r.width) return;
    const dx = px - (r.left + r.width / 2);
    const dy = py - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 400) * 7;
    core.setAttribute("cx", (50 + (dx / d) * k).toFixed(2));
    core.setAttribute("cy", (50 + (dy / d) * k).toFixed(2));
  }

  return {
    look,
    isOpen: () => !panel.hidden,
    close: () => open(false),
  };
}
