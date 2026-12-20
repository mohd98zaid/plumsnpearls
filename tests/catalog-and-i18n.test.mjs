import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { LANGUAGES, TRANSLATIONS } from "../src/data/translations.js";
import { STATIC_BRANDS, STATIC_PRODUCTS, resolveBrandLogo, resolveProductImg } from "../src/catalog.js";
import { buildProductSchema, resolveSingleManufacturerName, safeJsonLdSerialize } from "../src/seo/core/schema.js";
import { buildRouteMetadata } from "../src/seo/core/metadata.js";
import { validateSeoPagePayload } from "../src/seo/core/contentValidator.js";
import { CATEGORY_TAXONOMY } from "../src/seo/config/taxonomy.config.js";
import { INDUSTRY_PAGES, SOLUTION_PAGES, SOURCING_PAGES } from "../src/seo/data/pillars.js";
import { KNOWLEDGE_ARTICLES } from "../src/seo/data/knowledge.js";

function flattenKeys(obj, prefix = "") {
  const out = [];
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      out.push(...flattenKeys(v, p));
    } else {
      out.push(p);
    }
  }
  return out;
}

test("all 6 languages have complete translation key parity and keep ltr layout direction", () => {
  assert.equal(LANGUAGES.length, 6);
  for (const l of LANGUAGES) {
    assert.equal(l.dir, "ltr", `language ${l.code} must preserve ltr layout`);
  }
  const enKeys = new Set(flattenKeys(TRANSLATIONS.en));
  for (const l of LANGUAGES) {
    const keys = new Set(flattenKeys(TRANSLATIONS[l.code]));
    const missing = [...enKeys].filter((k) => !keys.has(k));
    assert.deepEqual(missing, [], `missing keys in ${l.code}`);
  }
});

test("all 118 products and 28 brands have unique IDs and valid public images", () => {
  assert.ok(STATIC_PRODUCTS.length >= 118);
  const pIds = new Set();
  const pImgs = new Set();
  for (const p of STATIC_PRODUCTS) {
    assert.ok(p.static_id, `missing static_id for ${p.name}`);
    assert.ok(!pIds.has(p.static_id), `duplicate static_id ${p.static_id}`);
    pIds.add(p.static_id);
    assert.ok(p.image_path && !pImgs.has(p.image_path), `duplicate or empty image_path ${p.image_path} for ${p.static_id}`);
    pImgs.add(p.image_path);
    const rel = resolveProductImg(p.image_path).replace(/^\//, "");
    assert.ok(fs.existsSync(path.join("public", rel)), `missing product image public/${rel} for ${p.static_id}`);
  }
  assert.equal(pImgs.size, STATIC_PRODUCTS.length);

  assert.ok(STATIC_BRANDS.length >= 28);
  const bIds = new Set();
  for (const b of STATIC_BRANDS) {
    assert.ok(!bIds.has(b.id), `duplicate brand id ${b.id}`);
    bIds.add(b.id);
    const rel = resolveBrandLogo(b.logo_path)?.replace(/^\//, "");
    assert.ok(rel && fs.existsSync(path.join("public", rel)), `missing brand logo public/${rel} for ${b.name}`);
  }
});

test("sitemap.xml contains core pages and all catalog product URLs", () => {
  const xml = fs.readFileSync("public/sitemap.xml", "utf8");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(new Set(locs).size, locs.length, "duplicate URLs in sitemap.xml");
  for (const core of ["/", "/about", "/brands", "/products", "/contact"]) {
    assert.ok(locs.includes(`https://plumsnpearls.com${core}`), `missing ${core} in sitemap`);
  }
  for (const p of STATIC_PRODUCTS) {
    assert.ok(locs.includes(`https://plumsnpearls.com/product/${p.static_id}`), `missing product ${p.static_id}`);
  }
});

test("admin login portals are removed and public PHP endpoints remain read-only", () => {
  assert.equal(fs.existsSync("admin/login.php"), false);
  assert.equal(fs.existsSync("admin/dashboard.php"), false);
  assert.equal(fs.existsSync("admin/seo_panel.php"), false);
  assert.equal(fs.existsSync("api/auth.php"), false);
  assert.equal(fs.existsSync("api/upload.php"), false);
  assert.equal(fs.existsSync("api/reset_admin.php_not_use_anymore_until_reset"), false);
  assert.equal(fs.existsSync("mobile/src/screens/LoginScreen.tsx"), false);
  assert.equal(fs.existsSync("mobile/src/context/AuthContext.tsx"), false);
  assert.equal(fs.existsSync("api/config.example.php"), true);

  const productsPhp = fs.readFileSync("api/products.php", "utf8");
  assert.match(productsPhp, /if \(\$method !== 'GET'\)/);
  assert.match(productsPhp, /403/);

  const brandsPhp = fs.readFileSync("api/brands.php", "utf8");
  assert.match(brandsPhp, /if \(\$method !== 'GET'\)/);
  assert.match(brandsPhp, /403/);
});

test("front UI copy contains zero long em-dash characters", () => {
  const walk = (dir) => {
    const out = [];
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) out.push(...walk(full));
      else if (/\.(js|jsx|html)$/.test(ent.name)) out.push(full);
    }
    return out;
  };
  const uiFiles = ["index.html", ...walk("src")];
  for (const file of uiFiles) {
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const t = lines[i].trim();
      if (t.startsWith("//") || t.startsWith("/*") || t.startsWith("*")) continue;
      assert.ok(!lines[i].includes("\u2014"), `em-dash found in ${file}:${i + 1}`);
    }
  }
});

