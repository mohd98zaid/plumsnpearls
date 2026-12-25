import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, ExternalLink, Globe, MessageCircle, Package } from "lucide-react";
import {
  CONTACT,
  STATIC_BRANDS,
  STATIC_PRODUCTS,
  fetchBrands,
  fetchProducts,
  resolveBrandLogo,
} from "../catalog.js";
import { ProductCard } from "../components/Cards.jsx";
import SeoHead from "../components/SeoHead.jsx";
import { Breadcrumbs } from "../seo/components/Breadcrumbs.jsx";
import { buildLocalizedPath } from "../seo/config/languages.config.js";
import { CATEGORY_TAXONOMY } from "../seo/config/taxonomy.config.js";
import { buildBrandCategoryCombos } from "../seo/core/brandCategoryCombos.js";
import { buildBreadcrumbSchema, buildCollectionSchema, wrapGraph } from "../seo/core/schema.js";
import { trackSeoEvent } from "../seo/core/analytics.js";
import { useBoq } from "../context/BoqContext.jsx";
import { useLang } from "../context/LanguageContext.jsx";
import { NotFoundPage } from "./NotFoundPage.jsx";

export function BrandDetailPage() {
  const { slug } = useParams();
  const { t, tDomain, tOrigin, tCategoryHub, tBrandSpecialty, lang } = useLang();
  const { addItem, setDrawerOpen } = useBoq();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const lp = (p) => buildLocalizedPath(p, effectiveLang);

  const [brands, setBrands] = useState(STATIC_BRANDS);
  const [products, setProducts] = useState(STATIC_PRODUCTS);

  useEffect(() => {
    fetchBrands().then(setBrands);
    fetchProducts().then(setProducts);
  }, []);

  const brand = brands.find(
    (b) =>
      String(b.slug || "").toLowerCase() === String(slug || "").toLowerCase() ||
      b.name.toLowerCase() === String(slug || "").toLowerCase()
  );

  useEffect(() => {
    if (brand) {
      trackSeoEvent("view_brand", { brand: brand.name, slug: brand.slug });
    }
  }, [brand?.name, brand?.slug]);

  if (!brand) {
    return <NotFoundPage />;
  }

  const matchedProducts = products.filter(
    (p) =>
      String(p.brandRefs || "").toLowerCase().includes(brand.name.toLowerCase()) ||
      String(p.name || "").toLowerCase().includes(brand.name.toLowerCase())
  );

  const matchedCategories = CATEGORY_TAXONOMY.filter((cat) =>
    matchedProducts.some((p) => (cat.dbCategories || []).includes(p.category))
  ).slice(0, 6);

  const brandCombos = buildBrandCategoryCombos([brand], products);

  const brandPath = `/brands/${brand.slug}`;
  const logoSrc = resolveBrandLogo(brand.logo_path);
  const isItBrand = brand.domain === "IT & Networking";
  const rawTitle =
    brand.seo_title ||
    (effectiveLang === "ar"
      ? `توريد ${brand.name} في الإمارات | بلومز آند بيرلز`
      : `${brand.name} Supplier UAE | Plums & Pearls`);
  const title = rawTitle.length > 60 ? `${brand.name} UAE | Plums & Pearls`.slice(0, 60) : rawTitle;
  const rawDesc =
    brand.seo_description ||
    `${brand.name} (${brand.domain || "OEM"}): ${brand.specialty} BOQ supply from Dubai across UAE & GCC.`;
  const description = rawDesc.length > 158 ? `${rawDesc.slice(0, 155).trimEnd()}...` : rawDesc;

  const jsonLd = wrapGraph([
    buildCollectionSchema({
      urlPath: lp(brandPath),
      name: title,
      description,
      aboutBrand: brand,
      items: matchedProducts.map((p) => ({
        name: p.name,
        urlPath: lp(`/product/${p.static_id || p.id}`),
      })),
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: lp("/") },
      { name: "Brands", path: lp("/brands") },
      { name: brand.name, path: lp(brandPath) },
    ]),
  ]);

  return (
    <>
      <SeoHead
        title={title}
        description={description}
        path={brandPath}
        lang={effectiveLang}
        noindex={matchedProducts.length === 0}
        hasArabicTranslation={matchedProducts.length > 0}
        jsonLd={jsonLd}
      />

      <section className="bg-arch-grid border-b border-stone-200/80 py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <Breadcrumbs
            lang={effectiveLang}
            items={[
              { label: t("pages.brandsCrumb"), to: "/brands" },
              { label: brand.name },
            ]}
          />

          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="flex h-32 items-center justify-center rounded-3xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-3">
              {logoSrc ? (
                <img
                  src={logoSrc}
                  alt={`${brand.name} logo`}
                  width={180}
                  height={64}
                  className="max-h-20 w-auto object-contain"
                />
              ) : (
                <span className="font-display text-2xl font-bold text-[#16121d]">{brand.name}</span>
              )}
            </div>

            <div className="lg:col-span-9">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-full bg-[#5b1d48]/10 px-3 py-1 text-[#5b1d48]">
                  {brand.domain ? tDomain(brand.domain) : t("brands.oemPartner")}
                </span>
                {brand.origin && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-1 text-stone-700">
                    <Globe className="h-3.5 w-3.5 text-[#b9893e]" />
                    {tOrigin(brand.origin)}
                  </span>
                )}
              </div>

              <h1 className="mt-3 text-2xl font-bold text-[#16121d] sm:text-4xl">
                {isItBrand
                  ? t("brandDetail.itSupplyHeading", { name: brand.name })
                  : t("brandDetail.hardwareSupplyHeading", { name: brand.name })}
              </h1>

              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-stone-600 sm:text-base">
                {tBrandSpecialty(brand)} {t("brandDetail.supplyLeadSuffix")}
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    addItem({ key: `brand-${brand.slug}`, name: `${brand.name} ${t("brands.inquirySuffix")}`, code: brand.domain });
                    setDrawerOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#16121d] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#5b1d48]"
                >
                  <Package className="h-4 w-4" />
                  {t("brandDetail.requestBoq", { name: brand.name })}
                </button>
                <a
                  href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
                    `Hello Plums & Pearls, I would like availability and quotation for ${brand.name} hardware.`
                  )}`}
                  target="_blank"
                  rel="noopener"
                  onClick={() => trackSeoEvent("click_whatsapp", { brand: brand.name })}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t("brandDetail.whatsappDesk")}
                </a>
                {brand.website_url && /^https?:\/\//i.test(brand.website_url) && (
                  <a
                    href={brand.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 hover:border-[#5b1d48]"
                  >
                    {t("brandDetail.officialSite")} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-9 sm:py-12">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#16121d] sm:text-2xl">
                {t("brandDetail.catalogTitle", { name: brand.name, count: matchedProducts.length })}
              </h2>
              <p className="mt-1 text-xs text-stone-500 sm:text-sm">
                {t("brandDetail.unlistedPrefix", { name: brand.name })}{" "}
                <Link to={lp("/sourcing")} className="font-semibold text-[#5b1d48] underline">
                  {t("brandDetail.onRequestLink")}
                </Link>
                .
              </p>
            </div>
            <Link to={lp("/brands")} className="inline-flex items-center gap-1 text-xs font-bold text-[#5b1d48] hover:underline">
              {t("brandDetail.allBrands", { count: brands.length })} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {matchedProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {matchedProducts.map((p) => (
                <ProductCard key={p.id || p.static_id || p.name} product={p} compact />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-stone-200 bg-[#faf9f6] p-8 text-center">
              <p className="text-sm font-semibold text-[#16121d]">
                {t("brandDetail.directQuoteNote", { name: brand.name })}
              </p>
              <Link
                to={lp("/contact")}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#5b1d48] px-6 py-2.5 text-xs font-bold text-white"
              >
                {t("brandDetail.submitRfq")}
              </Link>
            </div>
          )}

          {matchedCategories.length > 0 && (
            <div className="mt-10 border-t border-stone-200 pt-7">
              <h2 className="text-base font-bold text-[#16121d]">{t("brandDetail.relatedCategories")}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {matchedCategories.map((c) => (
                  <Link
                    key={c.slug}
                    to={lp(`/categories/${c.slug}`)}
                    className="rounded-full border border-stone-200 bg-[#faf9f6] px-4 py-1.5 text-xs font-semibold text-[#16121d] hover:border-[#5b1d48] hover:text-[#5b1d48]"
                  >
                    {tCategoryHub(c.slug, c.name)}
                  </Link>
                ))}
              </div>
              {brandCombos.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {brandCombos.map((bc) => (
                    <Link
                      key={bc.path}
                      to={lp(bc.path)}
                      className="rounded-full border border-[#5b1d48]/25 bg-[#faf9f6] px-4 py-1.5 text-xs font-semibold text-[#5b1d48] hover:bg-[#5b1d48] hover:text-white"
                    >
                      {brand.name} · {tCategoryHub(bc.categorySlug, bc.categoryName)} ({bc.productCount})
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
