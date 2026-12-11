// perf: scrolls the whole page on a desktop and a phone profile and reports frame times plus
// Chrome's layout / style / script counters, so "it feels heavy" turns into numbers.
//
//   node scripts/perf.mjs [url] [--cpu 4] [--only desktop|mobile]
//
// url defaults to the preview server (npm run preview). --cpu throttles the CPU like a weak machine.
import { chromium, devices } from "playwright";

const argv = process.argv.slice(2);
const flag = (n, d) => (argv.includes(`--${n}`) ? argv[argv.indexOf(`--${n}`) + 1] : d);
const url = argv.find((a, i) => !a.startsWith("--") && !(i > 0 && argv[i - 1].startsWith("--"))) ?? "http://127.0.0.1:4173/";
const cpu = Number(flag("cpu", "1"));
const only = flag("only", "");

const profiles = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  mobile: { ...devices["Pixel 7"] },
};

const browser = await chromium.launch({ args: ["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=default", "--enable-unsafe-swiftshader"] });
for (const [name, ctxOpts] of Object.entries(profiles)) {
  if (only && only !== name) continue;
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Performance.enable");
  if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  await page.goto(url, { waitUntil: "load" });
  await page.waitForFunction(() => window.__odyssey?.webgl, null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(2500);
  const gpu = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    const ext = gl?.getExtension("WEBGL_debug_renderer_info");
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "?";
  });
  const metric = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
  const m0 = await metric();
  // record every frame while the page scrolls top to bottom at a steady reading pace
  const frames = await page.evaluate(async (wheel) => {
    const dts = [];
    let last = performance.now();
    let on = true;
    const acts = {};
    const tick = (t) => { const d = t - last; dts.push(d); last = t; const a = window.__odyssey?.active ?? "?"; (acts[a] ??= []).push(d); if (on) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    const max = document.documentElement.scrollHeight - innerHeight;
    const step = max / 900; // ~15 s of scrolling at 60 fps
    await new Promise((done) => {
      const go = () => {
        if (scrollY >= max - 2) return done();
        if (wheel) window.dispatchEvent(new WheelEvent("wheel", { deltaY: step, bubbles: true, cancelable: true }));
        else window.scrollBy(0, step);
        requestAnimationFrame(go);
      };
      go();
    });
    await new Promise((r) => setTimeout(r, 1200));
    on = false;
    return { dts: dts.slice(2), acts };
  }, name === "desktop");
  const byAct = Object.entries(frames.acts).map(([a, v]) => `${a} ${(v.reduce((x, y) => x + y, 0) / v.length).toFixed(1)}ms`).join("  ");
  const m1 = await metric();
  const s = [...frames.dts].sort((a, b) => a - b);
  const pct = (p) => s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(1);
  const d = (k) => m1[k] - m0[k];
  console.log(`\n[${name}] cpu x${cpu}  gpu: ${gpu}`);
  console.log(`  frames ${s.length}  mean ${(s.reduce((a, b) => a + b, 0) / s.length).toFixed(1)}ms  p50 ${pct(0.5)}  p95 ${pct(0.95)}  >33ms ${s.filter((x) => x > 33.4).length}  >50ms ${s.filter((x) => x > 50).length}`);
  console.log(`  by act: ${byAct}`);
  console.log(`  per frame: layouts ${(d("LayoutCount") / s.length).toFixed(2)}  style recalcs ${(d("RecalcStyleCount") / s.length).toFixed(2)}`);
  console.log(`  totals: script ${(d("ScriptDuration") * 1000).toFixed(0)}ms  layout ${(d("LayoutDuration") * 1000).toFixed(0)}ms  style ${(d("RecalcStyleDuration") * 1000).toFixed(0)}ms  task ${(d("TaskDuration") * 1000).toFixed(0)}ms`);
  await ctx.close();
}
await browser.close();
