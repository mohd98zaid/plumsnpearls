import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Info, MessageCircle, PackageSearch } from "lucide-react";
import {
  CONTACT,
  STATIC_BRANDS,
  STATIC_PRODUCTS,
  fetchBrands,
  fetchProducts,
  resolveBrandLogo,
} from "../catalog.js";
import { ProductCard } from "../components/Cards.jsx";
import { OnRequestSection } from "../components/OnRequestSection.jsx";
import SeoHead from "../components/SeoHead.jsx";
import { Breadcrumbs } from "../seo/components/Breadcrumbs.jsx";
import { buildLocalizedPath } from "../seo/config/languages.config.js";
import { getCategoryBySlug } from "../seo/config/taxonomy.config.js";
import {
  buildBrandCategoryCombos,
  findBrandCategoryCombo,
} from "../seo/core/brandCategoryCombos.js";
import { buildBreadcrumbSchema, buildCollectionSchema, wrapGraph } from "../seo/core/schema.js";
import { useLang } from "../context/LanguageContext.jsx";
import { NotFoundPage } from "./NotFoundPage.jsx";

export function BrandCategoryPage() {
  const { slug, catSlug } = useParams();
  const { t, tOrigin, tCategoryHub, lang } = useLang();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const lp = (p) => buildLocalizedPath(p, effectiveLang);

  const [brands, setBrands] = useState(STATIC_BRANDS);
  const [products, setProducts] = useState(STATIC_PRODUCTS);

  useEffect(() => {
    fetchBrands().then(setBrands);
    fetchProducts().then(setProducts);
  }, []);

  const combos = useMemo(() => buildBrandCategoryCombos(brands, products), [brands, products]);
  const combo = useMemo(
    () => findBrandCategoryCombo(combos, slug, catSlug),
    [combos, slug, catSlug]
  );

  if (!combo) {
    return <NotFoundPage />;
  }

  const brand = brands.find((b) => String(b.slug || "").toLowerCase() === combo.brandSlug);
  const category = getCategoryBySlug(combo.categorySlug);
  const idSet = new Set(combo.productIds);
  const matchedProducts = products.filter((p) => idSet.has(String(p.static_id || p.id || "")));
  const siblingCombos = combos.filter((c) => c.brandSlug === combo.brandSlug && c.categorySlug !== combo.categorySlug);

  const logoSrc = brand ? resolveBrandLogo(brand.logo_path) : null;
  const catLabel = tCategoryHub(combo.categorySlug, combo.categoryName);
  const pageTitle = effectiveLang === "ar" ? combo.arTitle : combo.title;
  const pageDesc = effectiveLang === "ar" ? combo.arDescription : combo.description;
  const heading =
    effectiveLang === "ar"
      ? `${combo.brandName} · ${catLabel}`
      : `${combo.brandName} ${combo.categoryName}`;

  const jsonLd = wrapGraph([
    buildCollectionSchema({
      urlPath: lp(combo.path),
      name: pageTitle,
      description: pageDesc,
      aboutBrand: brand || { name: combo.brandName },
      items: matchedProducts.map((p) => ({
        name: p.name,
        urlPath: lp(`/product/${p.static_id || p.id}`),
      })),
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: lp("/") },
      { name: "Brands", path: lp("/brands") },
      { name: combo.brandName, path: lp(`/brands/${combo.brandSlug}`) },
      { name: catLabel, path: lp(combo.path) },
    ]),
  ]);

  return (
    <>
      <SeoHead
        title={pageTitle}
        description={pageDesc}
        path={combo.path}
        lang={effectiveLang}
        jsonLd={jsonLd}
      />

      <section className="bg-arch-grid border-b border-stone-200/80 py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <Breadcrumbs
            lang={effectiveLang}
            items={[
              { label: t("pages.brandsCrumb"), to: "/brands" },
              { label: combo.brandName, to: `/brands/${combo.brandSlug}` },
              { label: catLabel },
            ]}
          />

          <div className="grid items-center gap-6 lg:grid-cols-12">
            {logoSrc && (
              <div className="flex h-24 items-center justify-center rounded-2xl border border-stone-200 bg-white p-4 shadow-xs lg:col-span-3">
                <img
                  src={logoSrc}
                  alt={`${combo.brandName} logo`}
                  width={180}
                  height={64}
                  className="max-h-14 w-auto max-w-full object-contain"
                />
              </div>
            )}

            <div className={logoSrc ? "lg:col-span-9" : "lg:col-span-12"}>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5b1d48]">
                <span>{combo.brandOrigin ? tOrigin(combo.brandOrigin) : "OEM Supply"}</span>
                <span>·</span>
                <span>{matchedProducts.length} Catalog Lines</span>
              </div>
              <h1 className="mt-1.5 text-2xl font-bold text-[#16121d] sm:text-4xl">{heading}</h1>
              <p className="mt-2 max-w-3xl text-xs leading-relaxed text-stone-600 sm:text-sm">
                {effectiveLang === "ar"
                  ? `توريد مكونات ${combo.brandName} الأصلية ضمن فئة ${catLabel} من ديرة، دبي إلى الإمارات والخليج عبر مكتب المشتريات لقطاع الأعمال.`
                  : `Independent B2B sourcing and wholesale BOQ supply for ${combo.brandName} ${combo.categoryName} components from Deira, Dubai across the UAE, Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, and Jordan.`}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
                    `Hello Plums & Pearls, I would like a quote for ${combo.brandName} ${combo.categoryName} components.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t("brandDetail.whatsappDesk")}
                </a>
                <a
                  href="#on-request"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#5b1d48]/30 bg-white px-5 py-2.5 text-xs font-bold text-[#5b1d48] hover:border-[#5b1d48] hover:bg-[#5b1d48] hover:text-white"
                >
                  <PackageSearch className="h-4 w-4" />
                  {effectiveLang === "ar" ? `اطلب قطعة ${combo.brandName}` : `Request Unlisted ${combo.brandName} Part`}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-9 sm:py-12">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-stone-700 sm:text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#b9893e]" />
            <span>
              {effectiveLang === "ar"
                ? `تعمل Plums and Pearls FZE LLC كمكتب توريد مستقل متعدد العلامات في دبي ولا تدّعي صفة موزع حصري لـ ${combo.brandName}.`
                : `Plums and Pearls FZE LLC operates as an independent multi-brand sourcing desk in Dubai (not an authorized or exclusive ${combo.brandName} distributor). Quotations and lead times are confirmed per RFQ.`}
            </span>
          </div>

          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-lg font-bold text-[#16121d] sm:text-2xl">
              {matchedProducts.length} {combo.brandName} {catLabel} Items
            </h2>
            <div className="flex flex-wrap gap-3 text-xs font-bold text-[#5b1d48]">
              <Link to={lp(`/brands/${combo.brandSlug}`)} className="inline-flex items-center gap-1 hover:underline">
                All {combo.brandName} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              {category && (
                <Link to={lp(`/categories/${combo.categorySlug}`)} className="inline-flex items-center gap-1 hover:underline">
                  All {catLabel} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {matchedProducts.map((p) => (
              <ProductCard key={p.id || p.static_id || p.name} product={p} compact />
            ))}
          </div>

          {siblingCombos.length > 0 && (
            <div className="mt-10 border-t border-stone-200 pt-7">
              <h2 className="text-base font-bold text-[#16121d]">
                More {combo.brandName} Supply Categories
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {siblingCombos.map((s) => (
                  <Link
                    key={s.path}
                    to={lp(s.path)}
                    className="rounded-full border border-stone-200 bg-[#faf9f6] px-4 py-1.5 text-xs font-semibold text-[#16121d] hover:border-[#5b1d48] hover:text-[#5b1d48]"
                  >
                    {combo.brandName} · {tCategoryHub(s.categorySlug, s.categoryName)} ({s.productCount})
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <OnRequestSection compact />
    </>
  );
}