test("catch-all 404 route renders localized NotFoundPage with noindex", () => {
  const appSource = fs.readFileSync("src/App.jsx", "utf8");
  assert.match(appSource, /<Route\s+path="\*"\s+element=\{<NotFoundPage\s*\/>\}\s*\/>/);
  assert.ok(!appSource.includes("<Navigate"), "App.jsx should not redirect 404 routes to home");

  const notFoundSource = fs.readFileSync("src/pages/NotFoundPage.jsx", "utf8");
  assert.match(notFoundSource, /<SeoHead[\s\S]*\bnoindex\b/);
  assert.match(notFoundSource, /<h1\b/);
});

test("Product schema avoids fake Offer, unverified MPN, and composite Brand", () => {
  const familyItem = STATIC_PRODUCTS.find((p) => p.static_id === "s1");
  assert.equal(resolveSingleManufacturerName(familyItem), null);
  const famSchema = buildProductSchema(familyItem, "/product/s1", "https://plumsnpearls.com/prd/switches_sockets.jpg");
  assert.equal(famSchema.brand, undefined, "Multi-brand sourcing family must not emit composite @type Brand");
  assert.equal(famSchema.offers, undefined, "Quote-only family must not emit Offer without verified price");
  assert.equal(famSchema.mpn, undefined, "Internal PNP code must not impersonate OEM MPN");

  const singleItem = STATIC_PRODUCTS.find((p) => p.static_id === "s21");
  assert.equal(resolveSingleManufacturerName(singleItem), "JUNG");
  const singleSchema = buildProductSchema(singleItem, "/product/s21", "https://plumsnpearls.com/prd/switches_sockets.jpg");
  assert.deepEqual(singleSchema.brand, { "@type": "Brand", name: "JUNG" });
  assert.equal(singleSchema.offers, undefined, "Quote-only product must omit Offer when price is absent");

  const pricedDbItem = {
    id: 500,
    name: "Verified Test PLC",
    category: "Control",
    manufacturer_name: "Siemens",
    manufacturer_part_number: "6ES7214-1AG40-0XB0",
    quote_only: 0,
    price: 1450,
    currency: "AED",
    availability_status: "in_stock",
    description: "Verified priced unit.",
  };
  const pricedSchema = buildProductSchema(pricedDbItem, "/product/500", "https://plumsnpearls.com/prd/plc_knx_bus.jpg");
  assert.equal(pricedSchema.mpn, "6ES7214-1AG40-0XB0");
  assert.equal(pricedSchema.offers["@type"], "Offer");
  assert.equal(pricedSchema.offers.price, "1450.00");
  assert.equal(pricedSchema.offers.availability, "https://schema.org/InStock");
});

