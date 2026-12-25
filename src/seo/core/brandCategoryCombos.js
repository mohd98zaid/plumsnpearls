import { CATEGORY_TAXONOMY } from "../config/taxonomy.config.js";

function fitText(str, max) {
  const clean = String(str || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const sp = cut.lastIndexOf(" ");
  return `${(sp > max * 0.6 ? cut.slice(0, sp) : cut).trimEnd()}...`;
}

/**
 * Generates strictly quality-gated Brand x Category supplier pages
 * solely from genuine supplied catalog relationships:
 *  - Product must match the category via strict dbCategories membership.
 *  - Product must reference the brand in brandRefs or name.
 *  - At least 2 matching products AND at least 1 exact brand-named SKU.
 *  - Identical (brand, product set) duplicates are removed so no near-duplicate pages exist.
 */
export function buildBrandCategoryCombos(brands = [], products = [], categories = CATEGORY_TAXONOMY) {
  const candidates = [];

  for (const b of brands) {
    const bName = String(b?.name || "").trim();
    const bSlug = String(b?.slug || "").trim().toLowerCase();
    if (!bName || !bSlug) continue;
    const bLower = bName.toLowerCase();

    for (const cat of categories) {
      const cSlug = String(cat?.slug || "").trim().toLowerCase();
      const allowedDb = new Set((cat?.dbCategories || []).map((c) => String(c).toLowerCase()));
      if (!cSlug || allowedDb.size === 0) continue;

      const matched = products.filter((p) => {
        if (!allowedDb.has(String(p?.category || "").toLowerCase())) return false;
        const refs = String(p?.brandRefs || "").toLowerCase();
        const name = String(p?.name || "").toLowerCase();
        return refs.includes(bLower) || name.includes(bLower);
      });

      const hasExactBrandSku = matched.some((p) => String(p?.name || "").toLowerCase().includes(bLower));
      if (matched.length < 2 || !hasExactBrandSku) continue;

      const productIds = matched
        .map((p) => String(p.static_id || p.id || ""))
        .filter(Boolean);
      const uniqueIds = Array.from(new Set(productIds));
      if (uniqueIds.length < 2) continue;

      const rawTitle = `${bName} ${cat.name} Supplier Dubai | Plums & Pearls`;
      const title = rawTitle.length <= 60 ? rawTitle : fitText(`${bName} ${cat.name} UAE | Plums & Pearls`, 60);
      const arTitle = `توريد ${bName} - ${cat.arName || cat.name} في دبي | Plums & Pearls`;
      const description = fitText(
        `Source ${uniqueIds.length} ${bName} ${cat.name} lines from Deira, Dubai across UAE & GCC. Request BOQ pricing or unlisted ${bName} part numbers.`,
        158
      );
      const arDescription = fitText(
        `توريد ${uniqueIds.length} منتجات من ${bName} ضمن فئة ${cat.arName || cat.name} عبر مكتب دبي إلى الإمارات والخليج. اطلب تسعير BOQ أو أرقام القطع غير المدرجة.`,
        158
      );

      candidates.push({
        brandSlug: bSlug,
        brandName: bName,
        brandDomain: b.domain || "",
        brandOrigin: b.origin || "",
        categorySlug: cSlug,
        categoryName: cat.name,
        categoryArName: cat.arName || cat.name,
        path: `/brands/${bSlug}/${cSlug}`,
        title,
        arTitle,
        description,
        arDescription,
        productIds: uniqueIds,
        productCount: uniqueIds.length,
        _sig: `${bSlug}:${uniqueIds.slice().sort().join(",")}`,
      });
    }
  }

  candidates.sort((a, b) => b.productCount - a.productCount || a.path.localeCompare(b.path));
  const seenSets = new Set();
  const dedup = [];
  for (const item of candidates) {
    if (seenSets.has(item._sig)) continue;
    seenSets.add(item._sig);
    const { _sig, ...clean } = item;
    dedup.push(clean);
  }
  return dedup;
}

export function findBrandCategoryCombo(combos, brandSlug, catSlug) {
  const b = String(brandSlug || "").toLowerCase();
  const c = String(catSlug || "").toLowerCase();
  return combos.find((x) => x.brandSlug === b && x.categorySlug === c) || null;
}
