import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { STATIC_BRANDS, STATIC_PRODUCTS } from "../src/catalog.js";
import { SITE_CONFIG } from "../src/seo/config/site.config.js";
import { SEO_LANGUAGES } from "../src/seo/config/languages.config.js";
import { CATEGORY_TAXONOMY, matchProductsToTaxonomy } from "../src/seo/config/taxonomy.config.js";
import { INDUSTRY_PAGES, SOLUTION_PAGES, SOURCING_PAGES } from "../src/seo/data/pillars.js";
import { KNOWLEDGE_ARTICLES } from "../src/seo/data/knowledge.js";

function sha256(obj) {
  return crypto.createHash("sha256").update(JSON.stringify(obj)).digest("hex").slice(0, 16);
}

const catalogManifest = {
  version: 1,
  products: STATIC_PRODUCTS.map((p) => ({
    static_id: p.static_id,
    slug: p.slug,
    code: p.code,
    name: p.name,
    category: p.category,
    product_type: p.product_type,
    manufacturer_name: p.manufacturer_name,
    manufacturer_part_number: p.manufacturer_part_number || null,
    brandRefs: p.brandRefs,
    protocols: p.protocols,
    description: p.description,
    image_path: p.image_path,
    specs: p.specs,
    applications: p.applications,
    leadTime: p.leadTime,
    quote_only: true,
    availability_status: null,
    indexable: true,
    content_hash: sha256({
      name: p.name,
      category: p.category,
      description: p.description,
      protocols: p.protocols,
      specs: p.specs,
    }),
  })),
  brands: STATIC_BRANDS.map((b) => ({
    id: b.id,
    slug: b.slug,
    name: b.name,
    logo_path: b.logo_path,
    domain: b.domain,
    origin: b.origin,
    specialty: b.specialty,
    relationship_type: b.relationship_type || "supplier",
    indexable: true,
    content_hash: sha256({ name: b.name, domain: b.domain, origin: b.origin, specialty: b.specialty }),
  })),
};

const seoConfigManifest = {
  version: 1,
  site: SITE_CONFIG,
  languages: SEO_LANGUAGES,
  categories: CATEGORY_TAXONOMY.map((c) => ({
    ...c,
    matchedProductIds: matchProductsToTaxonomy(STATIC_PRODUCTS, c).map((p) => p.static_id),
  })),
  industries: INDUSTRY_PAGES,
  solutions: SOLUTION_PAGES,
  sourcing: SOURCING_PAGES,
  knowledge: KNOWLEDGE_ARTICLES,
};

fs.writeFileSync(
  path.join(process.cwd(), "public", "catalog.manifest.json"),
  JSON.stringify(catalogManifest, null, 2) + "\n",
  "utf8"
);
fs.writeFileSync(
  path.join(process.cwd(), "public", "seo.config.json"),
  JSON.stringify(seoConfigManifest, null, 2) + "\n",
  "utf8"
);

console.log(
  `Generated public/catalog.manifest.json (${catalogManifest.products.length} products, ${catalogManifest.brands.length} brands) and public/seo.config.json (${seoConfigManifest.categories.length} categories, ${KNOWLEDGE_ARTICLES.length} guides).`
);