test("Multilingual metadata, JSON-LD XSS escaping, and robots.txt crawler protections hold", () => {
  const arMeta = buildRouteMetadata({
    title: "كتالوج الأجهزة | بلومز آند بيرلز",
    description: "توريد مكونات أتمتة المباني والمعدات الكهربائية من دبي في الإمارات والخليج.",
    basePath: "/products",
    lang: "ar",
  });
  assert.equal(arMeta.canonicalUrl, "https://plumsnpearls.com/ar/products");
  assert.equal(arMeta.ogLocale, "ar_AE");
  assert.ok(arMeta.alternates.some((a) => a.hreflang === "en" && a.href === "https://plumsnpearls.com/products"));
  assert.ok(arMeta.alternates.some((a) => a.hreflang === "ar" && a.href === "https://plumsnpearls.com/ar/products"));
  assert.ok(arMeta.alternates.some((a) => a.hreflang === "x-default" && a.href === "https://plumsnpearls.com/products"));

  const escaped = safeJsonLdSerialize({ test: "</script><script>alert(1)</script>" });
  assert.ok(!escaped.includes("</script>"));

  const claimCheck = validateSeoPagePayload({
    title: "Valid Sample Title For Automation Supplier",
    description: "Authorised wording must not include fabricated claims anywhere inside metadata.",
    canonicalUrl: "https://plumsnpearls.com/brands/abb",
    bodyText: "ABB Official Partner supplying hardware in Dubai",
  });
  assert.equal(claimCheck.ok, false);

  const robots = fs.readFileSync("public/robots.txt", "utf8");
  for (const bot of ["Googlebot", "Bingbot", "OAI-SearchBot", "Claude-SearchBot", "PerplexityBot", "Applebot"]) {
    const match = robots.match(new RegExp(`User-agent:\\s*${bot}[\\s\\S]*?(?=User-agent:|$)`, "i"))?.[0] || "";
    assert.ok(match.includes("Disallow: /admin/"), `${bot} block missing /admin/ disallow`);
    assert.ok(match.includes("Disallow: /api/"), `${bot} block missing /api/ disallow`);
  }
});

test("Taxonomy, pillar hubs, knowledge articles, and JSON manifests remain synchronized", () => {
  const manifest = JSON.parse(fs.readFileSync("public/catalog.manifest.json", "utf8"));
  const seoCfg = JSON.parse(fs.readFileSync("public/seo.config.json", "utf8"));
  assert.equal(manifest.products.length, STATIC_PRODUCTS.length);
  assert.equal(manifest.brands.length, STATIC_BRANDS.length);
  assert.equal(seoCfg.categories.length, CATEGORY_TAXONOMY.length);
  assert.equal(seoCfg.industries.length, INDUSTRY_PAGES.length);
  assert.equal(seoCfg.solutions.length, SOLUTION_PAGES.length);
  assert.equal(seoCfg.sourcing.length, SOURCING_PAGES.length);
  assert.equal(seoCfg.knowledge.length, KNOWLEDGE_ARTICLES.length);
});

