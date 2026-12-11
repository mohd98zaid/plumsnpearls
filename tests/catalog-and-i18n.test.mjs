import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { LANGUAGES, TRANSLATIONS } from "../src/data/translations.js";
import { STATIC_BRANDS, STATIC_PRODUCTS, resolveBrandLogo, resolveProductImg } from "../src/catalog.js";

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
  for (const p of STATIC_PRODUCTS) {
    assert.ok(p.static_id, `missing static_id for ${p.name}`);
    assert.ok(!pIds.has(p.static_id), `duplicate static_id ${p.static_id}`);
    pIds.add(p.static_id);
    const rel = resolveProductImg(p.image_path).replace(/^\//, "");
    assert.ok(fs.existsSync(path.join("public", rel)), `missing product image public/${rel} for ${p.static_id}`);
  }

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

test("PHP security regressions remain closed", () => {
  assert.equal(fs.existsSync("api/reset_admin.php_not_use_anymore_until_reset"), false);
  assert.equal(fs.existsSync("api/config.example.php"), true);

  const dbPhp = fs.readFileSync("api/db.php", "utf8");
  assert.match(dbPhp, /HTTP_X_CSRF_TOKEN/);
  assert.match(dbPhp, /isLoginThrottled/);

  const loginPhp = fs.readFileSync("admin/login.php", "utf8");
  assert.match(loginPhp, /session_regenerate_id\(true\)/);

  const dashPhp = fs.readFileSync("admin/dashboard.php", "utf8");
  assert.ok(!dashPhp.includes("addslashes("), "unsafe inline JS addslashes found in admin/dashboard.php");
  assert.match(dashPhp, /data-description/);
});
