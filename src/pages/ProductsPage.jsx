import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { CONTACT, STATIC_BRANDS, STATIC_PRODUCTS, fetchProducts } from "../catalog.js";
import { ProductCard } from "../components/Cards.jsx";
import { OnRequestSection } from "../components/OnRequestSection.jsx";
import SeoHead from "../components/SeoHead.jsx";
import { buildLocalizedPath } from "../seo/config/languages.config.js";
import { CATEGORY_TAXONOMY } from "../seo/config/taxonomy.config.js";
import { trackSeoEvent } from "../seo/core/analytics.js";
import { useBoq } from "../context/BoqContext.jsx";
import { useLang } from "../context/LanguageContext.jsx";

const PAGE_SIZE = 24;

export function ProductsPage() {
  const { requestProduct } = useBoq();
  const { t, tCat, tCategoryHub, tProductName, tProductDesc, lang } = useLang();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const lp = (p) => buildLocalizedPath(p, effectiveLang);
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState(STATIC_PRODUCTS);
  const [category, setCategory] = useState(() => searchParams.get("category") || "All");
  const [brandFilter, setBrandFilter] = useState("All");
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetchProducts().then(setProducts);
  }, []);

  useEffect(() => {
    const catParam = searchParams.get("category");
    const qParam = searchParams.get("q");
    if (catParam) setCategory(catParam);
    if (qParam !== null) setQuery(qParam);
  }, [searchParams]);

  const categories = [
    "All",
    ...Array.from(new Set(products.map((p) => p.category).filter(Boolean))).sort(),
  ];
  const brandOptions = ["All", ...STATIC_BRANDS.map((b) => b.name)];
  const activeCat = categories.includes(category) ? category : "All";
  const q = query.trim().toLowerCase();

  const filtered = products.filter((p) => {
    const catOk = activeCat === "All" || p.category === activeCat;
    const brandOk =
      brandFilter === "All" ||
      (p.brandRefs || "").toLowerCase().includes(brandFilter.toLowerCase());
    const textOk =
      !q ||
      p.name.toLowerCase().includes(q) ||
      tProductName(p).toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.code || "").toLowerCase().includes(q) ||
      (p.brandRefs || "").toLowerCase().includes(q) ||
      (p.protocols || "").toLowerCase().includes(q) ||
      (p.description || "").toLowerCase().includes(q) ||
      tProductDesc(p).toLowerCase().includes(q);
    return catOk && brandOk && textOk;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const displayed = showAll
    ? filtered
    : filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const changePage = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  const hasFacetFilter = activeCat !== "All" || brandFilter !== "All" || Boolean(q);
  const catalogTitle =
    effectiveLang === "ar"
      ? `كتالوج معدات الأتمتة والكهرباء (${products.length}+ منتج) | بلومز آند بيرلز دبي`
      : activeCat !== "All"
        ? `${activeCat} Hardware Catalog | Plums & Pearls Dubai`
        : `Automation, PLC & Switchgear Catalog (${products.length}+ Items) | Dubai`;

  const catalogJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `https://plumsnpearls.com${lp("/products")}#webpage`,
        url: `https://plumsnpearls.com${lp("/products")}`,
        name: catalogTitle,
        isPartOf: { "@id": "https://plumsnpearls.com/#website" },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: filtered.length,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `https://plumsnpearls.com${lp("/")}` },
          { "@type": "ListItem", position: 2, name: "Products", item: `https://plumsnpearls.com${lp("/products")}` },
        ],
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={catalogTitle}
        description={`Search ${products.length}+ KNX automation modules, industrial PLCs, sensors, modular switchgear, DIN power supplies, and IT hardware on request in Dubai.`}
        path="/products"
        lang={effectiveLang}
        noindex={hasFacetFilter}
        jsonLd={catalogJsonLd}
      />
      <section className="bg-arch-grid border-b border-stone-200/80 py-6 sm:py-9">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-stone-500">
            <Link to={lp("/")} className="hover:text-[#5b1d48]">{t("nav.home")}</Link>
            <span>/</span>
            <span className="font-semibold text-[#5b1d48]">{t("pages.productsCrumb")}</span>
          </div>
          <h1 className="max-w-3xl text-2xl font-bold text-[#16121d] sm:text-4xl">
            {t("pages.productsTitle", { count: products.length })}
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-stone-600 sm:text-sm">
            {t("pages.productsLead")}
          </p>
          <div className="no-scrollbar mt-4 flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {CATEGORY_TAXONOMY.slice(0, 8).map((c) => (
              <Link
                key={c.slug}
                to={lp(`/categories/${c.slug}`)}
                className="shrink-0 whitespace-nowrap rounded-full border border-stone-200 bg-white px-3 py-1 text-[11px] font-semibold text-[#5b1d48] hover:border-[#5b1d48]"
              >
                {tCategoryHub(c.slug, c.name)}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-5 sm:py-9">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="mb-4 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0" role="tablist">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCat === cat}
                  onClick={() => {
                    setCategory(cat);
                    setPage(1);
                  }}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition sm:px-3.5 sm:py-1.5 ${
                    activeCat === cat
                      ? "bg-[#16121d] text-white"
                      : "border border-stone-200 bg-[#faf9f6] text-stone-600 hover:border-[#5b1d48] hover:text-[#5b1d48]"
                  }`}
                >
                  {tCat(cat)}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:w-auto">
              <select
                aria-label={t("catalog.allOemBrands")}
                value={brandFilter}
                onChange={(e) => {
                  setBrandFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-full border border-stone-200 bg-[#faf9f6] px-3 py-2 text-xs font-medium text-[#16121d] outline-none focus:border-[#5b1d48] sm:w-44 sm:text-sm"
              >
                {brandOptions.map((b) => (
                  <option key={b} value={b}>
                    {b === "All" ? t("catalog.allOemBrands") : b}
                  </option>
                ))}
              </select>

              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder={t("catalog.searchPlaceholder")}
                  className="w-full rounded-full border border-stone-200 bg-[#faf9f6] py-2 pl-8 pr-3 text-xs text-[#16121d] outline-none focus:border-[#5b1d48] focus:bg-white sm:py-2 sm:pl-9 sm:text-sm"
                />
              </div>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-stone-500 sm:text-xs">
              {t("catalog.showingLine", { shown: displayed.length, filtered: filtered.length, total: products.length })}
            </p>
            {filtered.length > PAGE_SIZE && (
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                className="text-xs font-semibold text-[#5b1d48] underline hover:text-[#16121d]"
              >
                {showAll
                  ? t("catalog.paginatePage", { size: PAGE_SIZE })
                  : t("catalog.viewAllAtOnce", { count: filtered.length })}
              </button>
            )}
          </div>

          {displayed.length ? (
            <>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                {displayed.map((p) => (
                  <ProductCard key={p.id || p.static_id || p.name} product={p} compact />
                ))}
              </div>

              {q && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#5b1d48]/20 bg-[#faf9f6] px-4 py-3.5 sm:px-5">
                  <p className="text-xs font-medium text-stone-700 sm:text-sm">
                    {t("catalog.searchRequestPrompt", { query: query.trim() })}
                  </p>
                  <button
                    type="button"
                    onClick={() => requestProduct(query.trim())}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#5b1d48] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#461537]"
                  >
                    {t("catalog.requestCta", { query: query.trim() })}
                  </button>
                </div>
              )}

              {!showAll && totalPages > 1 && (
                <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={safePage === 1}
                    onClick={() => changePage(safePage - 1)}
                    className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-stone-700 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    {t("catalog.prev")}
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
                    <button
                      key={pNum}
                      type="button"
                      onClick={() => changePage(pNum)}
                      className={`h-9 min-w-[36px] rounded-full px-3 font-mono text-xs font-bold transition ${
                        pNum === safePage
                          ? "bg-[#16121d] text-white"
                          : "border border-stone-200 bg-white text-stone-700 hover:border-[#5b1d48]"
                      }`}
                    >
                      {pNum}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={safePage === totalPages}
                    onClick={() => changePage(safePage + 1)}
                    className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-stone-700 disabled:opacity-40"
                  >
                    {t("catalog.next")}
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-3xl border border-stone-200 bg-[#faf9f6] p-10 text-center">
              <h3 className="text-lg font-bold text-[#16121d]">{t("catalog.noMatchTitle")}</h3>
              <p className="mt-2 text-sm text-stone-600">
                {q ? t("catalog.searchRequestPrompt", { query: query.trim() }) : t("catalog.noMatchDesc")}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                {q && (
                  <button
                    type="button"
                    onClick={() => requestProduct(query.trim())}
                    className="inline-flex rounded-full bg-[#5b1d48] px-6 py-2.5 text-xs font-bold text-white transition hover:bg-[#461537]"
                  >
                    {t("catalog.requestCta", { query: query.trim() })}
                  </button>
                )}
                <a
                  href={`https://wa.me/${CONTACT.whatsappNumber}`}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex rounded-full bg-[#16121d] px-6 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600"
                >
                  {t("catalog.whatsappDeskCta")}
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      <OnRequestSection compact />
    </>
  );
}
