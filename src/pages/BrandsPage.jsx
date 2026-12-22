import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Mail, MessageCircle, Search } from "lucide-react";
import { CONTACT, STATIC_BRANDS, fetchBrands } from "../catalog.js";
import { BrandDirectoryCard } from "../components/Cards.jsx";
import SeoHead from "../components/SeoHead.jsx";
import { buildLocalizedPath } from "../seo/config/languages.config.js";
import { useBoq } from "../context/BoqContext.jsx";
import { useLang } from "../context/LanguageContext.jsx";
import { useIsMobile } from "../hooks/useIsMobile.js";

export function BrandsPage() {
  const { t, tDomain, tOrigin, tBrandSpecialty, lang } = useLang();
  const { requestProduct } = useBoq();
  const navigate = useNavigate();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const lp = (p) => buildLocalizedPath(p, effectiveLang);
  const isMobile = useIsMobile(639);
  const isTabletOrBelow = useIsMobile(1023);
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

  const collapseLimit = isMobile ? 3 : isTabletOrBelow ? 8 : 9;
  const isCollapsed = domain === "All" && !q && !showAll;
  const visibleBrands = isCollapsed ? filtered.slice(0, collapseLimit) : filtered;

  const trimmedQuery = query.trim();
  const handleBrandEnquiry = () => {
    if (!trimmedQuery) return;
    requestProduct(trimmedQuery);
    navigate(lp("/"));
    setTimeout(() => {
      document.getElementById("on-request")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 180);
  };
  const waEnquiryHref = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
    trimmedQuery
      ? `Hello Plums and Pearls FZE LLC, I would like to enquire about brand sourcing for: ${trimmedQuery}`
      : "Hello Plums and Pearls FZE LLC, I would like to enquire about a brand."
  )}`;
  const emailEnquiryHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
    trimmedQuery ? `Brand Sourcing Enquiry: ${trimmedQuery}` : "Brand Sourcing Enquiry"
  )}&body=${encodeURIComponent(
    trimmedQuery
      ? `Hello Plums & Pearls Team,\n\nPlease share availability and sourcing options for the brand: ${trimmedQuery}\n`
      : "Hello Plums & Pearls Team,\n\nPlease share availability and sourcing options.\n"
  )}`;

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
            ? `${brands.length}+ علامة تجارية للأتمتة والكهرباء | دبي`
            : `${brands.length}+ OEM Automation & IT Brands | Dubai`
        }
        description={
          effectiveLang === "ar"
            ? `استعرض ${brands.length}+ علامة تجارية عالمية للأتمتة والمفاتيح الذكية والقواطع الكهربائية المتوفرة عبر مكتب دبي.`
            : `Explore ${brands.length}+ Tier-1 OEM brands supplied from Dubai: ABB, Siemens, Schneider, JUNG, Zennio, Hager, STEINEL, WAGO & Mean Well.`
        }
        path="/brands"
        lang={effectiveLang}
        noindex={Boolean(q)}
        jsonLd={brandsJsonLd}
      />
      <section className="bg-arch-grid relative overflow-hidden border-b border-stone-200/80 py-7 sm:py-10">
        <div className="relative mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-medium text-stone-500">
            <Link to={lp("/")} className="hover:text-[#5b1d48]">{t("nav.home")}</Link>
            <span>/</span>
            <span className="font-semibold text-[#5b1d48]">{t("pages.brandsCrumb")}</span>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="text-2xl font-bold text-[#16121d] sm:text-4xl">
                {t("pages.brandsTitle")}
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-stone-600 sm:text-sm">
                {t("pages.brandsLead")}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-full border border-[#5b1d48]/20 bg-white px-3 py-1 text-[11px] font-bold text-[#5b1d48] shadow-xs">
                {brands.length}+ {t("nav.brands")}
              </span>
              <span className="rounded-full border border-stone-200 bg-white px-3 py-1 text-[11px] font-semibold text-stone-700 shadow-xs">
                {domains.length - 1} Sectors
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-6 sm:py-10">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0" role="tablist">
              {domains.map((d) => {
                const cnt = d === "All" ? brands.length : brands.filter((b) => b.domain === d).length;
                return (
                  <button
                    key={d}
                    type="button"
                    role="tab"
                    aria-selected={domain === d}
                    onClick={() => setDomain(d)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      domain === d
                        ? "bg-[#16121d] text-white shadow-xs"
                        : "border border-stone-200 bg-[#faf9f6] text-stone-600 hover:border-[#5b1d48] hover:text-[#5b1d48]"
                    }`}
                  >
                    <span>{tDomain(d)}</span>
                    <span
                      className={`rounded-full px-1.5 font-mono text-[10px] ${
                        domain === d ? "bg-amber-300/20 text-amber-200" : "bg-white text-stone-500"
                      }`}
                    >
                      {cnt}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full shrink-0 lg:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5b1d48]/70" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("brands.searchPlaceholder")}
                className="w-full rounded-full border border-stone-200 bg-[#faf9f6] py-2 pl-10 pr-4 text-xs text-[#16121d] outline-none transition-colors focus:border-[#5b1d48] focus:bg-white focus:ring-2 focus:ring-[#5b1d48]/15 focus-visible:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div className="mb-3.5 flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-stone-500">
              {t("brands.showingCount", { shown: visibleBrands.length, filtered: filtered.length, total: brands.length })}
            </p>
            {(domain !== "All" || q) && (
              <button
                type="button"
                onClick={() => {
                  setDomain("All");
                  setQuery("");
                }}
                className="text-xs font-semibold text-[#5b1d48] hover:underline"
              >
                Reset
              </button>
            )}
          </div>

          {visibleBrands.length ? (
            <>
              <div className="grid items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
                {visibleBrands.map((b) => (
                  <BrandDirectoryCard key={b.id || b.name} brand={b} />
                ))}
              </div>
              {domain === "All" && !q && filtered.length > collapseLimit && (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAll((v) => !v)}
                    className="hover-btn-glow inline-flex items-center gap-2 rounded-full border border-[#5b1d48]/25 bg-[#faf9f6] px-6 py-2.5 text-xs font-bold text-[#16121d] hover:border-[#5b1d48] hover:bg-[#5b1d48] hover:text-white"
                  >
                    {showAll
                      ? t("pages.brandsCollapse")
                      : t("pages.brandsShowAll", { count: filtered.length })}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-3xl border border-stone-200 bg-[#faf9f6] p-8 text-center">
              <h3 className="text-lg font-bold text-[#16121d]">{t("brands.noMatchTitle", { query: trimmedQuery })}</h3>
              <p className="mx-auto mt-2 max-w-lg text-sm text-stone-600">
                {t("brands.noMatchDesc")}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                {trimmedQuery && (
                  <button
                    type="button"
                    onClick={handleBrandEnquiry}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#5b1d48] px-6 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#461537]"
                  >
                    {t("catalog.requestCta", { query: trimmedQuery })}
                  </button>
                )}
                <a
                  href={waEnquiryHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t("brands.ctaWaBtn")}
                </a>
                <a
                  href={emailEnquiryHref}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-xs font-bold text-[#16121d] transition-colors hover:border-[#5b1d48] hover:text-[#5b1d48]"
                >
                  <Mail className="h-4 w-4" />
                  {CONTACT.email}
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="py-6 sm:py-10">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="bg-dark-grid relative flex flex-wrap items-center justify-between gap-5 overflow-hidden rounded-[24px] border border-white/10 bg-[#16101f] p-6 text-white sm:p-8">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/50 to-transparent"
            />
            <div className="relative">
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                {t("brands.ctaEyebrow")}
              </span>
              <h2 className="mt-1 text-xl font-bold sm:text-2xl">{t("brands.ctaTitle")}</h2>
              <p className="mt-1 text-xs text-stone-300 sm:text-sm">
                {t("brands.ctaDesc")}
              </p>
            </div>
            <div className="relative flex flex-wrap gap-2.5">
              <a
                href={`https://wa.me/${CONTACT.whatsappNumber}`}
                target="_blank"
                rel="noopener"
                className="hover-btn-glow inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                {t("brands.ctaWaBtn")}
              </a>
              <Link
                to={lp("/contact")}
                className="hover-btn-glow inline-flex items-center gap-2 rounded-full bg-amber-300 px-5 py-2.5 text-xs font-bold text-[#16121d] hover:bg-amber-200"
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
