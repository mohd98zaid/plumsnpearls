import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, FileText, Mail, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import SeoHead from "../components/SeoHead.jsx";
import { CONTACT } from "../catalog.js";
import { buildLocalizedPath } from "../seo/config/languages.config.js";
import { useLang } from "../context/LanguageContext.jsx";

const TERMS_CONTENT = {
  en: {
    crumb: "Terms of Service",
    badge: "Commercial & Legal Terms",
    h1: "Terms of Service & Commercial RFQ Conditions",
    intro:
      "These terms govern enquiries, quotations, Bill of Quantities (BOQ) reviews, and wholesale engineering hardware supply by Plums and Pearls FZE LLC from Dubai, United Arab Emirates.",
    effective: "Last Updated: December 12, 2026",
    sections: [
      {
        title: "1. B2B Quotation & Wholesale Supply Basis",
        body: "Plums and Pearls FZE LLC operates as a B2B engineering hardware distributor and commercial procurement desk. Product listings across this website present component families and sourcing capabilities rather than binding automated retail offers. Formal pricing, lead times, and delivery terms are issued solely in written commercial quotations (RFQ / BOQ responses).",
      },
      {
        title: "2. Manufacturer Specifications & Part Verification",
        body: "OEM logos and product references indicate genuine manufacturer component lines supplied or sourced upon request. Published technical ratings, datasheets, and standards compliance (KNX, DALI-2, IEC switchgear, PLC modules) remain subject to the original manufacturer's official technical documentation and order confirmation.",
      },
      {
        title: "3. Orders, Lead Times & Regional Supply",
        body: "Delivery timelines depend on stock allocation, manufacturer lead time, and confirmed purchase orders (LPO / advance settlement terms specified in each quotation). Primary logistics are coordinated from Dubai across the United Arab Emirates, Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, and Jordan.",
      },
      {
        title: "4. Inquiry Privacy & BOQ Confidentiality",
        body: "Contact details, project schedules, and Bill of Quantities specifications submitted via WhatsApp, email, or the website RFQ composer are used strictly to prepare quotations, verify technical compatibility, and coordinate procurement. We do not sell, rent, or publish customer BOQ or project enquiry details.",
      },
      {
        title: "5. Limitation & Governing Law",
        body: "While every effort is made to maintain accurate technical summaries and availability guidance, Plums and Pearls FZE LLC accepts no liability for design engineering selections made without formal written technical verification. All commercial transactions are governed by applicable laws of the United Arab Emirates.",
      },
    ],
    ctaTitle: "Need Clarifications on Commercial Terms or BOQ Supply?",
    ctaDesc: "Contact our Deira, Dubai procurement desk directly for formal quotations, trade references, and regional shipping terms.",
    contactBtn: "Open Contact & RFQ Desk",
    catalogBtn: "Browse Product Catalog",
    sourcingBtn: "Products on Request",
  },
  ar: {
    crumb: "شروط الخدمة",
    badge: "الشروط التجارية والقانونية",
    h1: "شروط الخدمة وأحكام طلبات عروض الأسعار التجارية",
    intro:
      "تنظم هذه الشروط استفسارات الأسعار ومراجعة جداول الكميات (BOQ) وتوريد معدات الأتمتة والكهرباء وتقنية المعلومات بالجملة عبر شركة بلومز آند بيرلز ش.م.ح في دبي، الإمارات العربية المتحدة.",
    effective: "آخر تحديث: 12 ديسمبر 2026",
    sections: [
      {
        title: "1. أساس التوريد بالجملة وعروض الأسعار (B2B)",
        body: "تعمل شركة بلومز آند بيرلز ش.م.ح كموزع ومكتب مشتريات هندسي لقطاع الأعمال. تعرض صفحات الموقع فئات المعدات وقدرات التوريد لأغراض المواصفات الفنية وطلبات التسعير، وتصدر الأسعار النهائية ومهل التسليم حصراً عبر عروض أسعار تجارية مكتوبة.",
      },
      {
        title: "2. مواصفات المصنّعين والتحقق من أرقام القطع",
        body: "تشير أسماء العلامات التجارية والمراجع الفنية إلى خطوط معدات أصلية يتم توريدها أو تأمينها عند الطلب. تخضع المواصفات الكهربائية وبيانات التشغيل الرسمية لوثائق الشركة المصنّعة الأصلية وتأكيد الطلب المعتمد.",
      },
      {
        title: "3. الطلبات ومهل التوريد ونطاق التوزيع الإقليمي",
        body: "تعتمد مواعيد التسليم على التوفر ومهل المصنّعين وأوامر الشراء المؤكدة وشروط الدفع المحددة في عرض السعر. تتم إدارة التوريد من دبي إلى الإمارات العربية المتحدة والمملكة العربية السعودية وقطر وعُمان والبحرين والكويت والأردن.",
      },
      {
        title: "4. سرية بيانات العملاء وجداول الكميات (BOQ)",
        body: "تُستخدم بيانات التواصل وجداول الكميات المرسلة عبر واتساب أو البريد الإلكتروني أو نموذج طلب الأسعار حصراً لإعداد العروض التجارية والتحقق الفني، ولا تتم مشاركة بيانات العملاء أو بيعها لأي أطراف غير معنية.",
      },
      {
        title: "5. المسؤولية والاختصاص القانوني",
        body: "نحرص على دقة المعلومات الفنية المنشورة، وتخضع كافة التعاملات التجارية وأوامر التوريد الصادرة عن المكتب للأنظمة المعمول بها في دولة الإمارات العربية المتحدة.",
      },
    ],
    ctaTitle: "هل لديكم استفسار حول الشروط التجارية أو التوريد؟",
    ctaDesc: "تواصلوا مع مكتب المشتريات في ديرة، دبي للحصول على عروض أسعار رسمية وشروط الشحن الإقليمي.",
    contactBtn: "الانتقال إلى صفحة التواصل",
    catalogBtn: "تصفح كتالوج المنتجات",
    sourcingBtn: "منتجات حسب الطلب",
  },
};

