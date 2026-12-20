import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check, Eye, Plus } from "lucide-react";
import { CONTACT, resolveBrandLogo, resolveProductImg } from "../catalog.js";
import { buildLocalizedPath } from "../seo/config/languages.config.js";
import { slugify } from "../seo/config/site.config.js";
import { trackSeoEvent } from "../seo/core/analytics.js";
import { useBoq } from "../context/BoqContext.jsx";
import { useLang } from "../context/LanguageContext.jsx";

export function ProductCard({ product, compact = false, mobileRow = false }) {
  const { items, addItem, setQuickViewProduct } = useBoq();
  const { t, tCat, tProductName, tProductDesc, lang } = useLang();
  const lp = (p) => buildLocalizedPath(p, lang === "ar" ? "ar" : "en");
  const id = encodeURIComponent(product.static_id || product.id || "");
  const key = product.id || product.static_id || product.name;
  const inBoq = items.some((i) => i.key === key);
  const displayName = tProductName(product);
  const displayDesc = tProductDesc(product);

  return (
    <article
      className={`group hover-card-luxe flex rounded-2xl border border-stone-200/80 bg-white sm:flex-col sm:rounded-3xl ${
        mobileRow ? "flex-row" : "flex-col"
      }`}
    >
      <div
        className={`relative overflow-hidden bg-stone-100 ${
          mobileRow
            ? "w-28 shrink-0 sm:w-full sm:aspect-[16/10]"
            : compact
              ? "aspect-[16/10]"
              : "aspect-[16/11]"
        }`}
      >
        <img
          src={resolveProductImg(product.image_path)}
          alt={`${displayName} · ${product.brandRefs || "Plums and Pearls"}`}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          width={480}
          height={330}
          loading="lazy"
          decoding="async"
        />
        <span className="absolute left-2 top-2 rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-[#16121d] shadow-sm backdrop-blur-md sm:left-3 sm:top-3 sm:px-2.5 sm:text-[11px]">
          {tCat(product.category)}
        </span>
        <button
          type="button"
          onClick={() => setQuickViewProduct(product)}
          className={`absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-[#16121d]/85 px-2 py-1 text-[10px] font-semibold text-white opacity-95 backdrop-blur-md transition hover:bg-[#5b1d48] sm:bottom-3 sm:right-3 sm:px-2.5 sm:text-[11px] ${
            mobileRow ? "hidden sm:inline-flex" : ""
          }`}
          aria-label={`Quick view ${displayName}`}
        >
          <Eye className="h-3 w-3" />
          <span className="hidden sm:inline">{t("catalog.quickView")}</span>
        </button>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-2.5 sm:gap-2 sm:p-4">
        <div className="flex items-center justify-between gap-1.5 text-[10px] font-medium text-stone-500 sm:text-[11px]">
          <span className="truncate font-semibold text-[#5b1d48]">
            {product.brandRefs || t("brands.oemPartner")}
          </span>
          <span className="hidden shrink-0 font-mono text-[10px] text-stone-400 sm:inline">
            {product.code || "SPEC"}
          </span>
        </div>

        <h3 className="line-clamp-2 text-xs font-bold leading-snug text-[#16121d] sm:text-[15px]">
          <Link to={lp(`/product/${id}`)} className="transition hover:text-[#5b1d48]">
            {displayName}
          </Link>
        </h3>

        <p className="line-clamp-1 text-[11px] leading-relaxed text-stone-600 sm:line-clamp-2 sm:text-xs">
          {displayDesc}
        </p>

        <div className="mt-auto flex items-center gap-1.5 pt-1.5 sm:gap-2 sm:pt-3">
          <Link
            to={lp(`/product/${id}`)}
            className="hover-btn-glow inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#16121d] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#5b1d48] sm:px-3.5 sm:py-2 sm:text-xs"
          >
            <span className="truncate">{t("catalog.viewDetails")}</span>
            <ArrowUpRight className="h-3 w-3 shrink-0" />
          </Link>

          <button
            type="button"
            onClick={() => addItem(product)}
            className={`inline-flex shrink-0 items-center justify-center gap-1 rounded-full border px-2 py-1.5 text-[11px] font-semibold transition sm:px-3 sm:py-2 sm:text-xs ${
              inBoq
                ? "border-emerald-500/40 bg-emerald-50 text-emerald-700"
                : "border-stone-200 bg-stone-50 text-stone-700 hover:border-[#5b1d48] hover:text-[#5b1d48]"
            }`}
            aria-label={t("catalog.quote")}
          >
            {inBoq ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
            <span className="hidden sm:inline">{inBoq ? t("catalog.added") : t("catalog.quote")}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function BrandVisual({ brand }) {
  const { t } = useLang();
  const logoSrc = resolveBrandLogo(brand.logo_path);
  if (logoSrc) {
    return (
      <img
        src={logoSrc}
        alt={`${brand.name} Logo`}
        width={132}
        height={48}
        loading="lazy"
        decoding="async"
        className="h-auto max-h-12 w-auto max-w-full object-contain transition-transform duration-300 ease-out group-hover:scale-105"
      />
    );
  }
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-stone-50 px-2"
      style={{ color: brand.accent || "#5b1d48" }}
    >
      <span className="font-display text-sm font-bold tracking-wider">
        {brand.monogram || brand.name.slice(0, 5).toUpperCase()}
      </span>
      <span className="text-[9px] font-medium uppercase tracking-widest text-stone-400">
        {t("brands.oemPartner")}
      </span>
    </div>
  );
}

export function BrandTileCompact({ brand }) {
  const { lang, tOrigin } = useLang();
  const brandSlug = brand.slug || slugify(brand.name);
  const to = buildLocalizedPath(`/brands/${brandSlug}`, lang === "ar" ? "ar" : "en");
  return (
    <Link
      to={to}
      className="group hover-card-luxe flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-stone-200/80 bg-white p-4"
    >
      <div className="flex h-14 items-center justify-center rounded-xl bg-white p-1.5">
        <BrandVisual brand={brand} />
      </div>
      <div className="flex min-w-0 items-center justify-center gap-1.5 border-t border-stone-100 pt-2 sm:justify-between sm:pt-2.5">
        <span className="truncate font-display text-[11px] font-bold text-[#16121d] transition-colors group-hover:text-[#5b1d48] sm:text-sm">
          {brand.name}
        </span>
        <span className="hidden shrink-0 text-[11px] font-medium text-stone-400 sm:inline">
          {tOrigin(brand.origin || "OEM")}
        </span>
      </div>
    </Link>
  );
}

export function BrandDirectoryCard({ brand }) {
  const { addItem, setDrawerOpen } = useBoq();
  const { t, tDomain, tOrigin, tBrandSpecialty, lang } = useLang();
  const brandSlug = brand.slug || slugify(brand.name);
  const brandHref = buildLocalizedPath(`/brands/${brandSlug}`, lang === "ar" ? "ar" : "en");

  const handleQuoteBrand = () => {
    addItem({
      key: `brand-${brand.id || brand.name}`,
      name: `${brand.name} ${t("brands.inquirySuffix")}`,
      code: brand.domain,
    });
    setDrawerOpen(true);
  };

  return (
    <article className="group hover-card-luxe flex h-full flex-col gap-3 rounded-2xl border border-stone-200/80 bg-white p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <Link
          to={brandHref}
          className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl border border-stone-100 bg-[#faf9f6]/60 p-2 transition group-hover:border-[#5b1d48]/20 group-hover:bg-white"
        >
          <BrandVisual brand={brand} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-[10px] font-bold uppercase tracking-wider text-[#5b1d48]">
              {brand.domain ? tDomain(brand.domain) : t("brands.oemPartner")}
            </span>
          </div>
          <h3 className="mt-0.5 truncate text-base font-bold text-[#16121d]">
            <Link to={brandHref} className="transition-colors hover:text-[#5b1d48]">
              {brand.name}
            </Link>
          </h3>
          {brand.origin && (
            <span className="mt-1 inline-block rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-medium text-stone-600">
              {tOrigin(brand.origin)}
            </span>
          )}
        </div>
      </div>
      <p className="line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-stone-600">
        {tBrandSpecialty(brand)}
      </p>
      <div className="mt-auto flex items-center gap-2 border-t border-stone-100 pt-3">
        <Link
          to={brandHref}
          className="hover-btn-glow inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#16121d] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#5b1d48]"
        >
          <span className="truncate">{t("brands.viewLines", { name: brand.name })}</span>
          <ArrowUpRight className="h-3 w-3 shrink-0" />
        </Link>
        <button
          type="button"
          onClick={handleQuoteBrand}
          className="inline-flex shrink-0 items-center justify-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-[11px] font-semibold text-[#16121d] transition hover:border-[#5b1d48] hover:text-[#5b1d48]"
          aria-label={`${t("brands.addToBoq")} ${brand.name}`}
        >
          <Plus className="h-3 w-3" />
          <span className="hidden sm:inline">{t("brands.addToBoq")}</span>
        </button>
        <a
          href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
            `Hi Plums & Pearls, I am looking for ${brand.name} components.`
          )}`}
          target="_blank"
          rel="noopener"
          onClick={() => trackSeoEvent("click_whatsapp", { brand: brand.name })}
          className="inline-flex shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
          aria-label={`${t("brands.whatsappDesk")} ${brand.name}`}
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
}
