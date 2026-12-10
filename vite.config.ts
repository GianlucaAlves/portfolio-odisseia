import { defineConfig, type Plugin } from "vite";
import { resolve } from "node:path";
import { renderPage, renderHead } from "./src/render";
import type { Locale } from "./src/content/types";

/**
 * Prerender: the whole page is real HTML in the shipped file, so content is
 * readable without JavaScript and crawlers see it. The client script only
 * enhances (WebGL, scroll choreography, HAL filter, dialogs).
 */
function prerender(): Plugin {
  return {
    name: "odyssey-prerender",
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        const locale: Locale = /[\\/]en[\\/]/.test(ctx.filename) || ctx.path.startsWith("/en") ? "en" : "pt";
        return html
          .replace("<!--head-->", renderHead(locale))
          .replace("<!--app-->", renderPage(locale))
          .replace(/<html lang="[^"]*"/, `<html lang="${locale === "pt" ? "pt-BR" : "en"}"`);
      },
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [prerender()],
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 900,
    // Keep the CSS readable in dist: the Hallmark stamp on line 1 is checked by sloplint.
    cssMinify: false,
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        en: resolve(__dirname, "en/index.html"),
      },
    },
  },
  server: { port: 5173 },
});
