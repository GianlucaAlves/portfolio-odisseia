import { copy, halTech } from "./content/copy";
import {
  achievements,
  contacts,
  ericssonStack,
  experience,
  profile,
  projects,
  projectsUsing,
  skillNameEn,
  stackModules,
} from "./content/data";
import shots from "./content/shots.json";
import { formatMonth, hudText, milestones, monthOf, TRACK } from "./content/journey";
import type { Locale, Project } from "./content/types";

/*
 * Pure HTML rendering. Runs at build time (vite prerender plugin) and in unit
 * tests; never in the browser. Every visible word comes from ./content.
 */

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c]);

const sizes = shots as unknown as Record<string, [number, number]>;
const pad = (n: number) => String(n).padStart(2, "0");

/** Asset prefix: the English page lives one folder down. */
const base = (l: Locale) => (l === "pt" ? "./" : "../");

const ext = (href: string, text: string, cls = "") =>
  `<a${cls ? ` class="${cls}"` : ""} href="${esc(href)}" target="_blank" rel="noopener noreferrer">${text}</a>`;

/** Beat windows of progress inside a pinned stage, read by src/engine/stage.ts. */
const win = (a: number, b: number, hold = false) => ` data-window="${+a.toFixed(3)},${+b.toFixed(3)}"${hold ? " data-hold" : ""}`;

export function renderHead(l: Locale): string {
  const c = copy[l];
  return [
    `<title>${esc(c.meta.title)}</title>`,
    `<meta name="description" content="${esc(c.meta.description)}" />`,
    `<meta property="og:title" content="${esc(c.meta.title)}" />`,
    `<meta property="og:description" content="${esc(c.meta.description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:image" content="${base(l)}og.jpg" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script>document.documentElement.classList.add("js")</script>`,
  ].join("\n    ");
}

function nav(l: Locale): string {
  const c = copy[l];
  const acts = c.nav.acts
    .map((a) => `<li><a href="${a.href}" data-nav="${a.href.slice(1)}"><span class="nav__n">${a.n}</span><span class="nav__label">${esc(a.label)}</span></a></li>`)
    .join("");
  return `
<header class="nav" data-nav-root>
  <a class="nav__brand" href="#inicio">${esc(profile.shortName)}</a>
  <nav class="nav__acts" aria-label="${esc(c.nav.menu)}"><ol>${acts}</ol></nav>
  <div class="nav__end">
    <a class="nav__lang" href="${c.nav.langHref}" hreflang="${l === "pt" ? "en" : "pt-BR"}" lang="${l === "pt" ? "en" : "pt-BR"}">${c.nav.langShort}<span class="visually-hidden">, ${esc(c.nav.langLabel)}</span></a>
    <button class="nav__sound" type="button" aria-pressed="false" data-sound hidden><span class="nav__wave" aria-hidden="true"><i></i><i></i><i></i></span><span class="nav__sound-label">${esc(hudText[l].sound.short)}</span></button>
    <a class="btn btn--small" href="#contato">${esc(c.nav.contact)}</a>
  </div>
  <div class="nav__progress" aria-hidden="true"><span data-progress></span></div>
</header>
<div class="hud" aria-hidden="true">
  <span class="hud__kicker">${esc(hudText[l].log)}</span>
  <span class="hud__era" data-hud-era>${esc(c.hud.eras[0].era)}</span>
  <span class="hud__place" data-hud-place>${esc(c.hud.eras[0].place)}</span>
  <span class="hud__track" data-hud-track>
    <span class="hud__line"><span class="hud__fill" data-hud-fill></span></span>
    ${milestones.map((s) => `<span class="hud__tick" style="--x: ${trackX(s.m)}"></span>`).join("")}
    <span class="hud__yr" style="--x: ${trackX(0)}">2025</span><span class="hud__yr" style="--x: ${trackX(12)}">2026</span>
    <span class="hud__dot" data-hud-dot></span>
  </span>
</div>
<div class="letterbox" aria-hidden="true"></div>`;
}

/** Position (0..1) of a month on the HUD track. */
const trackX = (m: number) => +((m - TRACK.from) / (TRACK.to - TRACK.from)).toFixed(4);

