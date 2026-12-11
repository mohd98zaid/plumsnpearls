import fs from "node:fs";
import path from "node:path";
import { STATIC_BRANDS, STATIC_PRODUCTS, resolveBrandLogo, resolveProductImg } from "../src/catalog.js";
import { CATEGORY_TAXONOMY } from "../src/seo/config/taxonomy.config.js";
import { INDUSTRY_PAGES, SOLUTION_PAGES, SOURCING_PAGES } from "../src/seo/data/pillars.js";
import { KNOWLEDGE_ARTICLES } from "../src/seo/data/knowledge.js";

const brokenAssets = [];
const orphanChecks = [];

for (const p of STATIC_PRODUCTS) {
  const rel = resolveProductImg(p.image_path).replace(/^\//, "");
  if (!fs.existsSync(path.join("public", rel))) {
    brokenAssets.push(`Missing product image public/${rel} (${p.static_id})`);
  }
}

for (const b of STATIC_BRANDS) {
  const rel = resolveBrandLogo(b.logo_path)?.replace(/^\//, "");
  if (!rel || !fs.existsSync(path.join("public", rel))) {
    brokenAssets.push(`Missing brand logo public/${rel} (${b.name})`);
  }
}

const catSlugs = new Set(CATEGORY_TAXONOMY.map((c) => c.slug));
for (const art of KNOWLEDGE_ARTICLES) {
  if (art.categorySlug && !catSlugs.has(art.categorySlug)) {
    orphanChecks.push(`Article ${art.slug} references unknown categorySlug ${art.categorySlug}`);
  }
}

for (const p of [...INDUSTRY_PAGES, ...SOLUTION_PAGES, ...SOURCING_PAGES]) {
  for (const cs of p.categorySlugs || []) {
    if (!catSlugs.has(cs)) {
      orphanChecks.push(`Pillar ${p.slug} references unknown categorySlug ${cs}`);
    }
  }
}

console.log(JSON.stringify({
  checkedProducts: STATIC_PRODUCTS.length,
  checkedBrands: STATIC_BRANDS.length,
  brokenAssets,
  orphanChecks,
}, null, 2));

if (brokenAssets.length || orphanChecks.length) {
  process.exit(1);
}
