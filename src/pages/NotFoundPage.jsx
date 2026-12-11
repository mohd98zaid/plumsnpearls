import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Award, Package, PhoneCall, Search } from "lucide-react";
import SeoHead from "../components/SeoHead.jsx";
import { buildLocalizedPath, stripLangPrefix } from "../seo/config/languages.config.js";
import { useBoq } from "../context/BoqContext.jsx";
import { useLang } from "../context/LanguageContext.jsx";

export function NotFoundPage() {
  const { pathname } = useLocation();
  const { setSearchOpen } = useBoq();
  const { t, lang } = useLang();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const lp = (p) => buildLocalizedPath(p, effectiveLang);
  const { basePath } = stripLangPrefix(pathname || "/404");

  return (
    <>
      <SeoHead
        title="404 Page Not Found | Plums & Pearls Dubai"
        description="The requested page could not be located on Plums and Pearls FZE LLC. Browse KNX automation, switchgear, PLC & IT hardware or contact our Dubai desk."
        path={basePath || "/404"}
        lang={effectiveLang}
        noindex
      />

      <section className="bg-arch-grid relative overflow-hidden py-14 sm:py-24">
        <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-[#5b1d48]/10 blur-[110px]" />
        <div className="pointer-events-none absolute right-0 top-10 h-72 w-72 rounded-full bg-[#b9893e]/12 blur-[110px]" />

        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <div className="flex flex-col items-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#5b1d48]/20 bg-white px-4 py-1.5 text-xs font-semibold text-[#5b1d48] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#b9893e]" />
              {t("notFound.badge")}
            </div>

            <div className="mt-6 inline-flex items-center justify-center rounded-3xl bg-[#16101f] px-8 py-4 font-display text-5xl font-bold tracking-tight text-white shadow-xl sm:text-7xl">
              <span className="bg-gradient-to-r from-amber-300 via-white to-amber-200 bg-clip-text text-transparent">
                404
              </span>
            </div>
          </div>

          <h1 className="mt-6 text-2xl font-bold text-[#16121d] sm:text-4xl">
            {t("notFound.title")}
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-stone-600 sm:text-base">
            {t("notFound.desc")}
          </p>

          <p className="mt-2 font-mono text-[11px] text-stone-400">
            {pathname}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <Link
              to={lp("/")}
              className="inline-flex items-center gap-2 rounded-full bg-[#16121d] px-6 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#5b1d48]"
            >
              <ArrowLeft className="h-4 w-4" />
              {t("notFound.homeBtn")}
            </Link>

            <Link
              to={lp("/products")}
              className="inline-flex items-center gap-2 rounded-full bg-[#5b1d48] px-6 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#461537]"
            >
              <Package className="h-4 w-4" />
              {t("notFound.productsBtn")}
            </Link>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-3 text-xs font-bold text-[#16121d] transition hover:border-[#5b1d48] hover:text-[#5b1d48]"
            >
              <Search className="h-4 w-4 text-[#5b1d48]" />
              {t("notFound.searchBtn")}
            </button>
          </div>

          <div className="mx-auto mt-8 grid max-w-xl grid-cols-2 gap-3 border-t border-stone-200/80 pt-6">
            <Link
              to={lp("/brands")}
              className="flex items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-xs font-semibold text-[#16121d] transition hover:border-[#5b1d48] hover:text-[#5b1d48]"
            >
              <Award className="h-4 w-4 text-[#b9893e]" />
              {t("notFound.brandsBtn")}
            </Link>
            <Link
              to={lp("/contact")}
              className="flex items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-xs font-semibold text-[#16121d] transition hover:border-[#5b1d48] hover:text-[#5b1d48]"
            >
              <PhoneCall className="h-4 w-4 text-[#5b1d48]" />
              {t("notFound.contactBtn")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
