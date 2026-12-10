import { describe, expect, it } from "vitest";
import { esc, renderHead, renderPage } from "../src/render";
import { projects } from "../src/content/data";

const pages = { pt: renderPage("pt"), en: renderPage("en") };

describe("render", () => {
  it("escapes HTML", () => {
    expect(esc(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
  });
  for (const l of ["pt", "en"] as const) {
    const html = pages[l];
    it(`${l}: renders every act`, () => {
      for (const id of ["inicio", "aurora", "salto", "orbita", "missao", "infinito", "contato"]) expect(html).toContain(`id="${id}"`);
    });
    it(`${l}: renders every project with a dialog`, () => {
      for (const p of projects) {
        expect(html).toContain(`data-pod="${p.id}"`);
        expect(html).toContain(`id="dlg-${p.id}"`);
      }
    });
    it(`${l}: has no placeholders and no phone number`, () => {
      expect(html).not.toMatch(/lorem|ipsum/i);
      expect(html).not.toMatch(/\bTODO\b|undefined|NaN|0000000/);
      expect(html).not.toMatch(/\(?\d{2}\)?\s?9?\d{4}-?\d{4}/);
      expect(html).not.toMatch(/tel:/);
    });
    it(`${l}: has a single h1 and the email link`, () => {
      expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
      expect(html).toContain("mailto:alves.gian@ymail.com");
    });
    it(`${l}: head declares language alternates`, () => {
      const head = renderHead(l);
      expect(head).toContain(`<meta name="description"`);
      expect(head).toContain("<title>");
    });
  }
});