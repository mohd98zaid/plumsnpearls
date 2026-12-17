import { STATIC_BRANDS, STATIC_PRODUCTS } from "../../catalog.js";
import { SITE_CONFIG } from "../config/site.config.js";
import { CATEGORY_TAXONOMY } from "../config/taxonomy.config.js";

const registeredContexts = new WeakSet();
let listenersAttached = false;

function mcpTextResult(payload) {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(payload),
      },
    ],
  };
}

const TOOL_DEFINITIONS = [
  {
    name: "search_product_catalog",
    title: "Search Product Catalog",
    description:
      "Search the public Plums & Pearls product catalog by keyword, protocol, brand, or category. Read-only.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Product keyword, model, brand, or protocol (e.g. KNX, PLC, ABB)",
        },
        category: {
          type: "string",
          description: "Optional category filter",
        },
      },
      required: ["query"],
    },
    annotations: { readOnlyHint: true },
    execute: async (input = {}) => {
      const q = String(input.query || "").trim().slice(0, 120).toLowerCase();
      const cat = String(input.category || "").trim().slice(0, 60).toLowerCase();
      if (!q) {
        return mcpTextResult({ count: 0, results: [] });
      }
      const matches = STATIC_PRODUCTS.filter((p) => {
        if (cat && String(p.category || "").toLowerCase() !== cat) return false;
        const haystack = [
          p.name,
          p.category,
          p.brandRefs,
          p.protocols,
          p.description,
          p.manufacturer_name,
          p.manufacturer_part_number,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      })
        .slice(0, 12)
        .map((p) => ({
          id: p.static_id,
          name: p.name,
          category: p.category,
          productType: p.product_type,
          brandRefs: p.brandRefs,
          protocols: p.protocols,
          url: `${SITE_CONFIG.siteUrl}/product/${p.static_id}`,
        }));
      return mcpTextResult({
        count: matches.length,
        results: matches,
      });
    },
  },
  {
    name: "get_product_categories",
    title: "Get Product Categories",
    description:
      "List verified automation, switchgear, sensor, power supply, and control categories supplied by Plums & Pearls.",
    inputSchema: {
      type: "object",
      properties: {},
    },
    annotations: { readOnlyHint: true },
    execute: async () =>
      mcpTextResult({
        count: CATEGORY_TAXONOMY.length,
        categories: CATEGORY_TAXONOMY.map((c) => ({
          slug: c.slug,
          name: c.name,
          description: c.description,
          url: `${SITE_CONFIG.siteUrl}/categories/${c.slug}`,
        })),
      }),
  },
  {
    name: "find_brand_partners",
    title: "Find Brand Partners",
    description: "Search supported OEM hardware brands supplied by Plums & Pearls in Dubai, UAE.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Brand name, origin, or domain keyword",
        },
      },
      required: ["query"],
    },
    annotations: { readOnlyHint: true },
    execute: async (input = {}) => {
      const q = String(input.query || "").trim().slice(0, 80).toLowerCase();
      const brands = STATIC_BRANDS.filter((b) => {
        if (!q) return true;
        return `${b.name} ${b.domain || ""} ${b.origin || ""} ${b.specialty || ""}`
          .toLowerCase()
          .includes(q);
      })
        .slice(0, 15)
        .map((b) => ({
          name: b.name,
          slug: b.slug,
          origin: b.origin,
          domain: b.domain,
          specialty: b.specialty,
          url: `${SITE_CONFIG.siteUrl}/brands/${b.slug}`,
        }));
      return mcpTextResult({ count: brands.length, brands });
    },
  },
];

function bindTargets() {
  if (typeof window === "undefined") return;
  const candidates = [
    typeof document !== "undefined" ? document.modelContext : null,
    window.navigator?.modelContext,
  ].filter((ctx) => ctx && typeof ctx.registerTool === "function");

  for (const ctx of new Set(candidates)) {
    if (registeredContexts.has(ctx)) continue;
    registeredContexts.add(ctx);
    for (const tool of TOOL_DEFINITIONS) {
      try {
        ctx.registerTool(tool);
      } catch {
        // Gracefully ignore per-engine duplicate or experimental WebMCP constraints
      }
    }
  }
}

export function registerWebMcpTools() {
  if (typeof window === "undefined") return;
  bindTargets();
  if (listenersAttached) return;
  listenersAttached = true;

  if (typeof document !== "undefined" && document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindTargets, { once: true });
  }
  window.addEventListener("load", bindTargets, { once: true });
  setTimeout(bindTargets, 500);
}
