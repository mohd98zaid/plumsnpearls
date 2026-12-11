import fs from "node:fs";
import { STATIC_BRANDS, STATIC_PRODUCTS } from "../src/catalog.js";
import { CATEGORY_TAXONOMY } from "../src/seo/config/taxonomy.config.js";
import { INDUSTRY_PAGES, SOLUTION_PAGES, SOURCING_PAGES } from "../src/seo/data/pillars.js";
import { KNOWLEDGE_ARTICLES } from "../src/seo/data/knowledge.js";

const targetArg = process.argv.find((a) => a.startsWith("--url="));
const baseUrl = targetArg ? targetArg.slice(6).replace(/\/$/, "") : null;

const summary = {
  generatedAt: new Date().toISOString(),
  catalogue: {
    staticProducts: STATIC_PRODUCTS.length,
    staticBrands: STATIC_BRANDS.length,
    categories: CATEGORY_TAXONOMY.length,
    industries: INDUSTRY_PAGES.length,
    solutions: SOLUTION_PAGES.length,
    sourcingPages: SOURCING_PAGES.length,
    knowledgeArticles: KNOWLEDGE_ARTICLES.length,
  },
  indexableUrlEstimate: {
    coreEnAndAr: 20,
    productsEn: STATIC_PRODUCTS.length,
    brandsEn: STATIC_BRANDS.length,
    taxonomyEn: CATEGORY_TAXONOMY.length + INDUSTRY_PAGES.length + SOLUTION_PAGES.length + (SOURCING_PAGES.length - 1) + KNOWLEDGE_ARTICLES.length,
    taxonomyAr: CATEGORY_TAXONOMY.length + INDUSTRY_PAGES.length + SOLUTION_PAGES.length,
  },
  liveChecks: [],
};

if (baseUrl) {
  const paths = ["/", "/products", "/product/s1", "/brands/abb", "/categories/knx-automation", "/knowledge/what-is-knx", "/ar", "/nonexistent-404-probe"];
  for (const p of paths) {
    try {
      const res = await fetch(`${baseUrl}${p}`, { redirect: "manual" });
      const html = await res.text();
      const title = html.match(/<title[^>]*>(.*?)<\/title>/is)?.[1]?.trim() || null;
      const canonical = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)/i)?.[1] || null;
      summary.liveChecks.push({ path: p, status: res.status, title, canonical });
    } catch (err) {
      summary.liveChecks.push({ path: p, error: err.message });
    }
  }
}

console.log(JSON.stringify(summary, null, 2));
