import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { STATIC_BRANDS, STATIC_PRODUCTS } from "../src/catalog.js";
import { BRAND_SPECIALTIES } from "../src/data/brandTranslations.js";
import { PRODUCT_TRANSLATIONS } from "../src/data/productTranslations.js";
import { SITE_CONFIG } from "../src/seo/config/site.config.js";
import { SEO_LANGUAGES } from "../src/seo/config/languages.config.js";
import { CATEGORY_TAXONOMY, matchProductsToTaxonomy } from "../src/seo/config/taxonomy.config.js";
import { buildBrandCategoryCombos } from "../src/seo/core/brandCategoryCombos.js";
import { INDUSTRY_PAGES, SOLUTION_PAGES, SOURCING_PAGES } from "../src/seo/data/pillars.js";
import { KNOWLEDGE_ARTICLES } from "../src/seo/data/knowledge.js";

function sha256(obj) {
  return crypto.createHash("sha256").update(JSON.stringify(obj)).digest("hex").slice(0, 16);
}

const dateCache = new Map();
function getLastModifiedDate(relPath) {
  if (dateCache.has(relPath)) return dateCache.get(relPath);
  let dateStr = null;
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", relPath], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) {
      dateStr = out;
    }
  } catch {
    // Fallback to filesystem mtime below
  }
  if (!dateStr) {
    try {
      const stat = fs.statSync(path.join(process.cwd(), relPath));
      dateStr = stat.mtime.toISOString().slice(0, 10);
    } catch {
      dateStr = null;
    }
  }
  dateCache.set(relPath, dateStr);
  return dateStr;
}

function maxDate(...dates) {
  const valid = dates.filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d));
  return valid.length ? valid.sort().at(-1) : null;
}

const productsUpdatedAt = maxDate(getLastModifiedDate("src/data/products100.js"), getLastModifiedDate("src/catalog.js"));
const brandsUpdatedAt = getLastModifiedDate("src/catalog.js");
const translationsDate = getLastModifiedDate("src/data/translations.js");

const pageLastMod = {
  "/": getLastModifiedDate("src/pages/HomePage.jsx"),
  "/about": getLastModifiedDate("src/pages/AboutPage.jsx"),
  "/brands": maxDate(getLastModifiedDate("src/pages/BrandsPage.jsx"), brandsUpdatedAt),
  "/products": maxDate(getLastModifiedDate("src/pages/ProductsPage.jsx"), productsUpdatedAt),
  "/categories": getLastModifiedDate("src/seo/config/taxonomy.config.js"),
  "/industries": getLastModifiedDate("src/seo/data/pillars.js"),
  "/solutions": getLastModifiedDate("src/seo/data/pillars.js"),
  "/sourcing": getLastModifiedDate("src/seo/data/pillars.js"),
  "/knowledge": getLastModifiedDate("src/seo/data/knowledge.js"),
  "/contact": getLastModifiedDate("src/pages/ContactPage.jsx"),
  "/terms": getLastModifiedDate("src/pages/TermsPage.jsx"),
};

const arPageLastMod = Object.fromEntries(
  Object.entries(pageLastMod).map(([k, v]) => [k === "/" ? "/ar" : `/ar${k}`, maxDate(v, translationsDate)])
);

const taxonomyLastMod = {
  categories: getLastModifiedDate("src/seo/config/taxonomy.config.js"),
  industries: getLastModifiedDate("src/seo/data/pillars.js"),
  solutions: getLastModifiedDate("src/seo/data/pillars.js"),
  sourcing: getLastModifiedDate("src/seo/data/pillars.js"),
  knowledge: getLastModifiedDate("src/seo/data/knowledge.js"),
  brandCategories: maxDate(
    getLastModifiedDate("src/seo/config/taxonomy.config.js"),
    getLastModifiedDate("src/data/products100.js")
  ),
};

const catalogManifest = {
  version: 1,
  products: STATIC_PRODUCTS.map((p) => ({
    static_id: p.static_id,
    slug: p.slug,
    code: p.code,
    name: p.name,
    ar_name: PRODUCT_TRANSLATIONS[p.static_id]?.ar?.name || null,
    category: p.category,
    product_type: p.product_type,
    manufacturer_name: p.manufacturer_name,
    manufacturer_part_number: p.manufacturer_part_number || null,
    brandRefs: p.brandRefs,
    protocols: p.protocols,
    description: p.description,
    ar_description: PRODUCT_TRANSLATIONS[p.static_id]?.ar?.description || null,
    image_path: p.image_path,
    specs: p.specs,
    applications: p.applications,
    leadTime: p.leadTime,
    quote_only: true,
    availability_status: null,
    indexable: true,
    updated_at: productsUpdatedAt,
    content_hash: sha256({
      name: p.name,
      category: p.category,
      description: p.description,
      protocols: p.protocols,
      specs: p.specs,
    }),
  })),
  brands: STATIC_BRANDS.map((b) => {
    const matchedCount = STATIC_PRODUCTS.filter(
      (p) =>
        (p.brandRefs || "").toLowerCase().includes(b.name.toLowerCase()) ||
        (p.name || "").toLowerCase().includes(b.name.toLowerCase())
    ).length;
    return {
      id: b.id,
      slug: b.slug,
      name: b.name,
      logo_path: b.logo_path,
      domain: b.domain,
      origin: b.origin,
      specialty: b.specialty,
      ar_specialty: BRAND_SPECIALTIES[String(b.slug || "").toLowerCase()]?.ar || null,
      relationship_type: b.relationship_type || "supplier",
      matched_products_count: matchedCount,
      indexable: matchedCount > 0,
      updated_at: brandsUpdatedAt,
      content_hash: sha256({ name: b.name, domain: b.domain, origin: b.origin, specialty: b.specialty }),
    };
  }),
};

const seoConfigManifest = {
  version: 1,
  site: SITE_CONFIG,
  languages: SEO_LANGUAGES,
  pageLastMod,
  arPageLastMod,
  taxonomyLastMod,
  categories: CATEGORY_TAXONOMY.map((c) => ({
    ...c,
    matchedProductIds: matchProductsToTaxonomy(STATIC_PRODUCTS, c).map((p) => p.static_id),
  })),
  industries: INDUSTRY_PAGES,
  solutions: SOLUTION_PAGES,
  sourcing: SOURCING_PAGES,
  knowledge: KNOWLEDGE_ARTICLES,
  brandCategories: buildBrandCategoryCombos(STATIC_BRANDS, STATIC_PRODUCTS, CATEGORY_TAXONOMY),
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
  `Generated public/catalog.manifest.json (${catalogManifest.products.length} products, ${catalogManifest.brands.length} brands) and public/seo.config.json (${seoConfigManifest.categories.length} categories, ${seoConfigManifest.brandCategories.length} brand-category combos, ${KNOWLEDGE_ARTICLES.length} guides).`
);
