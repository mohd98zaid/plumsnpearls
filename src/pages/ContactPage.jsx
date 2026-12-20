import React from "react";
import { Link } from "react-router-dom";
import { RfqSection } from "../components/RfqSection.jsx";
import SeoHead from "../components/SeoHead.jsx";
import { buildLocalizedPath } from "../seo/config/languages.config.js";
import { useLang } from "../context/LanguageContext.jsx";

export function ContactPage() {
  const { t, lang } = useLang();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const lp = (p) => buildLocalizedPath(p, effectiveLang);
  const contactJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        "@id": `https://plumsnpearls.com${lp("/contact")}#webpage`,
        url: `https://plumsnpearls.com${lp("/contact")}`,
        name: "Contact & RFQ | Plums and Pearls FZE LLC · Dubai, UAE",
        isPartOf: { "@id": "https://plumsnpearls.com/#website" },
        mainEntity: { "@id": "https://plumsnpearls.com/#localbusiness" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `https://plumsnpearls.com${lp("/")}` },
          { "@type": "ListItem", position: 2, name: "Contact & RFQ", item: `https://plumsnpearls.com${lp("/contact")}` },
        ],
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={
          effectiveLang === "ar"
            ? "التواصل وطلب عروض الأسعار | بلومز آند بيرلز دبي"
            : "Contact & RFQ | Plums & Pearls FZE LLC · Deira, Dubai"
        }
        description="Contact Plums and Pearls FZE LLC in Deira, Dubai (+971 55 865 2898) for KNX automation, switchgear, PLC and IT BOQ quotes across UAE and GCC."
        path="/contact"
        lang={effectiveLang}
        jsonLd={contactJsonLd}
      />
      <section className="bg-arch-grid relative overflow-hidden border-b border-stone-200/80 py-7 sm:py-10">
        <div className="pointer-events-none absolute -left-20 top-0 h-56 w-56 rounded-full bg-[#5b1d48]/10 blur-[90px]" />
        <div className="pointer-events-none absolute right-0 top-0 h-56 w-56 rounded-full bg-[#c4923e]/12 blur-[90px]" />
        <div className="relative mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-medium text-stone-500">
            <Link to={lp("/")} className="hover:text-[#5b1d48]">{t("nav.home")}</Link>
            <span>/</span>
            <span className="font-semibold text-[#5b1d48]">{t("pages.contactCrumb")}</span>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="text-2xl font-bold text-[#16121d] sm:text-4xl">
                {t("pages.contactTitle")}
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-stone-600 sm:text-sm">
                {t("pages.contactLead")}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-full border border-stone-200 bg-white px-3 py-1 text-[11px] font-semibold text-[#16121d] shadow-xs">
                Deira, Dubai HQ
              </span>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                Daily 10:00 - 18:00 GST
              </span>
              <span className="rounded-full border border-[#5b1d48]/20 bg-[#5b1d48]/5 px-3 py-1 text-[11px] font-semibold text-[#5b1d48]">
                UAE · GCC · Export
              </span>
            </div>
          </div>
        </div>
      </section>

      <RfqSection id="rfq-box" showMap hideHeader />
    </>
  );
}