function hero(l: Locale): string {
  const c = copy[l].hero;
  return `
<section id="inicio" class="hero" data-set="dawn" aria-labelledby="hero-title">
  <div class="hero__inner container">
    <h1 id="hero-title" class="hero__title"><span>${esc(c.title[0])}</span> <span>${esc(c.title[1])}</span></h1>
    <p class="hero__lede">${esc(c.lede)}</p>
    <div class="hero__actions">
      <a class="btn btn--primary" href="#aurora">${esc(c.primary)}</a>
      <a class="btn btn--ghost" href="#missao">${esc(c.secondary)}</a>
    </div>
  </div>
  <p class="hero__hint" aria-hidden="true">${esc(c.monolith)}</p>
</section>`;
}

function intertitle(n: string, title: string, id: string, w: string): string {
  return `<header class="intertitle"${w}><h2 id="${id}" class="intertitle__title"><span class="intertitle__n">${esc(n)}</span> ${esc(title)}</h2></header>`;
}

function act1(l: Locale): string {
  const c = copy[l].act1;
  // 0.00–0.20 intertitle; four beats share 0.20–1.00, the last one holds.
  const beats = c.beats
    .map((b, i) => {
      const a = 0.2 + i * 0.2;
      return `<article class="beat beat--${i % 2 ? "right" : "left"}"${win(a, Math.min(a + 0.2, 0.985))}><h3 class="beat__title">${esc(b.h)}</h3><p>${esc(b.p)}</p></article>`;
    })
    .join("");
  return `
<section id="aurora" class="stage act1" data-set="dawn" style="--len: 360" aria-labelledby="act1-title">
  <div class="stage__pin">
    ${intertitle(c.n, c.title, "act1-title", win(0.02, 0.2))}
    ${beats}
  </div>
</section>`;
}

function chip(l: Locale, skill: string): string {
  const c = copy[l].act2;
  const n = projectsUsing(skill);
  const name = l === "en" ? (skillNameEn[skill] ?? skill) : skill;
  const where = n > 0 ? c.inProjects(n) : ericssonStack.has(skill) ? c.atWork : "";
  const mark = n > 0 ? String(n) : ericssonStack.has(skill) ? "E" : "";
  return `<li class="chip">${esc(name)}${mark ? `<span class="chip__n" aria-hidden="true">${mark}</span><span class="visually-hidden">, ${esc(where)}</span>` : ""}</li>`;
}

function act2(l: Locale): string {
  const c = copy[l].act2;
  const start = 0.46;
  const step = (0.975 - start) / stackModules.length;
  const mods = stackModules
    .map((m, i) => {
      const a = start + i * step;
      return `<li class="module" data-module="${i}"${win(a, a + step)}>
        <h3 class="module__title"><span class="module__n">${pad(i + 1)}</span> ${esc(m.label[l])}</h3>
        <p class="module__note">${esc(m.note[l])}</p>
        <ul class="chips">${m.skills.map((s) => chip(l, s)).join("")}</ul>
      </li>`;
    })
    .join("");
  const tags = stackModules.map((m, i) => `<span class="tag" data-tag="${i}">${pad(i + 1)} ${esc(m.label[l])}</span>`).join("");
  return `
<section id="salto" class="stage act2" data-set="dawn,orbit" style="--len: 480" aria-labelledby="act2-title">
  <div class="stage__pin">
    ${intertitle(c.n, c.title, "act2-title", win(0.11, 0.25))}
    <p class="act2__lede"${win(0.25, 0.43)}>${esc(c.lede)}</p>
    <div class="modules-wrap">
      <h2 class="visually-hidden">${esc(c.modulesTitle)}</h2>
      <ol class="modules">${mods}</ol>
    </div>
    <div class="tags" aria-hidden="true">${tags}</div>
  </div>
</section>`;
}

