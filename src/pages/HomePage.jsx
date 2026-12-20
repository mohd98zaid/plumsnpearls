import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  ChevronDown,
  Cpu,
  Home,
  Layers,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  Zap,
} from "lucide-react";
const heroImg = `${import.meta.env.BASE_URL}img/hero_automation.webp`;
import {
  CONTACT,
  SECTOR_ARCHITECTURE,
  STATIC_BRANDS,
  STATIC_PRODUCTS,
  fetchBrands,
  fetchProducts,
  resolveBrandBySlug,
  resolveBrandLogo,
  resolveProductImg,
} from "../catalog.js";
import { BrandTileCompact, ProductCard } from "../components/Cards.jsx";
import { OnRequestSection } from "../components/OnRequestSection.jsx";
import { RfqSection } from "../components/RfqSection.jsx";
import SeoHead from "../components/SeoHead.jsx";
import { buildLocalizedPath } from "../seo/config/languages.config.js";
import { buildOrganizationSchema, buildWebsiteSchema, wrapGraph } from "../seo/core/schema.js";
import { useBoq } from "../context/BoqContext.jsx";
import { useLang } from "../context/LanguageContext.jsx";
import { useIsMobile } from "../hooks/useIsMobile.js";
import { getBrandEasterEgg } from "../data/brandEasterEggs.js";

