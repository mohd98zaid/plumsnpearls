import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MessageCircle, Search } from "lucide-react";
import { CONTACT, STATIC_BRANDS, fetchBrands } from "../catalog.js";
import { BrandDirectoryCard } from "../components/Cards.jsx";
import SeoHead from "../components/SeoHead.jsx";
import { buildLocalizedPath } from "../seo/config/languages.config.js";
import { useLang } from "../context/LanguageContext.jsx";
import { useIsMobile } from "../hooks/useIsMobile.js";

export function BrandsPage() {
  const { t, tDomain, tOrigin, tBrandSpecialty, lang } = useLang();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const lp = (p) => buildLocalizedPath(p, effectiveLang);
  const isMobile = useIsMobile();
  const [searchParams] = useSearchParams();
  const [brands, setBrands] = useState(STATIC_BRANDS);
  const [domain, setDomain] = useState("All");
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetchBrands().then(setBrands);
  }, []);

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam !== null) setQuery(qParam);
  }, [searchParams]);

  const domains = ["All", ...Array.from(new Set(brands.map((b) => b.domain).filter(Boolean)))];
  const q = query.trim().toLowerCase();
  const filtered = brands.filter((b) => {
    const domOk = domain === "All" || b.domain === domain;
    const txtOk =
      !q ||
      b.name.toLowerCase().includes(q) ||
      (b.domain || "").toLowerCase().includes(q) ||
      tDomain(b.domain || "").toLowerCase().includes(q) ||
      (b.origin || "").toLowerCase().includes(q) ||
      tOrigin(b.origin || "").toLowerCase().includes(q) ||
      (b.specialty || "").toLowerCase().includes(q) ||
      tBrandSpecialty(b).toLowerCase().includes(q);
    return domOk && txtOk;
  });

  const collapseLimit = isMobile ? 3 : 8;
  const isCollapsed = domain === "All" && !q && !showAll;
  const visibleBrands = isCollapsed ? filtered.slice(0, collapseLimit) : filtered;

  const brandsJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `https://plumsnpearls.com${lp("/brands")}#webpage`,
        url: `https://plumsnpearls.com${lp("/brands")}`,
        name: `${brands.length}+ Global OEM Brand Partners | Plums and Pearls FZE LLC`,
        isPartOf: { "@id": "https://plumsnpearls.com/#website" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `https://plumsnpearls.com${lp("/")}` },
          { "@type": "ListItem", position: 2, name: "Brands", item: `https://plumsnpearls.com${lp("/brands")}` },
        ],
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={
          effectiveLang === "ar"
            ? `${brands.length}+ علامة تجارية عالمية للأتمتة والكهرباء | بلومز آند بيرلز دبي`
            : `${brands.length}+ Global OEM Automation & Switchgear Brands | Dubai`
        }
        description={
          effectiveLang === "ar"
            ? `استعرض ${brands.length}+ علامة تجارية عالمية للأتمتة والمفاتيح الذكية والقواطع الكهربائية المتوفرة عبر مكتب دبي.`
            : `Explore ${brands.length}+ Tier-1 OEM brands supplied by Plums and Pearls Dubai: ABB, Siemens, Schneider Electric, JUNG, Zennio, Hager, STEINEL, WAGO & Mean Well.`
        }
        path="/brands"
        lang={effectiveLang}
        noindex={Boolean(q)}
        jsonLd={brandsJsonLd}
      />
      <section className="bg-arch-grid border-b border-stone-200/80 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex items-center gap-2 text-xs font-medium text-stone-500">
            <Link to={lp("/")} className="hover:text-[#5b1d48]">{t("nav.home")}</Link>
            <span>/</span>
            <span className="font-semibold text-[#5b1d48]">{t("pages.brandsCrumb")}</span>
          </div>
          <h1 className="max-w-3xl text-3xl font-bold text-[#16121d] sm:text-5xl">
            {t("pages.brandsTitle")}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
            {t("pages.brandsLead")}
          </p>
        </div>
      </section>

      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5" role="tablist">
              {domains.map((d) => (
                <button
                  key={d}
                  type="button"
                  role="tab"
                  aria-selected={domain === d}
                  onClick={() => setDomain(d)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    domain === d
                      ? "bg-[#16121d] text-white"
                      : "border border-stone-200 bg-[#faf9f6] text-stone-600 hover:border-[#5b1d48] hover:text-[#5b1d48]"
                  }`}
                >
                  {tDomain(d)}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("brands.searchPlaceholder")}
                className="w-full rounded-full border border-stone-200 bg-[#faf9f6] py-2.5 pl-10 pr-4 text-sm text-[#16121d] outline-none focus:border-[#5b1d48] focus:bg-white"
              />
            </div>
          </div>

          <div className="mb-5">
            <p className="text-xs font-medium text-stone-500">
              {t("brands.showingCount", { shown: visibleBrands.length, filtered: filtered.length, total: brands.length })}
            </p>
          </div>

          {visibleBrands.length ? (
            <>
              <div className="grid gap-3 md:grid-cols-2 md:gap-4">
                {visibleBrands.map((b) => (
                  <BrandDirectoryCard key={b.id || b.name} brand={b} />
                ))}
              </div>
              {domain === "All" && !q && filtered.length > collapseLimit && (
                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAll((v) => !v)}
                    className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-[#faf9f6] px-6 py-3 text-xs font-bold text-[#16121d] transition hover:border-[#16121d]"
                  >
                    {showAll
                      ? t("pages.brandsCollapse")
                      : t("pages.brandsShowAll", { count: filtered.length })}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-3xl border border-stone-200 bg-[#faf9f6] p-10 text-center">
              <h3 className="text-lg font-bold text-[#16121d]">{t("brands.noMatchTitle", { query })}</h3>
              <p className="mt-2 text-sm text-stone-600">
                {t("brands.noMatchDesc")}
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-[#16101f] p-8 text-white sm:p-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                {t("brands.ctaEyebrow")}
              </span>
              <h2 className="mt-1 text-2xl font-bold">{t("brands.ctaTitle")}</h2>
              <p className="mt-1 text-sm text-stone-300">
                {t("brands.ctaDesc")}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${CONTACT.whatsappNumber}`}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                {t("brands.ctaWaBtn")}
              </a>
              <Link
                to={lp("/contact")}
                className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-5 py-3 text-xs font-bold text-[#16121d] hover:bg-amber-200"
              >
                {t("brands.ctaRfqBtn")}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