test("AI visibility fixes: DB guard, Content-Signal, sitemap lastmod, Terms link, Markdown negotiation, Link header, WebMCP, and MCP Server Card", () => {
  const dbPhp = fs.readFileSync("api/db.php", "utf8");
  assert.match(dbPhp, /is_file\(__DIR__\s*\.\s*'\/config\.php'\)/);
  assert.match(dbPhp, /!defined\('DB_HOST'\)/);

  const robots = fs.readFileSync("public/robots.txt", "utf8");
  assert.match(robots, /Content-Signal:\s*search=yes,\s*ai-input=yes,\s*ai-train=no/);
  const robotsPhp = fs.readFileSync("seo/robots.php", "utf8");
  assert.match(robotsPhp, /Content-Signal:\s*\{\$contentSignal\}/);

  const seoCfg = JSON.parse(fs.readFileSync("public/seo.config.json", "utf8"));
  assert.match(String(seoCfg.pageLastMod?.["/"] || ""), /^\d{4}-\d{2}-\d{2}$/);
  assert.match(String(seoCfg.pageLastMod?.["/terms"] || ""), /^\d{4}-\d{2}-\d{2}$/);

  const sitemapSvc = fs.readFileSync("api/services/SitemapService.php", "utf8");
  assert.match(sitemapSvc, /renderIndex\(\?PDO \$db = null\)/);
  assert.match(sitemapSvc, /<lastmod>.*<\/lastmod>/);
  assert.match(sitemapSvc, /'\/terms'/);

  const appSrc = fs.readFileSync("src/App.jsx", "utf8");
  assert.match(appSrc, /TermsPage/);
  assert.match(appSrc, /"\/terms"/);

  const layoutSrc = fs.readFileSync("src/components/Layout.jsx", "utf8");
  assert.match(layoutSrc, /lp\("\/terms"\)/);
  const indexHtml = fs.readFileSync("index.html", "utf8");
  assert.match(indexHtml, /href="\/terms"/);

  const renderPhp = fs.readFileSync("seo/render.php", "utf8");
  assert.match(renderPhp, /wantsMarkdown/);
  assert.match(renderPhp, /text\/markdown; charset=utf-8/);
  assert.match(renderPhp, /buildLinkHeader/);
  assert.match(renderPhp, /Vary: Accept/);

  const webmcpSrc = fs.readFileSync("src/seo/core/webmcp.js", "utf8");
  assert.match(webmcpSrc, /document\.modelContext/);
  assert.match(webmcpSrc, /navigator\?\.modelContext/);
  assert.match(webmcpSrc, /registerTool/);
  assert.match(webmcpSrc, /search_product_catalog/);
  const rfqSrc = fs.readFileSync("src/components/RfqSection.jsx", "utf8");
  assert.match(rfqSrc, /toolname="prepare_rfq_inquiry"/);

  assert.equal(fs.existsSync("api/mcp.php"), true);
  assert.equal(fs.existsSync("public/.well-known/mcp/server-card.json"), true);
  const serverCard = JSON.parse(fs.readFileSync("public/.well-known/mcp/server-card.json", "utf8"));
  assert.equal(serverCard.endpoint, "https://plumsnpearls.com/api/mcp.php");
  assert.ok(Array.isArray(serverCard.capabilities?.tools));
  assert.ok(serverCard.capabilities.tools.includes("search_product_catalog"));

  const seoSvc = fs.readFileSync("api/services/SeoService.php", "utf8");
  assert.match(seoSvc, /localBusinessNode/);
  assert.match(seoSvc, /renderJsonLdScripts/);
  assert.ok(!renderPhp.includes('style="'), "seo/render.php should avoid inline style attributes");

  const metaDescMatch = indexHtml.match(/name="description"\s+content="([^"]+)"/i);
  assert.ok(metaDescMatch, "index.html missing meta description");
  const decodedDesc = metaDescMatch[1].replace(/&amp;/g, "&");
  assert.ok(decodedDesc.length >= 120 && decodedDesc.length <= 160, `Meta description length ${decodedDesc.length} outside 120-160`);

  const manifest = JSON.parse(fs.readFileSync("public/catalog.manifest.json", "utf8"));
  const indexableBrands = manifest.brands.filter((b) => b.indexable);
  const nonIndexableBrands = manifest.brands.filter((b) => !b.indexable);
  assert.ok(indexableBrands.length > 0 && nonIndexableBrands.length > 0, "Brand indexability gate should separate SKU-backed and zero-SKU brands");
  assert.ok(manifest.brands.every((b) => typeof b.ar_specialty === "string" && b.ar_specialty.length > 0));
  const brandPageSrc = fs.readFileSync("src/pages/BrandDetailPage.jsx", "utf8");
  assert.match(brandPageSrc, /noindex=\{matchedProducts\.length === 0\}/);

  // Security, resilience, and lean audit checks
  const productsPhp = fs.readFileSync("api/products.php", "utf8");
  assert.match(productsPhp, /CatalogService::getUnifiedProducts/);
  assert.match(productsPhp, /try\s*\{[\s\S]*getDB\(\)/);
  const brandsPhp = fs.readFileSync("api/brands.php", "utf8");
  assert.match(brandsPhp, /CatalogService::getUnifiedBrands/);
  assert.match(brandsPhp, /try\s*\{[\s\S]*getDB\(\)/);
  const workerPhp = fs.readFileSync("seo/worker.php", "utf8");
  assert.match(workerPhp, /is_file\(__DIR__\s*\.\s*'\/\.\.\/api\/config\.php'\)/);
  const catalogSvc = fs.readFileSync("api/services/CatalogService.php", "utf8");
  assert.match(catalogSvc, /allowedTables/);
  const htaccess = fs.readFileSync("public/.htaccess", "utf8");
  assert.match(htaccess, /Content-Security-Policy/);
  assert.match(htaccess, /object-src 'none'/);
  assert.match(seoSvc, /function fitTitle/);
  assert.match(seoSvc, /function fitDescription/);
  assert.equal(fs.existsSync("src/seo/core/keywords.js"), false);
  assert.equal(fs.existsSync("run.bat"), false);

  // Verified Google Maps sameAs & GBP hours parity
  assert.ok(Array.isArray(seoCfg.site?.sameAs) && seoCfg.site.sameAs.length >= 1, "sameAs must contain verified Google Maps profile");
  assert.ok(seoCfg.site.sameAs.every((u) => !String(u).includes("authuser=")), "sameAs URL must not include personal authuser param");
  assert.ok(!seoSvc.includes("09:00 - 18:00"), "SeoService.php contact HTML should match verified 10:00 - 18:00 GBP hours");
  assert.match(sitemapSvc, /'\/ar\/industries'/);
  assert.match(sitemapSvc, /'\/ar\/solutions'/);
});

