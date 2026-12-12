import fs from "node:fs";
import path from "node:path";
import { STATIC_BRANDS, STATIC_PRODUCTS } from "../src/catalog.js";
import { CATEGORY_TAXONOMY, matchProductsToTaxonomy } from "../src/seo/config/taxonomy.config.js";
import { ALL_PILLARS } from "../src/seo/data/pillars.js";
import { KNOWLEDGE_ARTICLES } from "../src/seo/data/knowledge.js";
import { buildProductSchema, resolveSingleManufacturerName, safeJsonLdSerialize, wrapGraph } from "../src/seo/core/schema.js";
import { buildRouteMetadata } from "../src/seo/core/metadata.js";
import { validateSeoPagePayload } from "../src/seo/core/contentValidator.js";

const errors = [];
const warnings = [];

// 1. Validate manifests exist and match source counts
const manifest = JSON.parse(fs.readFileSync("public/catalog.manifest.json", "utf8"));
const seoConfig = JSON.parse(fs.readFileSync("public/seo.config.json", "utf8"));

if (manifest.products.length !== STATIC_PRODUCTS.length) {
  errors.push(`catalog.manifest.json product mismatch: ${manifest.products.length} vs ${STATIC_PRODUCTS.length}`);
}
if (manifest.brands.length !== STATIC_BRANDS.length) {
  errors.push(`catalog.manifest.json brand mismatch: ${manifest.brands.length} vs ${STATIC_BRANDS.length}`);
}

// 2. Validate every product metadata + schema
const seenProductTitles = new Set();
for (const p of STATIC_PRODUCTS) {
  const id = p.static_id || p.id;
  const img = p.image_path?.startsWith("/") ? p.image_path : `/prd/${p.image_path}`;
  const schema = buildProductSchema(p, `/product/${id}`, `https://plumsnpearls.com${img}`);

  if (schema.offers && (!p.price || p.quote_only !== false)) {
    errors.push(`Fabricated Offer detected on quote-only product ${id}`);
  }
  const mfr = resolveSingleManufacturerName(p);
  if (!mfr && schema.brand) {
    errors.push(`Multi-brand family ${id} must not emit single Brand schema`);
  }
  if (schema.mpn && !p.manufacturer_part_number) {
    errors.push(`Internal SKU erroneously mapped as MPN on ${id}`);
  }

  const title = `${p.name} | Plums and Pearls Dubai`;
  if (seenProductTitles.has(title)) {
    errors.push(`Duplicate derived product title: ${title}`);
  }
  seenProductTitles.add(title);

  const meta = buildRouteMetadata({
    title,
    description: p.description,
    basePath: `/product/${id}`,
    jsonLd: wrapGraph([schema]),
  });
  const check = validateSeoPagePayload({ ...meta, bodyText: `${p.name} ${p.description}` });
  if (!check.ok) {
    errors.push(`Product ${id} failed validation: ${check.errors.join("; ")}`);
  }
}

// 3. Validate Category, Pillar & Knowledge metadata
for (const cat of CATEGORY_TAXONOMY) {
  const matched = matchProductsToTaxonomy(STATIC_PRODUCTS, cat);
  if (matched.length === 0) {
    warnings.push(`Category ${cat.slug} matched 0 static products`);
  }
  const meta = buildRouteMetadata({ title: cat.title, description: cat.description, basePath: `/categories/${cat.slug}` });
  const check = validateSeoPagePayload({ ...meta, bodyText: `${cat.title} ${cat.description} ${cat.overview}` });
  if (!check.ok) errors.push(`Category ${cat.slug} failed: ${check.errors.join("; ")}`);
}

for (const pil of ALL_PILLARS) {
  const meta = buildRouteMetadata({ title: pil.title, description: pil.description, basePath: `/${pil.type}/${pil.slug}` });
  const check = validateSeoPagePayload({ ...meta, bodyText: `${pil.name} ${pil.summary}` });
  if (!check.ok) errors.push(`Pillar ${pil.slug} failed: ${check.errors.join("; ")}`);
}

for (const art of KNOWLEDGE_ARTICLES) {
  const meta = buildRouteMetadata({ title: `${art.title} | Plums & Pearls`, description: art.description, basePath: `/knowledge/${art.slug}` });
  const check = validateSeoPagePayload({ ...meta, bodyText: `${art.title} ${art.directAnswer}` });
  if (!check.ok) errors.push(`Article ${art.slug} failed: ${check.errors.join("; ")}`);
}

// 4. Validate robots.txt named groups explicitly enforce protected paths & Content-Signal
const robotsTxt = fs.readFileSync("public/robots.txt", "utf8");
if (!/Content-Signal:\s*search=yes,\s*ai-train=(yes|no)/i.test(robotsTxt)) {
  errors.push("robots.txt missing valid Content-Signal directive");
}
for (const bot of seoConfig.site.crawlerPolicy.searchBots) {
  const re = new RegExp(`User-agent:\\s*${bot}[\\s\\S]*?(?=User-agent:|$)`, "i");
  const block = robotsTxt.match(re)?.[0] || "";
  if (!block.includes("Disallow: /admin/") || !block.includes("Disallow: /api/")) {
    errors.push(`robots.txt block for ${bot} missing /admin/ or /api/ Disallow`);
  }
}

// 4b. Validate authentic lastmod dates and /terms footer presence
if (!seoConfig.pageLastMod || !/^\d{4}-\d{2}-\d{2}$/.test(String(seoConfig.pageLastMod["/"] || ""))) {
  errors.push("seo.config.json missing valid pageLastMod date for /");
}
if (!seoConfig.pageLastMod?.["/terms"] || !/^\d{4}-\d{2}-\d{2}$/.test(String(seoConfig.pageLastMod["/terms"] || ""))) {
  errors.push("seo.config.json missing valid pageLastMod date for /terms");
}
const indexHtml = fs.readFileSync("index.html", "utf8");
if (!indexHtml.includes('href="/terms"')) {
  errors.push("index.html fallback footer missing link to /terms");
}

// 5. XSS JSON-LD escaping test
const xssJson = safeJsonLdSerialize({ name: "</script><img src=x onerror=alert(1)>" });
if (xssJson.includes("</script>")) {
  errors.push("safeJsonLdSerialize failed to escape </script>");
}

console.log(JSON.stringify({
  productsChecked: STATIC_PRODUCTS.length,
  brandsChecked: STATIC_BRANDS.length,
  categoriesChecked: CATEGORY_TAXONOMY.length,
  pillarsChecked: ALL_PILLARS.length,
  articlesChecked: KNOWLEDGE_ARTICLES.length,
  warnings,
  errors,
}, null, 2));

if (errors.length > 0) {
  process.exit(1);
}