export function TermsPage() {
  const { lang } = useLang();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const lp = (p) => buildLocalizedPath(p, effectiveLang);
  const copy = effectiveLang === "ar" ? TERMS_CONTENT.ar : TERMS_CONTENT.en;

  const termsJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `https://plumsnpearls.com${lp("/terms")}#webpage`,
        url: `https://plumsnpearls.com${lp("/terms")}`,
        name: copy.h1,
        isPartOf: { "@id": "https://plumsnpearls.com/#website" },
        about: { "@id": "https://plumsnpearls.com/#organization" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: effectiveLang === "ar" ? "الرئيسية" : "Home", item: `https://plumsnpearls.com${lp("/")}` },
          { "@type": "ListItem", position: 2, name: copy.crumb, item: `https://plumsnpearls.com${lp("/terms")}` },
        ],
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={
          effectiveLang === "ar"
            ? "شروط الخدمة والأحكام التجارية | بلومز آند بيرلز دبي"
            : "Terms of Service & Commercial RFQ Conditions | Plums & Pearls Dubai"
        }
        description="Commercial RFQ terms, manufacturer specification policy, BOQ inquiry confidentiality, and UAE/GCC wholesale hardware supply conditions for Plums and Pearls FZE LLC."
        path="/terms"
        lang={effectiveLang}
        jsonLd={termsJsonLd}
      />

      <section className="bg-arch-grid relative border-b border-stone-200/80 py-10 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex items-center gap-2 text-xs font-medium text-stone-500">
            <Link to={lp("/")} className="hover:text-[#5b1d48]">
              {effectiveLang === "ar" ? "الرئيسية" : "Home"}
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#5b1d48]">{copy.crumb}</span>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-[#5b1d48]/20 bg-white px-3 py-1 text-[11px] font-semibold text-[#5b1d48] shadow-sm">
            <FileText className="h-3.5 w-3.5" />
            {copy.badge}
          </span>

          <h1 className="mt-4 text-3xl font-bold leading-tight text-[#16121d] sm:text-4xl">
            {copy.h1}
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
            {copy.intro}
          </p>

          <p className="mt-2 font-mono text-xs font-semibold text-stone-500">
            {copy.effective}
          </p>

          <div className="mt-8 space-y-5">
            {copy.sections.map((sec) => (
              <article
                key={sec.title}
                className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
              >
                <h2 className="flex items-start gap-2.5 text-lg font-bold text-[#16121d]">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#5b1d48]" />
                  <span>{sec.title}</span>
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                  {sec.body}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-10 rounded-3xl border border-[#5b1d48]/20 bg-[#16121d] p-7 text-white shadow-xl">
            <h2 className="text-xl font-bold">{copy.ctaTitle}</h2>
            <p className="mt-2 text-sm text-stone-300">{copy.ctaDesc}</p>

            <div className="mt-5 grid gap-3 text-xs text-stone-300 sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-300" />
                <span>Eternity Hub, Deira, Dubai, UAE</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-amber-300" />
                <a href={`mailto:${CONTACT.email}`} className="hover:text-white">
                  {CONTACT.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                <a href={`https://wa.me/${CONTACT.whatsappNumber}`} target="_blank" rel="noopener" className="hover:text-white">
                  +971 55 865 2898
                </a>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={lp("/contact")}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#16121d] transition hover:bg-amber-100"
              >
                <CheckCircle2 className="h-4 w-4 text-[#5b1d48]" />
                {copy.contactBtn}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to={lp("/products")}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
              >
                {copy.catalogBtn}
              </Link>
              <Link
                to={lp("/sourcing")}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
              >
                {copy.sourcingBtn}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