const FAQS = [
  {
    q: "Do you supply complete KNX & DALI-2 building automation ecosystems?",
    a: "Yes. We supply every core KNX and DALI-2 layer, including bus power supplies, IP Secure routers, dimming and switching actuators, glass touch screens, push-button sensors, True-Presence detectors, weather stations, and certified LSZH bus cables.",
  },
  {
    q: "Can you source IT hardware, networking switches, or unlisted OEM parts?",
    a: "Yes. Beyond our 122+ listed automation & switchgear lines, our Dubai sourcing desk supplies enterprise PoE+ switches, Wi-Fi access points, AC induction motors, industrial bearings, server racks, UPS systems, IP CCTV, and custom OEM part numbers on request.",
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
  const { setDrawerOpen, requestProduct } = useBoq();
  const { t, tObj, tCat, tDomain, tProductName, tProductDesc, lang } = useLang();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const lp = (p) => buildLocalizedPath(p, effectiveLang);
  const isMobile = useIsMobile();
  const [sector, setSector] = useState("residential");
  const [products, setProducts] = useState(STATIC_PRODUCTS);
  const [brands, setBrands] = useState(STATIC_BRANDS);
  const [activeCat, setActiveCat] = useState("All");
  const [searchQ, setSearchQ] = useState("");
  const [activeDomain, setActiveDomain] = useState("All");
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [hoveredBrand, setHoveredBrand] = useState(null);
  const hideBrandTimerRef = React.useRef(null);

  const showBrandTip = (brand) => {
    if (hideBrandTimerRef.current) {
      clearTimeout(hideBrandTimerRef.current);
      hideBrandTimerRef.current = null;
    }
    setHoveredBrand(brand);
  };

  const scheduleHideBrandTip = () => {
    if (hideBrandTimerRef.current) clearTimeout(hideBrandTimerRef.current);
    hideBrandTimerRef.current = setTimeout(() => setHoveredBrand(null), 180);
  };

  useEffect(() => () => {
    if (hideBrandTimerRef.current) clearTimeout(hideBrandTimerRef.current);
  }, []);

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
    const locName = tProductName(p).toLowerCase();
    const locDesc = tProductDesc(p).toLowerCase();
    const textOk =
      !q ||
      p.name.toLowerCase().includes(q) ||
      locName.includes(q) ||
      (p.brandRefs || "").toLowerCase().includes(q) ||
      (p.protocols || "").toLowerCase().includes(q) ||
      (p.description || "").toLowerCase().includes(q) ||
      locDesc.includes(q);
    return catOk && textOk;
  });

  const baseProductLimit = isMobile ? 3 : 8;
  const visibleProducts = q ? filteredProducts.slice(0, isMobile ? 6 : 24) : filteredProducts.slice(0, baseProductLimit);
  const filteredBrands =
    activeDomain === "All" ? brands : brands.filter((b) => b.domain === activeDomain);
  const baseBrandCount = isMobile ? 3 : 8;
  const visibleBrands = showAllBrands ? filteredBrands : filteredBrands.slice(0, baseBrandCount);

  const marqueeBrands = brands.filter((b) => resolveBrandLogo(b.logo_path));

  const homeJsonLd = wrapGraph([
    buildOrganizationSchema(),
    buildWebsiteSchema(),
    {
      "@type": "LocalBusiness",
      "@id": "https://plumsnpearls.com/#localbusiness",
      name: "Plums and Pearls FZE LLC",
      url: "https://plumsnpearls.com/",
      telephone: "+971558652898",
      email: "sales@plumsnpearls.com",
      image: "https://plumsnpearls.com/img/hero_automation.jpg",
      priceRange: "$$",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Eternity Hub, Business Centre, Deira",
        addressLocality: "Dubai",
        addressRegion: "Dubai",
        addressCountry: "AE",
      },
      hasMap: "https://www.google.com/maps/place/Plums+and+Pearls+FZE+LLC/@25.2785812,55.3121585,19z/data=!4m6!3m5!1s0x3e5f430070ef539b:0xbd63675a9b867209!8m2!3d25.2785812!4d55.3121585!16s%2Fg%2F11_14y_qvh",
      geo: { "@type": "GeoCoordinates", latitude: 25.2785812, longitude: 55.3121585 },
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ]);

  return (
    <>
      <SeoHead
        title={
          effectiveLang === "ar"
            ? "بلومز آند بيرلز دبي الإمارات | أتمتة المباني KNX والتحكم"
            : "Plums & Pearls Dubai UAE | KNX Automation & Control"
        }
        description={
          effectiveLang === "ar"
            ? `مورد معتمد في دبي والإمارات لأنظمة أتمتة المباني KNX، وحدات PLC الصناعية، القواطع وتقنية المعلومات حسب الطلب (${products.length}+ منتج، ${brands.length}+ علامة).`
            : `Dubai UAE supplier of ${products.length}+ KNX automation, industrial PLC control, switchgear & sensors across ${brands.length}+ OEM brands + IT hardware on request.`
        }
        path="/"
        lang={effectiveLang}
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

              <div className="mt-5 flex flex-col gap-2 min-[430px]:grid min-[430px]:grid-cols-2 sm:mt-7 sm:flex sm:flex-row sm:flex-wrap sm:gap-3">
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
                  <div className="font-display text-xl font-bold text-[#16121d] sm:text-2xl">{brands.length}+</div>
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
                      to={lp("/products")}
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

      {/* 2. CLEAN OEM MARQUEE WITH CONVERSION HOVER BAR */}
      <div
        className="relative border-b border-stone-200/80 bg-white py-3.5 sm:py-5"
        aria-label="Featured OEM Partners"
        onMouseLeave={scheduleHideBrandTip}
        onMouseEnter={() => {
          if (hideBrandTimerRef.current) {
            clearTimeout(hideBrandTimerRef.current);
            hideBrandTimerRef.current = null;
          }
        }}
      >
        <div className="marquee-mask overflow-hidden">
          <div className="animate-marquee flex w-max items-center gap-8 sm:gap-11">
            {[...marqueeBrands, ...marqueeBrands].map((b, i) => (
              <Link
                key={`${b.name}-${i}`}
                to={lp(`/brands/${b.slug}`)}
                onMouseEnter={() => showBrandTip(b)}
                onFocus={() => showBrandTip(b)}
                onBlur={scheduleHideBrandTip}
                className="flex h-10 shrink-0 items-center justify-center rounded-xl px-2 transition hover:bg-[#5b1d48]/[0.05]"
                aria-label={`${b.name}: ${getBrandEasterEgg(b)}`}
              >
                <img
                  src={resolveBrandLogo(b.logo_path)}
                  alt={`${b.name} OEM automation partner logo`}
                  width={136}
                  height={36}
                  loading={i < 6 ? "eager" : "lazy"}
                  decoding="async"
                  className="marquee-logo h-7 w-auto max-w-[124px] shrink-0 object-contain opacity-85 sm:h-8"
                />
              </Link>
            ))}
          </div>
        </div>

        {/* Interactive hover prompt bar: Explore or Get Quote in 1 click */}
        <div
          aria-live="polite"
          className={`absolute inset-x-0 -bottom-5 z-20 flex justify-center px-3 transition-all duration-200 ${
            hoveredBrand ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none translate-y-1 opacity-0"
          }`}
        >
          {hoveredBrand && (
            <div
              onMouseEnter={() => showBrandTip(hoveredBrand)}
              onMouseLeave={scheduleHideBrandTip}
              className="flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-amber-300/45 bg-[#16101f]/96 py-1.5 pl-3.5 pr-1.5 text-[11px] text-white shadow-[0_14px_34px_-8px_rgba(22,16,31,0.6)] backdrop-blur-md sm:flex-nowrap sm:text-xs"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" />
              <span className="shrink-0 font-display font-bold text-amber-300">
                {hoveredBrand.name}
              </span>
              <span className="hidden truncate text-stone-200 sm:inline">
                {getBrandEasterEgg(hoveredBrand)}
              </span>
              <div className="flex shrink-0 items-center gap-1.5">
                <Link
                  to={lp(`/brands/${hoveredBrand.slug}`)}
                  className="inline-flex items-center gap-0.5 rounded-full bg-white/12 px-2.5 py-1 text-[10px] font-bold text-white transition hover:bg-amber-300 hover:text-[#16121d] sm:text-[11px]"
                >
                  Explore
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
                <a
                  href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
                    `Hello Plums & Pearls, please share availability and quote for ${hoveredBrand.name} components.`
                  )}`}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white transition hover:bg-emerald-500 sm:text-[11px]"
                >
                  <MessageCircle className="h-3 w-3" />
                  Quote
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. INTERACTIVE SECTOR ARCHITECTURE & BENTO SHOWCASE */}
      <section id="solutions" className="py-6 sm:py-16">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2.5 sm:mb-9 sm:gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#5b1d48] sm:text-xs">
                {t("sectors.eyebrow")}
              </span>
              <h2 className="mt-1 text-lg font-bold text-[#16121d] sm:mt-2 sm:text-4xl">
                {t("sectors.title")}
              </h2>
            </div>
            <div className="inline-flex rounded-full border border-stone-200 bg-white p-0.5 shadow-sm sm:p-1" role="tablist">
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
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition sm:px-4 sm:py-2 sm:text-xs ${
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

          <div className="grid gap-3 sm:gap-6 lg:grid-cols-12">
            {/* Active Sector Spotlight Card */}
            <div
              role="tabpanel"
              className="flex min-w-0 flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-sm sm:rounded-3xl sm:p-7 lg:col-span-5"
            >
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#b9893e] sm:text-[11px]">
                  {t(
                    sector === "commercial"
                      ? "sectors.comBadge"
                      : sector === "industrial"
                        ? "sectors.indBadge"
                        : "sectors.resBadge"
                  )}
                </span>
                <h3 className="mt-1 text-base font-bold text-[#16121d] sm:mt-2 sm:text-2xl">
                  {t(
                    sector === "commercial"
                      ? "sectors.comTitle"
                      : sector === "industrial"
                        ? "sectors.indTitle"
                        : "sectors.resTitle"
                  )}
                </h3>
                <p className="mt-1.5 text-xs leading-snug text-stone-600 sm:mt-3 sm:text-sm sm:leading-relaxed">
                  {t(
                    sector === "commercial"
                      ? "sectors.comSummary"
                      : sector === "industrial"
                        ? "sectors.indSummary"
                        : "sectors.resSummary"
                  )}
                </p>

                <div className="no-scrollbar mt-3 flex flex-nowrap gap-1.5 overflow-x-auto pb-0.5 sm:mt-5 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:pb-0">
                  {sectorData.standards.map((s) => (
                    <span
                      key={s}
                      className="shrink-0 whitespace-nowrap rounded-full bg-stone-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-stone-700 sm:px-3 sm:py-1 sm:text-[11px]"
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <ul className="mt-3 space-y-1 border-t border-stone-100 pt-3 text-xs text-stone-700 sm:mt-6 sm:space-y-2 sm:pt-5 sm:text-sm">
                  {(tObj(
                    sector === "commercial"
                      ? "sectors.comComponents"
                      : sector === "industrial"
                        ? "sectors.indComponents"
                        : "sectors.resComponents"
                  ) || sectorData.components).map((c) => (
                    <li key={c} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#5b1d48]" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-3.5 min-w-0 space-y-2.5 border-t border-stone-100 pt-3 sm:mt-6 sm:space-y-4 sm:border-t-0 sm:pt-4">
                <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
                  {sectorData.brands.map((b) => {
                    const matchedBrand = resolveBrandBySlug(b);
                    return matchedBrand ? (
                      <Link
                        key={b}
                        to={lp(`/brands/${matchedBrand.slug}`)}
                        className="shrink-0 whitespace-nowrap rounded-full bg-[#5b1d48]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#5b1d48] transition hover:bg-[#5b1d48] hover:text-white sm:px-3 sm:py-1 sm:text-xs"
                      >
                        {b}
                      </Link>
                    ) : (
                      <span
                        key={b}
                        className="shrink-0 whitespace-nowrap rounded-full bg-[#5b1d48]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#5b1d48] sm:px-3 sm:py-1 sm:text-xs"
                      >
                        {b}
                      </span>
                    );
                  })}
                </div>
                {sectorData.industryPath && (
                  <Link
                    to={lp(sectorData.industryPath)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16121d] transition hover:text-[#5b1d48]"
                  >
                    {t("sectors.exploreSector")} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>

            {/* Hardware Photography Bento Cards (updates per selected sector tab) */}
            <div className="grid min-w-0 gap-2.5 sm:gap-5 lg:col-span-7">
              {(sectorData.cards || []).map((card) => {
                const titleText = t(card.titleKey);
                return (
                  <article
                    key={`${sector}-${card.to}`}
                    className="group grid grid-cols-[112px_1fr] overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm transition hover:shadow-md sm:grid-cols-2 sm:rounded-3xl"
                  >
                    <div className="relative min-h-[104px] overflow-hidden bg-stone-100 sm:min-h-[200px]">
                      <img
                        src={resolveProductImg(card.imagePath)}
                        alt={titleText}
                        width={600}
                        height={440}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex min-w-0 flex-col justify-center gap-1 p-3 sm:gap-2.5 sm:p-6">
                      <span className="truncate text-[10px] font-bold uppercase tracking-widest text-[#5b1d48] sm:text-[11px]">
                        {t(card.tagKey)}
                      </span>
                      <h3 className="line-clamp-2 text-xs font-bold leading-snug text-[#16121d] sm:text-xl">{titleText}</h3>
                      <p className="line-clamp-2 text-[11px] leading-snug text-stone-600 sm:line-clamp-none sm:text-sm sm:leading-relaxed">
                        {t(card.descKey)}
                      </p>
                      <Link
                        to={lp(card.to)}
                        className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#5b1d48] hover:underline sm:mt-1 sm:gap-1.5 sm:text-xs"
                      >
                        <span className="truncate">{t(card.linkKey)}</span>
                        <ArrowRight className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. PRODUCT CATALOG (122+ SKUs) */}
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
          </div>

          <div className="mb-5 flex flex-col gap-2.5 sm:mb-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0" role="tablist">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCat === cat}
                  onClick={() => setActiveCat(cat)}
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

          {visibleProducts.length ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {visibleProducts.map((p) => (
                <ProductCard key={p.id || p.static_id || p.name} product={p} compact mobileRow />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-stone-200 bg-[#faf9f6] p-8 text-center">
              <h3 className="text-base font-bold text-[#16121d] sm:text-lg">{t("catalog.noMatchTitle")}</h3>
              <p className="mt-1.5 text-xs text-stone-600 sm:text-sm">
                {t("catalog.searchRequestPrompt", { query: searchQ.trim() })}
              </p>
              <button
                type="button"
                onClick={() => requestProduct(searchQ.trim())}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#5b1d48] px-6 py-2.5 text-xs font-bold text-white transition hover:bg-[#461537]"
              >
                {t("catalog.requestCta", { query: searchQ.trim() })}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {q && visibleProducts.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#5b1d48]/20 bg-[#faf9f6] px-4 py-3 sm:px-5">
              <p className="text-xs font-medium text-stone-700 sm:text-sm">
                {t("catalog.searchRequestPrompt", { query: searchQ.trim() })}
              </p>
              <button
                type="button"
                onClick={() => requestProduct(searchQ.trim())}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#16121d] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#5b1d48]"
              >
                {t("catalog.requestCta", { query: searchQ.trim() })}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="mt-6 flex justify-center sm:mt-9">
            <Link
              to={lp("/products")}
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
              to={lp("/brands")}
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
                to={lp("/about")}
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
