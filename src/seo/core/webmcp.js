import { STATIC_BRANDS, STATIC_PRODUCTS } from "../../catalog.js";
import { SITE_CONFIG } from "../config/site.config.js";
import { CATEGORY_TAXONOMY } from "../config/taxonomy.config.js";

let registered = false;

export function registerWebMcpTools() {
  if (registered || typeof window === "undefined") return;
  const ctx = window.navigator?.modelContext;
  if (!ctx || typeof ctx.registerTool !== "function") return;
  registered = true;

  try {
    ctx.registerTool({
      name: "search_product_catalog",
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
      execute: async (input = {}) => {
        const q = String(input.query || "").trim().slice(0, 120).toLowerCase();
        const cat = String(input.category || "").trim().slice(0, 60).toLowerCase();
        if (!q) {
          return { count: 0, results: [] };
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
        return {
          count: matches.length,
          results: matches,
        };
      },
    });

    ctx.registerTool({
      name: "get_product_categories",
      description:
        "List verified automation, switchgear, sensor, power supply, and control categories supplied by Plums & Pearls.",
      inputSchema: {
        type: "object",
        properties: {},
      },
      execute: async () => ({
        count: CATEGORY_TAXONOMY.length,
        categories: CATEGORY_TAXONOMY.map((c) => ({
          slug: c.slug,
          name: c.name,
          description: c.description,
          url: `${SITE_CONFIG.siteUrl}/categories/${c.slug}`,
        })),
      }),
    });

    ctx.registerTool({
      name: "find_brand_partners",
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
        return { count: brands.length, brands };
      },
    });
  } catch {
    // Gracefully ignore partial/experimental browser WebMCP constraints
  }
}