function orbit(l: Locale): string {
  const c = copy[l].orbit;
  const items = achievements
    .map((a) => {
      const t = a.text[l];
      return `<li class="ach">
        <p class="ach__metric"><span class="ach__num" aria-hidden="true" data-count="${esc(t.metric)}">${esc(t.metric)}</span><span class="visually-hidden">${esc(t.metric)}</span> <span class="ach__unit">${esc(t.unit)}</span></p>
        <h3 class="ach__title">${esc(t.title)}</h3>
        <p class="ach__summary">${esc(t.summary)}</p>
        <details class="ach__more"><summary>${esc(c.more)}</summary>
          <dl><dt>${esc(c.challenge)}</dt><dd>${esc(t.challenge)}</dd><dt>${esc(c.action)}</dt><dd>${esc(t.action)}</dd><dt>${esc(c.result)}</dt><dd>${esc(t.result)}</dd></dl>
        </details>
      </li>`;
    })
    .join("");
  return `
<section id="orbita" class="orbit" data-set="orbit" aria-labelledby="orbit-title">
  <div class="container orbit__inner">
    <header class="orbit__head">
      <h2 id="orbit-title" class="section-title">${esc(c.title)}</h2>
      <p class="orbit__role">${esc(c.role)}</p>
      <p class="orbit__sys">${esc(experience.systems[l])} ${esc(experience.responsibility[l])}</p>
    </header>
    <ol class="achs">${items}</ol>
    <p class="orbit__stack"><span class="orbit__stack-label">${esc(c.stackLabel)}</span> ${experience.technologies.map((t) => `<span class="chip chip--flat">${esc(t)}</span>`).join(" ")}</p>
  </div>
</section>`;
}

function shotImg(l: Locale, file: string, alt: string, cls: string, eager = false): string {
  const [w, h] = sizes[file] ?? [1440, 900];
  return `<img class="${cls}" src="${base(l)}projects/${file}" alt="${esc(alt)}" width="${w}" height="${h}" loading="${eager ? "eager" : "lazy"}" decoding="async" />`;
}

function pod(l: Locale, p: Project, i: number): string {
  const c = copy[l].act3;
  const t = p.text[l];
  const cover = p.screenshots[0];
  const media = cover
    ? `<div class="pod__media">${shotImg(l, cover.file, cover.caption[l], "pod__img")}</div>`
    : `<div class="pod__media pod__media--type"><p class="pod__nomedia">${esc(c.noShots)}</p><p class="pod__stackbig">${p.stack.slice(0, 6).map(esc).join(" ")}</p></div>`;
  const links = [
    ext(p.repo, esc(c.code), "pod__link"),
    p.live ? ext(p.live, esc(c.live), "pod__link") : p.docs ? ext(p.docs, esc(c.docs), "pod__link") : "",
  ].join("");
  return `
<article class="pod" id="pod-${p.id}" data-pod="${p.id}" data-kind="${p.kind}" data-month="${monthOf(p.date)}" data-ym="${p.date}" data-title="${esc(t.title)}" data-stack="${esc(p.stack.join("|"))}" aria-labelledby="pod-title-${p.id}">
  <p class="pod__n"><span>${pad(i + 1)}</span> <time class="pod__date" datetime="${p.date}">${esc(formatMonth(p.date, l))}</time> <span>${esc(c.kind[p.kind])}, ${esc(p.team ? c.team : c.solo)}</span></p>
  ${media}
  <h3 class="pod__title" id="pod-title-${p.id}">${esc(t.title)}</h3>
  <p class="pod__summary">${esc(t.summary)}</p>
  <ul class="chips chips--small">${p.stack.slice(0, 5).map((s) => `<li class="chip">${esc(s)}</li>`).join("")}</ul>
  <div class="pod__actions">
    <button class="btn btn--small btn--primary" type="button" commandfor="dlg-${p.id}" command="show-modal" data-open="dlg-${p.id}">${esc(c.open)}</button>
    ${links}
  </div>
</article>`;
}

