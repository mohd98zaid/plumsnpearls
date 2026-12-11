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
      <section className="bg-arch-grid border-b border-stone-200/80 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex items-center gap-2 text-xs font-medium text-stone-500">
            <Link to={lp("/")} className="hover:text-[#5b1d48]">{t("nav.home")}</Link>
            <span>/</span>
            <span className="font-semibold text-[#5b1d48]">{t("pages.contactCrumb")}</span>
          </div>
          <h1 className="max-w-3xl text-3xl font-bold text-[#16121d] sm:text-5xl">
            {t("pages.contactTitle")}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
            {t("pages.contactLead")}
          </p>
        </div>
      </section>

      <RfqSection id="rfq-box" showMap />
    </>
  );
}
