import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const errorsOf = (page: import("@playwright/test").Page) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
};

test("loads without errors and without horizontal overflow", async ({ page }) => {
  const errors = errorsOf(page);
  await page.goto("./");
  await expect(page.locator("h1")).toBeVisible();
  await page.waitForTimeout(800);
  for (const y of [0.15, 0.35, 0.55, 0.8, 1]) {
    await page.evaluate((f) => window.scrollTo(0, document.documentElement.scrollHeight * f), y);
    await page.waitForTimeout(250);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test("every act and project is in the document", async ({ page }) => {
  await page.goto("./");
  for (const id of ["inicio", "aurora", "salto", "orbita", "missao", "infinito", "contato"]) await expect(page.locator(`#${id}`)).toHaveCount(1);
  await expect(page.locator("[data-pod]")).toHaveCount(9);
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
});

test("nav link travels to the mission", async ({ page, isMobile }) => {
  test.skip(isMobile, "acts nav is hidden on small screens");
  await page.goto("./");
  await page.locator('nav a[href="#missao"]').click();
  await expect.poll(() => page.evaluate(() => (window as any).__odyssey?.active), { timeout: 8000 }).toBe("missao");
});

test("HAL filters projects by technology", async ({ page }) => {
  await page.goto("./");
  await page.locator("#missao").scrollIntoViewIfNeeded();
  await page.evaluate(() => document.getElementById("missao")!.scrollIntoView());
  // wide screens: the floating eye; phones: the button in the mission intro
  const eye = page.locator("[data-hal-toggle]:visible").first();
  await expect(eye).toBeVisible({ timeout: 8000 });
  await eye.click();
  const panel = page.locator("#hal");
  await expect(panel).toBeVisible();
  await panel.locator('label:has(input[value="Python"])').click();
  const visible = page.locator("[data-pod]:not([hidden])");
  await expect(visible).toHaveCount(1);
  await panel.locator('label:has(input[value="React"])').click();
  const n = await visible.count();
  expect(n).toBeGreaterThan(1);
  for (const s of await visible.evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.stack ?? ""))) expect(s).toContain("React");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
});

test("project dialog opens, closes with Escape and returns focus", async ({ page }) => {
  await page.goto("./");
  const btn = page.locator('[data-open="dlg-greener"]');
  await btn.scrollIntoViewIfNeeded();
  await btn.focus();
  await page.keyboard.press("Enter");
  const dlg = page.locator("#dlg-greener");
  await expect(dlg).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dlg).toBeHidden();
  await expect(btn).toBeFocused();
});

test("english page renders in English", async ({ page }) => {
  const errors = errorsOf(page);
  await page.goto("./en/");
  await expect(page.locator("html")).toHaveAttribute("lang", /^en/);
  await expect(page.locator("h1")).toContainText(/odyssey/i);
  expect(errors).toEqual([]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("content is readable", async ({ page }) => {
    await page.goto("./");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("[data-pod]").first()).toBeVisible();
    await expect(page.locator('a[href^="mailto:"]').first()).toBeAttached();
  });
});

test("passes axe accessibility checks", async ({ page }) => {
  await page.goto("./");
  await page.waitForTimeout(500);
  const r = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 160)).join(" | ")}`)).toEqual([]);
});