function podDialog(l: Locale, p: Project, i: number): string {
  const c = copy[l].act3;
  const t = p.text[l];
  const gallery = p.screenshots.length
    ? `<section class="dlg__gallery" aria-label="${esc(c.dialog.gallery)}"><ul>${p.screenshots
        .map((s) => `<li><figure>${shotImg(l, s.file, s.caption[l], "dlg__img")}<figcaption>${esc(s.caption[l])}</figcaption></figure></li>`)
        .join("")}</ul></section>`
    : "";
  const hls = t.highlights
    .map((h) => `<li><strong>${esc(h.title)}.</strong> ${esc(h.body)}</li>`)
    .join("");
  return `
<dialog class="dlg" id="dlg-${p.id}" aria-labelledby="dlg-title-${p.id}" data-lenis-prevent>
  <div class="dlg__frame">
    <header class="dlg__head">
      <h2 class="dlg__title" id="dlg-title-${p.id}"><span class="dlg__n">${pad(i + 1)}</span> ${esc(t.title)}</h2>
      <p class="dlg__kind">${esc(c.kind[p.kind])}</p>
      <button class="dlg__close" type="button" commandfor="dlg-${p.id}" command="close" data-close>${esc(c.dialog.close)}</button>
    </header>
    ${gallery}
    <div class="dlg__body">
      <p class="dlg__summary">${esc(t.summary)}</p>
      <dl class="dlg__facts"><dt>${esc(c.dialog.problem)}</dt><dd>${esc(t.problem)}</dd><dt>${esc(c.dialog.role)}</dt><dd>${esc(t.role)}</dd></dl>
      <h3 class="dlg__h">${esc(c.dialog.highlights)}</h3>
      <ul class="dlg__hl">${hls}</ul>
      <ul class="chips">${p.stack.map((s) => `<li class="chip">${esc(s)}</li>`).join("")}</ul>
      <p class="dlg__links">${ext(p.repo, `${esc(c.code)} <span class="visually-hidden">${esc(t.title)}</span>`, "btn btn--small btn--ghost")}${p.live ? ext(p.live, `${esc(c.live)} <span class="visually-hidden">${esc(t.title)}</span>`, "btn btn--small btn--primary") : p.docs ? ext(p.docs, `${esc(c.docs)} <span class="visually-hidden">${esc(t.title)}</span>`, "btn btn--small btn--ghost") : ""}</p>
    </div>
  </div>
</dialog>`;
}

function hal(l: Locale): string {
  const c = copy[l].hal;
  const k = copy[l].act3.kind;
  const radio = (name: string, value: string, label: string, checked = false) =>
    `<label class="hal__opt"><input type="radio" name="${name}" value="${esc(value)}"${checked ? " checked" : ""} /><span>${esc(label)}</span></label>`;
  return `
<button class="hal-eye" type="button" aria-controls="hal" aria-expanded="false" data-hal-toggle>
  <span class="visually-hidden">${esc(c.open)}</span>
  <svg viewBox="0 0 100 100" aria-hidden="true" class="hal-eye__svg">
    <defs>
      <radialGradient id="hal-lens" cx="50%" cy="50%" r="50%">
        <stop offset="0%" class="hal-s0" />
        <stop offset="18%" class="hal-s1" />
        <stop offset="55%" class="hal-s2" />
        <stop offset="100%" class="hal-s3" />
      </radialGradient>
    </defs>
    <circle cx="50" cy="50" r="48" class="hal-ring" />
    <circle cx="50" cy="50" r="40" fill="url(#hal-lens)" />
    <circle cx="50" cy="50" r="5" class="hal-core" data-hal-core />
  </svg>
</button>
<section class="hal" id="hal" aria-labelledby="hal-title" data-lenis-prevent hidden>
  <header class="hal__head"><h2 class="hal__title" id="hal-title">${esc(c.title)}</h2>
    <button class="hal__close" type="button" data-hal-toggle>${esc(c.close)}</button></header>
  <p class="hal__say"><span class="visually-hidden" role="status" aria-live="polite" data-hal-sr>${esc(c.greet)}</span><span aria-hidden="true" data-hal-say>${esc(c.greet)}</span></p>
  <form class="hal__form" data-hal-form>
    <fieldset><legend>${esc(c.kindLegend)}</legend>
      ${radio("kind", "all", c.all, true)}${radio("kind", "personal", k.personal)}${radio("kind", "academic", k.academic)}
    </fieldset>
    <fieldset><legend>${esc(c.techLegend)}</legend>
      ${radio("tech", "any", c.anyTech, true)}${halTech.map((t) => radio("tech", t, t)).join("")}
    </fieldset>
    <button class="btn btn--small btn--ghost" type="reset">${esc(c.reset)}</button>
  </form>
</section>`;
}

