import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  ChevronDown,
  Cpu,
  Home,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  Zap,
} from "lucide-react";
import heroImg from "../../img/hero_automation.jpg";
import dinImg from "../../prd/knx_din_modules.jpg";
import switchgearImg from "../../prd/industrial_switchgear.jpg";
import {
  SECTOR_ARCHITECTURE,
  STATIC_BRANDS,
  STATIC_PRODUCTS,
  fetchBrands,
  fetchProducts,
  resolveBrandLogo,
} from "../catalog.js";
import { BrandTileCompact, ProductCard } from "../components/Cards.jsx";
import { OnRequestSection } from "../components/OnRequestSection.jsx";
import { RfqSection } from "../components/RfqSection.jsx";
import SeoHead from "../components/SeoHead.jsx";
import { useBoq } from "../context/BoqContext.jsx";
import { useLang } from "../context/LanguageContext.jsx";
import { useIsMobile } from "../hooks/useIsMobile.js";

const FAQS = [
  {
    q: "Do you supply complete KNX & DALI-2 building automation ecosystems?",
    a: "Yes. We supply every core KNX and DALI-2 layer — including bus power supplies, IP Secure routers, dimming and switching actuators, glass touch screens, push-button sensors, True-Presence detectors, weather stations, and certified LSZH bus cables.",
  },
  {
    q: "Can you source IT hardware, networking switches, or unlisted OEM parts?",
    a: "Yes. Beyond our 118+ listed automation & switchgear SKUs, our Dubai sourcing desk supplies enterprise PoE+ switches, Wi-Fi access points, Cat6A/fiber cabling, server racks, UPS systems, IP CCTV/access control, and any custom OEM part numbers on request.",
  },
  {
    q: "Which regions do you deliver to outside Dubai and the UAE?",
    a: "Beyond UAE site deliveries across Dubai, Abu Dhabi, and Sharjah, we fulfill commercial export orders across Saudi Arabia, Qatar, Oman, Jordan, and international project destinations.",
  },
  {
    q: "How fast can I get a quotation for an active tender or BOQ?",
    a: "Inquiries sent via WhatsApp or our Quote Basket (BOQ) typically receive same-day pricing and availability confirmation during UAE business hours, while full project tenders are turned around promptly with OEM alternatives when needed.",
  },
];

