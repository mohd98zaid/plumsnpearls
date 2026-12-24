import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function inlineCssPlugin() {
  return {
    name: "inline-main-css",
    apply: "build",
    enforce: "post",
    transformIndexHtml(html, ctx) {
      const bundle = ctx && ctx.bundle;
      if (!bundle) return html;
      return html.replace(
        /<link\s+rel="stylesheet"[^>]*href="([^"]*\.css)"[^>]*>\s*/gi,
        (match, href) => {
          const cleanName = href.replace(/^\.?\//, "");
          const entry = Object.values(bundle).find(
            (item) => item.type === "asset" && (item.fileName === cleanName || href.endsWith(item.fileName))
          );
          if (!entry || typeof entry.source !== "string") return match;
          const safeCss = entry.source.replace(/<\/style/gi, "<\\/style");
          return `<style data-inline-css="${entry.fileName}">${safeCss}</style>\n    `;
        }
      );
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [react(), tailwindcss(), inlineCssPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react") || id.includes("node_modules/react-dom") || id.includes("node_modules/react-router")) {
            return "vendor-react";
          }
          if (id.includes("node_modules/lucide-react")) {
            return "vendor-icons";
          }
          if (
            id.includes("src/data/products100") ||
            id.includes("src/data/translations") ||
            id.includes("src/data/brandTranslations") ||
            id.includes("src/data/productTranslations")
          ) {
            return "catalog-i18n";
          }
        },
      },
    },
  },
});