/** An era marker in the mission log, placed before the first project of that era. */
function era(l: Locale, beforeId: string): string {
  const e = copy[l].act3.eras.find((x) => x.before === beforeId);
  if (!e) return "";
  return `
<div class="era" data-era>
  <p class="era__when">${esc(e.when)}</p>
  <h3 class="era__title">${esc(e.title)}</h3>
  <p class="era__note">${esc(e.note)}</p>
</div>`;
}

function mission(l: Locale): string {
  const c = copy[l].act3;
  return `
<section id="missao" class="mission" data-set="discovery" aria-labelledby="act3-title">
  <div class="mission__intro container">
    ${intertitle(c.n, c.title, "act3-title", "")}
    <p class="mission__lede">${esc(c.lede)}</p>
    <button class="btn btn--small btn--ghost hal-cta" type="button" aria-controls="hal" aria-expanded="false" data-hal-toggle><span class="hal-cta__dot" aria-hidden="true"></span>${esc(copy[l].hal.open)}</button>
  </div>
  <div class="reel" data-reel aria-label="${esc(c.reelLabel)}" role="region">
    <div class="reel__pin">
      <div class="reel__track" data-reel-track>
        ${projects.map((p, i) => era(l, p.id) + pod(l, p, i)).join("")}
      </div>
      <p class="reel__count" aria-hidden="true" data-reel-count>${esc(c.progress(1, projects.length))}</p>
    </div>
  </div>
</section>`;
}

function act4(l: Locale): string {
  const c = copy[l].act4;
  const beats = c.beats
    .map((b, i) => {
      const a = 0.24 + i * 0.2;
      return `<p class="gate-line"${win(a, a + 0.2)}>${esc(b)}</p>`;
    })
    .join("");
  return `
<section id="infinito" class="stage act4" data-set="discovery,stargate" style="--len: 380" aria-labelledby="act4-title">
  <div class="stage__pin">
    ${intertitle(c.n, c.title, "act4-title", win(0.02, 0.22))}
    ${beats}
  </div>
</section>`;
}

function contact(l: Locale): string {
  const c = copy[l].contact;
  const f = copy[l].footer;
  const email = contacts.find((x) => x.id === "email")!;
  const list = contacts
    .map((x) => `<li><span class="channel__label">${esc(x.label[l])}</span> ${x.id === "email" ? `<a class="channel__link" href="${esc(x.href)}">${esc(x.display)}</a>` : ext(x.href, esc(x.display), "channel__link")}</li>`)
    .join("");
  return `
<section id="contato" class="contact" data-set="room" aria-labelledby="contact-title">
  <div class="container contact__inner">
    <h2 id="contact-title" class="contact__title">${esc(c.title)}</h2>
    <p class="contact__lede">${esc(c.lede)}</p>
    <p><a class="btn btn--primary" href="${esc(email.href)}">${esc(c.primary)}</a></p>
    <h3 class="visually-hidden">${esc(c.channels)}</h3>
    <ul class="channels">${list}</ul>
  </div>
  <footer class="footer container">
    <p>${esc(f.tribute)}</p>
    <p>${esc(f.built)} <a href="#inicio">${esc(f.top)}</a></p>
    <p class="footer__by">${esc(profile.name)}, ${esc(c.location)}</p>
  </footer>
</section>`;
}

export function renderPage(l: Locale): string {
  const c = copy[l];
  return `
<a class="skip" href="#conteudo">${esc(c.skip)}</a>
${nav(l)}
<main id="conteudo">
${hero(l)}
${act1(l)}
${act2(l)}
${orbit(l)}
${mission(l)}
${act4(l)}
${contact(l)}
</main>
${hal(l)}
${projects.map((p, i) => podDialog(l, p, i)).join("")}
<p class="nowebgl" hidden data-nowebgl>${esc(c.noWebgl)}</p>
`;
}