export function HomePage() {
  const { setDrawerOpen } = useBoq();
  const { t, tObj, tCat, tDomain } = useLang();
  const isMobile = useIsMobile();
  const [sector, setSector] = useState("residential");
  const [products, setProducts] = useState(STATIC_PRODUCTS);
  const [brands, setBrands] = useState(STATIC_BRANDS);
  const [activeCat, setActiveCat] = useState("All");
  const [searchQ, setSearchQ] = useState("");
  const [extraCount, setExtraCount] = useState(0);
  const [activeDomain, setActiveDomain] = useState("All");
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    fetchProducts().then(setProducts);
    fetchBrands().then(setBrands);
  }, []);

  const sectorData = SECTOR_ARCHITECTURE[sector] || SECTOR_ARCHITECTURE.residential;
  const categories = ["All", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean))).sort()];
  const domains = ["All", ...Array.from(new Set(brands.map((b) => b.domain).filter(Boolean)))];

  const q = searchQ.trim().toLowerCase();
  const filteredProducts = products.filter((p) => {
    const catOk = activeCat === "All" || p.category === activeCat;
    const textOk =
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.brandRefs || "").toLowerCase().includes(q) ||
      (p.protocols || "").toLowerCase().includes(q) ||
      (p.description || "").toLowerCase().includes(q);
    return catOk && textOk;
  });

  const baseProductLimit = isMobile ? 3 : 8;
  const effectiveLimit = baseProductLimit + extraCount;
  const visibleProducts = q ? filteredProducts.slice(0, isMobile ? 6 : 24) : filteredProducts.slice(0, effectiveLimit);
  const filteredBrands =
    activeDomain === "All" ? brands : brands.filter((b) => b.domain === activeDomain);
  const baseBrandCount = isMobile ? 3 : 8;
  const visibleBrands = showAllBrands ? filteredBrands : filteredBrands.slice(0, baseBrandCount);

  const marqueeBrands = brands.filter((b) => resolveBrandLogo(b.logo_path));

  const homeJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <>
      <SeoHead
        title="Plums & Pearls Dubai | KNX Automation, Switchgear & IT"
        description="Dubai supplier of KNX building automation, industrial PLCs, modular switchgear, presence sensors, and IT hardware on request across UAE and MENA."
        path="/"
        jsonLd={homeJsonLd}
      />
      {/* 1. ARCHITECTURAL GALLERY HERO */}
      <section className="bg-arch-grid relative overflow-hidden border-b border-stone-200/80 pb-7 pt-4 sm:pb-14 sm:pt-10">
        <div className="pointer-events-none absolute -left-24 top-0 h-96 w-96 rounded-full bg-[#5b1d48]/10 blur-[110px]" />
        <div className="pointer-events-none absolute right-0 top-12 h-80 w-80 rounded-full bg-[#b9893e]/12 blur-[110px]" />

        <div className="relative mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#5b1d48]/20 bg-white px-3 py-1 text-[11px] font-semibold text-[#5b1d48] shadow-sm sm:px-3.5 sm:py-1.5 sm:text-xs">
                <span className="h-2 w-2 rounded-full bg-[#5b1d48]" />
                {t("hero.badge")}
              </div>

              <h1 className="mt-3.5 text-[1.75rem] font-bold leading-[1.08] tracking-tight text-[#16121d] sm:mt-5 sm:text-5xl lg:text-[3.4rem]">
                {t("hero.titleStart")}{" "}
                <span className="bg-gradient-to-r from-[#5b1d48] via-[#8d3271] to-[#b9893e] bg-clip-text text-transparent">
                  {t("hero.titleHighlight")}
                </span>{" "}
                {t("hero.titleEnd")}
              </h1>

              <p className="mt-3 max-w-xl text-xs leading-relaxed text-stone-600 sm:mt-5 sm:text-base">
                {t("hero.lead")}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2 sm:mt-7 sm:flex sm:flex-wrap sm:gap-3">
                <a
                  href="#products"
                  className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#16121d] px-3.5 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#16121d]/15 transition hover:-translate-y-0.5 hover:bg-[#5b1d48] sm:w-auto sm:px-7 sm:py-3.5 sm:text-sm"
                >
                  <span className="truncate">{t("hero.exploreCta", { count: products.length })}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-stone-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#16121d] shadow-sm transition hover:border-[#5b1d48] hover:text-[#5b1d48] sm:w-auto sm:px-6 sm:py-3.5 sm:text-sm"
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#b9893e] sm:h-4 sm:w-4" />
                  <span className="truncate">{t("hero.boqCta")}</span>
                </button>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3 border-t border-stone-200/90 pt-4 sm:mt-8 sm:gap-4 sm:pt-6">
                <div>
                  <div className="font-display text-xl font-bold text-[#16121d] sm:text-2xl">28+</div>
                  <div className="text-xs text-stone-500">{t("hero.statBrands")}</div>
                </div>
                <div>
                  <div className="font-display text-xl font-bold text-[#16121d] sm:text-2xl">
                    {products.length}+
                  </div>
                  <div className="text-xs text-stone-500">{t("hero.statSkus")}</div>
                </div>
                <div>
                  <div className="font-display text-xl font-bold text-[#5b1d48] sm:text-2xl">
                    {t("hero.statCustom")}
                  </div>
                  <div className="text-xs text-stone-500">{t("hero.statCustomSub")}</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-[28px] border border-stone-200 bg-[#16121d] p-2 shadow-[0_28px_70px_rgba(22,18,29,0.16)]">
                <div className="relative aspect-[16/10] overflow-hidden rounded-[22px]">
                  <img
                    src={heroImg}
                    alt="Architectural KNX glass touch keypad and DIN-rail automation cabinet"
                    width={1200}
                    height={750}
                    fetchPriority="high"
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#120d19]/80 px-4 py-3 text-white backdrop-blur-xl">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                        KNX · DALI-2 · BACnet · IEC 61131
                      </p>
                      <p className="text-xs text-stone-200">
                        {t("hero.bannerSub")}
                      </p>
                    </div>
                    <Link
                      to="/products"
                      className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#16121d] transition hover:bg-amber-300"
                    >
                      {t("hero.bannerBtn")} &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CLEAN OEM MARQUEE */}
      <div className="border-b border-stone-200/80 bg-white py-3.5 sm:py-5" aria-label="Featured OEM Partners">
        <div className="marquee-mask overflow-hidden">
          <div className="animate-marquee flex w-max items-center gap-14">
            {[...marqueeBrands, ...marqueeBrands].map((b, i) => (
              <span key={`${b.name}-${i}`} className="flex h-10 shrink-0 items-center justify-center">
                <img
                  src={resolveBrandLogo(b.logo_path)}
                  alt={`${b.name} OEM automation partner logo`}
                  width={136}
                  height={36}
                  loading="eager"
                  decoding="async"
                  className="h-auto max-h-9 w-auto max-w-[136px] object-contain opacity-85 transition hover:opacity-100"
                />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 3. INTERACTIVE SECTOR ARCHITECTURE & BENTO SHOWCASE */}
      <section id="solutions" className="py-9 sm:py-16">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-9">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#5b1d48]">
                {t("sectors.eyebrow")}
              </span>
              <h2 className="mt-1.5 text-xl font-bold text-[#16121d] sm:mt-2 sm:text-4xl">
                {t("sectors.title")}
              </h2>
            </div>
            <div className="inline-flex rounded-full border border-stone-200 bg-white p-1 shadow-sm" role="tablist">
              {[
                { key: "residential", label: t("sectors.tabRes") },
                { key: "commercial", label: t("sectors.tabCom") },
                { key: "industrial", label: t("sectors.tabInd") },
              ].map((tItem) => (
                <button
                  key={tItem.key}
                  type="button"
                  role="tab"
                  aria-selected={sector === tItem.key}
                  onClick={() => setSector(tItem.key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:px-4 sm:py-2 ${
                    sector === tItem.key
                      ? "bg-[#16121d] text-white"
                      : "text-stone-600 hover:text-[#16121d]"
                  }`}
                >
                  {tItem.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:gap-6 lg:grid-cols-12">
            {/* Active Sector Spotlight Card */}
            <div
              role="tabpanel"
              className="flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-7 lg:col-span-5"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#b9893e]">
                  {t(
                    sector === "commercial"
                      ? "sectors.comBadge"
                      : sector === "industrial"
                        ? "sectors.indBadge"
                        : "sectors.resBadge"
                  )}
                </span>
                <h3 className="mt-2 text-2xl font-bold text-[#16121d]">
                  {t(
                    sector === "commercial"
                      ? "sectors.comTitle"
                      : sector === "industrial"
                        ? "sectors.indTitle"
                        : "sectors.resTitle"
                  )}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">
                  {t(
                    sector === "commercial"
                      ? "sectors.comSummary"
                      : sector === "industrial"
                        ? "sectors.indSummary"
                        : "sectors.resSummary"
                  )}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {sectorData.standards.map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-stone-100 px-3 py-1 font-mono text-[11px] font-semibold text-stone-700"
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <ul className="mt-6 space-y-2 border-t border-stone-100 pt-5 text-sm text-stone-700">
                  {(tObj(
                    sector === "commercial"
                      ? "sectors.comComponents"
                      : sector === "industrial"
                        ? "sectors.indComponents"
                        : "sectors.resComponents"
                  ) || sectorData.components).map((c) => (
                    <li key={c} className="flex items-center gap-2.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#5b1d48]" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap gap-1.5 pt-4">
                {sectorData.brands.map((b) => (
                  <span
                    key={b}
                    className="rounded-full bg-[#5b1d48]/10 px-3 py-1 text-xs font-semibold text-[#5b1d48]"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>

            {/* Hardware Photography Bento Cards */}
            <div className="grid gap-4 sm:gap-5 lg:col-span-7">
              <article className="group grid overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm transition hover:shadow-md sm:grid-cols-2 sm:rounded-3xl">
                <div className="relative h-40 overflow-hidden bg-stone-100 sm:h-auto sm:min-h-[200px]">
                  <img
                    src={dinImg}
                    alt="KNX DIN-rail bus power supply, switching actuator, IP router and energy meter"
                    width={600}
                    height={440}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-col justify-center gap-1.5 p-4 sm:gap-2.5 sm:p-6">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#5b1d48]">
                    {t("sectors.dinTag")}
                  </span>
                  <h3 className="text-lg font-bold text-[#16121d] sm:text-xl">{t("sectors.dinTitle")}</h3>
                  <p className="text-xs leading-relaxed text-stone-600 sm:text-sm">
                    {t("sectors.dinDesc")}
                  </p>
                  <Link
                    to="/products?category=Control"
                    className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#5b1d48] hover:underline"
                  >
                    {t("sectors.dinLink")} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>

              <article className="group grid overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm transition hover:shadow-md sm:grid-cols-2 sm:rounded-3xl">
                <div className="relative h-40 overflow-hidden bg-stone-100 sm:h-auto sm:min-h-[200px]">
                  <img
                    src={switchgearImg}
                    alt="Industrial MCBs, surge protection, contactors, and lever terminal connectors"
                    width={600}
                    height={440}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-col justify-center gap-1.5 p-4 sm:gap-2.5 sm:p-6">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#b9893e]">
                    {t("sectors.swTag")}
                  </span>
                  <h3 className="text-lg font-bold text-[#16121d] sm:text-xl">{t("sectors.swTitle")}</h3>
                  <p className="text-xs leading-relaxed text-stone-600 sm:text-sm">
                    {t("sectors.swDesc")}
                  </p>
                  <Link
                    to="/products?category=Switchgear"
                    className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#5b1d48] hover:underline"
                  >
                    {t("sectors.swLink")} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PRODUCT CATALOG (118+ SKUs) */}
      <section id="products" className="border-t border-stone-200/80 bg-white py-9 sm:py-16">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-7">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#5b1d48]">
                {t("catalog.eyebrow", { count: products.length })}
              </span>
              <h2 className="mt-1.5 text-xl font-bold text-[#16121d] sm:mt-2 sm:text-4xl">
                {t("catalog.title")}
              </h2>
              <p className="mt-1.5 max-w-2xl text-xs text-stone-600 sm:text-sm">
                {t("catalog.subtitle", { shown: visibleProducts.length, total: filteredProducts.length })}
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-[#faf9f6] px-4 py-2 text-xs font-bold text-[#16121d] transition hover:border-[#16121d]"
            >
              {t("catalog.fullCatalog", { count: products.length })} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mb-5 flex flex-col gap-2.5 sm:mb-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0" role="tablist">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCat === cat}
                  onClick={() => {
                    setActiveCat(cat);
                    setExtraCount(0);
                  }}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition sm:px-4 sm:py-1.5 ${
                    activeCat === cat
                      ? "bg-[#16121d] text-white"
                      : "border border-stone-200 bg-[#faf9f6] text-stone-600 hover:border-[#5b1d48] hover:text-[#5b1d48]"
                  }`}
                >
                  {tCat(cat)}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder={t("catalog.searchPlaceholder")}
                className="w-full rounded-full border border-stone-200 bg-[#faf9f6] py-2 pl-10 pr-4 text-xs text-[#16121d] outline-none focus:border-[#5b1d48] focus:bg-white sm:py-2.5 sm:text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {visibleProducts.map((p) => (
              <ProductCard key={p.id || p.static_id || p.name} product={p} compact mobileRow />
            ))}
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2.5 sm:mt-9 sm:gap-3">
            {!q && effectiveLimit < filteredProducts.length && (
              <button
                type="button"
                onClick={() => setExtraCount((v) => v + (isMobile ? 3 : 12))}
                className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-xs font-bold text-[#16121d] transition hover:border-[#16121d] sm:px-6 sm:py-3"
              >
                {t("catalog.loadMore", { count: filteredProducts.length - effectiveLimit })}
              </button>
            )}
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-full bg-[#5b1d48] px-6 py-3 text-xs font-bold text-white shadow-md transition hover:bg-[#461537]"
            >
              {t("catalog.browseAll", { count: products.length })} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. PRODUCTS ON REQUEST (IT & CUSTOM SOURCING SHOWCASE) */}
      <OnRequestSection />

      {/* 6. 28+ OEM BRANDS ECOSYSTEM */}
      <section id="brands" className="border-t border-stone-200/80 bg-white py-9 sm:py-16">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-7">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#5b1d48]">
                {t("brands.eyebrow")}
              </span>
              <h2 className="mt-1.5 text-xl font-bold text-[#16121d] sm:mt-2 sm:text-4xl">
                {t("brands.title")}
              </h2>
              <p className="mt-1.5 max-w-2xl text-xs text-stone-600 sm:text-sm">
                {t("brands.subtitle")}
              </p>
            </div>
            <Link
              to="/brands"
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-[#faf9f6] px-4 py-2 text-xs font-bold text-[#16121d] transition hover:border-[#16121d]"
            >
              {t("brands.directoryBtn")} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="no-scrollbar mb-5 flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0" role="tablist">
            {domains.map((dom) => (
              <button
                key={dom}
                type="button"
                role="tab"
                aria-selected={activeDomain === dom}
                onClick={() => {
                  setActiveDomain(dom);
                  setShowAllBrands(false);
                }}
                className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition sm:px-3.5 sm:py-1.5 ${
                  activeDomain === dom
                    ? "bg-[#16121d] text-white"
                    : "border border-stone-200 bg-[#faf9f6] text-stone-600 hover:border-[#5b1d48] hover:text-[#5b1d48]"
                }`}
              >
                {tDomain(dom)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-4">
            {visibleBrands.map((b) => (
              <BrandTileCompact key={b.id || b.name} brand={b} />
            ))}
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2.5 sm:mt-8 sm:gap-3">
            {filteredBrands.length > baseBrandCount && (
              <button
                type="button"
                onClick={() => setShowAllBrands((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-xs font-bold text-[#16121d] transition hover:border-[#16121d] sm:px-6 sm:py-3"
              >
                {showAllBrands
                  ? t("brands.collapse")
                  : t("brands.showAll", { count: filteredBrands.length })}
              </button>
            )}
            <Link
              to="/brands"
              className="inline-flex items-center gap-2 rounded-full bg-[#16121d] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#5b1d48]"
            >
              {t("brands.directoryBtn")} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. WHY PLUMS & PEARLS + WORKFLOW + FAQ */}
      <section id="about" className="border-t border-stone-200/80 bg-[#faf9f6] py-9 sm:py-16">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-10">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#5b1d48]">
                {t("why.eyebrow")}
              </span>
              <h2 className="mt-1.5 text-xl font-bold text-[#16121d] sm:mt-2 sm:text-4xl">
                {t("why.title")}
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-stone-600 sm:mt-4 sm:text-sm">
                {t("why.desc")}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5 sm:mt-6 sm:gap-2">
                {(tObj("why.countries") || ["AE · UAE", "SA · Saudi Arabia", "QA · Qatar", "OM · Oman", "JO · Jordan"]).map((r) => (
                  <span
                    key={r}
                    className="rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#16121d] sm:px-3 sm:py-1 sm:text-xs"
                  >
                    {r}
                  </span>
                ))}
              </div>

              <Link
                to="/about"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#16121d] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#5b1d48] sm:mt-7 sm:px-6 sm:py-3"
              >
                {t("why.profileBtn")} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:col-span-7">
              {[
                {
                  icon: ShieldCheck,
                  title: t("why.p1Title"),
                  desc: t("why.p1Desc"),
                },
                {
                  icon: Layers,
                  title: t("why.p2Title"),
                  desc: t("why.p2Desc"),
                },
                {
                  icon: Truck,
                  title: t("why.p3Title"),
                  desc: t("why.p3Desc"),
                },
                {
                  icon: Zap,
                  title: t("why.p4Title"),
                  desc: t("why.p4Desc"),
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className="rounded-2xl border border-stone-200/80 bg-white p-3.5 shadow-sm sm:rounded-3xl sm:p-5"
                  >
                    <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-[#5b1d48]/10 text-[#5b1d48] sm:mb-3 sm:h-10 sm:w-10 sm:rounded-2xl">
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <h3 className="text-xs font-bold text-[#16121d] sm:text-base">{item.title}</h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-stone-600 sm:mt-1.5 sm:text-sm">{item.desc}</p>
                  </article>
                );
              })}
            </div>
          </div>

          <div id="process" className="mt-9 border-t border-stone-200 pt-8 sm:mt-14 sm:pt-12">
            <div className="mb-5 text-center sm:mb-8">
              <span className="text-xs font-bold uppercase tracking-widest text-[#5b1d48]">
                {t("why.workflowEyebrow")}
              </span>
              <h2 className="mt-1.5 text-xl font-bold text-[#16121d] sm:mt-2 sm:text-3xl">
                {t("why.workflowTitle")}
              </h2>
            </div>

            <div className="grid gap-3 md:grid-cols-3 md:gap-5">
              {[
                {
                  step: "01",
                  title: t("why.s1Title"),
                  desc: t("why.s1Desc"),
                },
                {
                  step: "02",
                  title: t("why.s2Title"),
                  desc: t("why.s2Desc"),
                },
                {
                  step: "03",
                  title: t("why.s3Title"),
                  desc: t("why.s3Desc"),
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-6"
                >
                  <span className="font-mono text-[11px] font-bold text-[#b9893e] sm:text-xs">{t("why.stepLabel", { step: s.step })}</span>
                  <h3 className="mt-1 text-base font-bold text-[#16121d] sm:mt-2 sm:text-lg">{s.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600 sm:mt-1.5 sm:text-sm">{s.desc}</p>
                </div>
              ))}
            </div>

            <div className="mx-auto mt-7 max-w-3xl space-y-2 sm:mt-10 sm:space-y-2.5">
              {(tObj("why.faqs") || FAQS).map((f, i) => {
                const open = openFaq === i;
                return (
                  <div
                    key={f.q}
                    className="overflow-hidden rounded-2xl border border-stone-200 bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? -1 : i)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#16121d] sm:text-base"
                    >
                      <span>{f.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#5b1d48] transition-transform ${
                          open ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {open && (
                      <div className="border-t border-stone-100 px-5 py-4 text-xs leading-relaxed text-stone-600 sm:text-sm">
                        {f.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <RfqSection id="contact" />
    </>
  );
}
