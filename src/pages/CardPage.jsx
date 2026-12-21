import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Building2,
  Check,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Package,
  Phone,
  Share2,
  Sparkles,
  UserPlus,
} from "lucide-react";
import SeoHead from "../components/SeoHead.jsx";
import { CONTACT } from "../catalog.js";
import { buildLocalizedPath } from "../seo/config/languages.config.js";

const LOGO_URL = `${import.meta.env.BASE_URL}img/logo.webp`;
const CARD_CANONICAL_URL = "https://plumsnpearls.com/card";
const CARD_MAP_EMBED_URL =
  "https://maps.google.com/maps?q=Plums+and+Pearls+FZE+LLC,+Al+Murar,+Dubai&ll=25.2785812,55.3121585&z=18&ie=UTF8&iwloc=&output=embed";

const CARD_COPY = {
  en: {
    seoTitle: "Plums & Pearls FZE LLC | Digital Contact Card · Dubai",
    seoDesc:
      "Official digital business card for Plums and Pearls FZE LLC in Deira, Dubai. Save contact, WhatsApp, email, Google Maps directions, and explore our catalog.",
    badge: "Dubai Trade Desk",
    company: "Plums & Pearls",
    legal: "FZE LLC · Deira, Dubai, UAE",
    tagline:
      "B2B building & industrial automation, switchgear, AC motors & bearings, and enterprise IT hardware sourcing.",
    hoursShort: "Daily 10:00 - 18:00 GST",
    saveContact: "Save Contact",
    savedContact: "Contact Saved",
    whatsapp: "WhatsApp",
    callPrimary: "Sales Desk",
    callSecondary: "Direct Line",
    emailLabel: "Send Email",
    shareLabel: "Share Card",
    copiedLabel: "Link Copied",
    supplyHeading: "What We Supply",
    supplyTags: [
      "KNX Building Automation",
      "Industrial PLC & Control",
      "Modular Switchgear",
      "AC Motors & Bearings",
      "Sensors & Power Supplies",
      "IT Hardware on Request",
    ],
    locationHeading: "Office & Directions",
    addressTitle: "Eternity Hub, Business Centre",
    addressFull:
      "78H6+CVM Murar Jadeed 1 Bus Stop, Omar Bin Al Khattab St, near Al Khaleej Street, Al Murar, Deira, Dubai, UAE",
    hoursFull: "Sunday to Saturday · 10:00 - 18:00 GST",
    openMaps: "Open in Google Maps",
    directions: "Directions",
    exploreHeading: "Explore & Connect",
    exploreSub: "Choose where you would like to go next",
    links: [
      {
        key: "website",
        to: "/",
        title: "Visit Main Website",
        meta: "plumsnpearls.com",
        icon: "globe",
      },
      {
        key: "products",
        to: "/products",
        title: "Product Catalog",
        meta: "122+ Lines",
        icon: "package",
      },
      {
        key: "brands",
        to: "/brands",
        title: "OEM Brands",
        meta: "97+ Brands",
        icon: "layers",
      },
      {
        key: "sourcing",
        to: "/sourcing",
        title: "Products on Request",
        meta: "IT & Custom OEM",
        icon: "sparkles",
      },
      {
        key: "about",
        to: "/about",
        title: "About Company",
        meta: "Who We Are",
        icon: "building",
      },
      {
        key: "contact",
        to: "/contact",
        title: "Submit RFQ / BOQ",
        meta: "Fast Quote Form",
        icon: "rfq",
      },
    ],
    regionsHeading: "Supply Regions",
    regions: "UAE · Saudi Arabia · Qatar · Oman · Bahrain · Kuwait · Jordan · Worldwide Export",
    footerNote: "Digital Contact Card · Unlisted QR Hub",
    waPrefill:
      "Hello Plums and Pearls FZE LLC, I scanned your QR contact card and would like to connect.",
    langSwitchLabel: "العربية",
    langSwitchTo: "/ar/card",
  },
  ar: {
    seoTitle: "بلومز آند بيرلز ش.م.ح | بطاقة التواصل الرقمية · دبي",
    seoDesc:
      "بطاقة التواصل الرقمية الرسمية لشركة بلومز آند بيرلز ش.م.ح في ديرة، دبي. احفظ جهة الاتصال، واتساب، البريد الإلكتروني، خرائط جوجل وتصفح الكتالوج.",
    badge: "مكتب دبي التجاري",
    company: "Plums & Pearls",
    legal: "FZE LLC · ديرة، دبي، الإمارات",
    tagline:
      "توريد أتمتة المباني والأتمتة الصناعية، القواطع الكهربائية، المحركات والمحامل، ومعدات تقنية المعلومات عند الطلب.",
    hoursShort: "يومياً 10:00 - 18:00 بتوقيت الإمارات",
    saveContact: "حفظ جهة الاتصال",
    savedContact: "تم الحفظ",
    whatsapp: "واتساب",
    callPrimary: "مكتب المبيعات",
    callSecondary: "خط مباشر",
    emailLabel: "البريد الإلكتروني",
    shareLabel: "مشاركة البطاقة",
    copiedLabel: "تم النسخ",
    supplyHeading: "مجالات التوريد",
    supplyTags: [
      "أتمتة المباني KNX",
      "أجهزة PLC والتحكم الصناعي",
      "القواطع ولوحات التوزيع",
      "المحركات والمحامل الصناعية",
      "الحساسات ومزودات الطاقة",
      "معدات IT عند الطلب",
    ],
    locationHeading: "الموقع والاتجاهات",
    addressTitle: "Eternity Hub، مركز الأعمال",
    addressFull:
      "78H6+CVM محطة حافلات المرر الجديد 1، شارع عمر بن الخطاب، بالقرب من شارع الخليج، المرر، ديرة، دبي، الإمارات",
    hoursFull: "الأحد إلى السبت · 10:00 - 18:00 بتوقيت الإمارات",
    openMaps: "فتح في خرائط جوجل",
    directions: "الاتجاهات",
    exploreHeading: "تصفح وتواصل",
    exploreSub: "اختر القسم الذي ترغب بزيارته",
    links: [
      {
        key: "website",
        to: "/ar",
        title: "الموقع الرئيسي",
        meta: "plumsnpearls.com",
        icon: "globe",
      },
      {
        key: "products",
        to: "/ar/products",
        title: "كتالوج المنتجات",
        meta: "122+ صنفاً",
        icon: "package",
      },
      {
        key: "brands",
        to: "/ar/brands",
        title: "العلامات التجارية",
        meta: "97+ علامة",
        icon: "layers",
      },
      {
        key: "sourcing",
        to: "/ar/sourcing",
        title: "منتجات عند الطلب",
        meta: "IT وقطع OEM",
        icon: "sparkles",
      },
      {
        key: "about",
        to: "/ar/about",
        title: "عن الشركة",
        meta: "من نحن",
        icon: "building",
      },
      {
        key: "contact",
        to: "/ar/contact",
        title: "طلب عرض سعر",
        meta: "نموذج RFQ / BOQ",
        icon: "rfq",
      },
    ],
    regionsHeading: "نطاق التوريد",
    regions: "الإمارات · السعودية · قطر · عُمان · البحرين · الكويت · الأردن · تصدير عالمي",
    footerNote: "بطاقة تواصل رقمية عبر رمز QR",
    waPrefill:
      "مرحباً شركة بلومز آند بيرلز ش.م.ح، قمت بمسح بطاقة QR وأرغب بالتواصل معكم.",
    langSwitchLabel: "EN",
    langSwitchTo: "/card",
  },
};

function renderExploreIcon(name) {
  const cls = "h-4 w-4 text-[#d4a24e]";
  switch (name) {
    case "globe":
      return <Globe className={cls} />;
    case "package":
      return <Package className={cls} />;
    case "layers":
      return <Layers className={cls} />;
    case "sparkles":
      return <Sparkles className={cls} />;
    case "building":
      return <Building2 className={cls} />;
    case "rfq":
      return <FileSpreadsheet className={cls} />;
    default:
      return <Compass className={cls} />;
  }
}

function buildVCard() {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:;Plums and Pearls FZE LLC;;;",
    "FN:Plums and Pearls FZE LLC",
    "ORG:Plums and Pearls FZE LLC",
    "TITLE:B2B Automation, Switchgear & IT Sourcing",
    `TEL;TYPE=WORK,VOICE:${CONTACT.phonePrimary.replace(/\s+/g, "")}`,
    `TEL;TYPE=CELL,VOICE:${CONTACT.phoneSecondary.replace(/\s+/g, "")}`,
    `EMAIL;TYPE=WORK,INTERNET:${CONTACT.email}`,
    "ADR;TYPE=WORK:;;Eternity Hub, Business Centre, Omar Bin Al Khattab St, Al Murar, Deira;Dubai;Dubai;;United Arab Emirates",
    "URL:https://plumsnpearls.com/",
    `NOTE:Daily 10:00-18:00 GST | Google Maps: ${CONTACT.mapsUrl}`,
    "END:VCARD",
  ];
  return `${lines.join("\r\n")}\r\n`;
}

export function CardPage() {
  const location = useLocation();
  const isArabic = location.pathname === "/ar/card" || location.pathname.startsWith("/ar/card/");
  const lang = isArabic ? "ar" : "en";
  const copy = CARD_COPY[lang];
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const phonePrimaryHref = `tel:${CONTACT.phonePrimary.replace(/\s+/g, "")}`;
  const phoneSecondaryHref = `tel:${CONTACT.phoneSecondary.replace(/\s+/g, "")}`;
  const whatsappHref = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(copy.waPrefill)}`;
  const mailHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Inquiry via Plums & Pearls QR Contact Card")}`;

  const handleSaveVCard = () => {
    const vcard = buildVCard();
    const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Plums-and-Pearls-Dubai.vcf";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setSaved(true);
    setTimeout(() => setSaved(false), 2600);
  };

  const handleShare = async () => {
    const shareUrl = isArabic ? `${CARD_CANONICAL_URL.replace("/card", "/ar/card")}` : CARD_CANONICAL_URL;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: CONTACT.company,
          text: `${CONTACT.company} | ${CONTACT.addressLine2}`,
          url: shareUrl,
        });
        return;
      } catch {
        // User dismissed share sheet; fall through to copy only if unsupported
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      const input = document.createElement("input");
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  const localizedHome = buildLocalizedPath("/", lang);

  return (
    <div className="min-h-screen bg-[#120d19] text-[#faf9f6] selection:bg-[#c4923e]/30 selection:text-amber-100">
      <SeoHead
        title={copy.seoTitle}
        description={copy.seoDesc}
        path="/card"
        lang={lang}
        noindex
        robots="noindex, nofollow"
        hasArabicTranslation={false}
      />

      {/* Ambient luxury-plum + warm gold backdrop */}
      <div className="relative min-h-screen overflow-hidden px-3 py-5 sm:px-6 sm:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 75% 45% at 50% 0%, rgba(122, 37, 94, 0.42), transparent 70%), radial-gradient(ellipse 55% 40% at 85% 30%, rgba(196, 146, 62, 0.14), transparent 70%), radial-gradient(ellipse 60% 45% at 15% 85%, rgba(91, 29, 72, 0.30), transparent 70%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #d4a24e 1px, transparent 1px), linear-gradient(to bottom, #d4a24e 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <main className="relative mx-auto w-full max-w-[480px]">
          <div className="overflow-hidden rounded-[2rem] border border-[#d4a24e]/25 bg-[#191124]/92 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.75)] backdrop-blur-xl">
            {/* Top accent bar */}
            <div
              aria-hidden="true"
              className="h-1.5 w-full"
              style={{
                background: "linear-gradient(90deg, #5b1d48 0%, #c4923e 50%, #5b1d48 100%)",
              }}
            />

            {/* Header section */}
            <div className="relative px-5 pb-6 pt-5 sm:px-7">
              <div className="mb-5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a24e]/35 bg-[#d4a24e]/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-amber-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {copy.badge}
                </span>
                <Link
                  to={copy.langSwitchTo}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-stone-200 transition hover:border-[#d4a24e]/50 hover:bg-[#d4a24e]/15 hover:text-amber-200"
                >
                  <Globe className="h-3.5 w-3.5 text-[#d4a24e]" />
                  {copy.langSwitchLabel}
                </Link>
              </div>

              <div className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-3xl border border-[#d4a24e]/45 bg-white p-2 shadow-[0_12px_36px_-8px_rgba(196,146,62,0.4)]">
                  <img
                    src={LOGO_URL}
                    alt="Plums and Pearls FZE LLC logo"
                    width="80"
                    height="80"
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                </div>

                <h1 className="text-[1.65rem] font-extrabold leading-tight tracking-tight text-white">
                  {copy.company}
                </h1>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#d4a24e]">
                  {copy.legal}
                </p>

                <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-stone-300">
                  {copy.tagline}
                </p>

                <div className="mt-3.5 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[11.5px] text-stone-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#d4a24e]" />
                    {copy.hoursShort}
                  </span>
                </div>
              </div>

              {/* Primary conversion buttons */}
              <div className="mt-6 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleSaveVCard}
                  className="hover-btn-glow inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#c4923e] via-[#d8ad5e] to-[#c4923e] px-4 py-3 text-sm font-extrabold text-[#16101f] shadow-lg shadow-[#c4923e]/20 transition hover:brightness-105 active:scale-[0.98] cursor-pointer"
                >
                  {saved ? <Check className="h-4 w-4 shrink-0" /> : <UserPlus className="h-4 w-4 shrink-0" />}
                  <span>{saved ? copy.savedContact : copy.saveContact}</span>
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#16a34a] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/40 transition hover:bg-[#15803d] active:scale-[0.98]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>{copy.whatsapp}</span>
                </a>
              </div>

              {/* Quick contact rows - full untruncated readability on mobile & desktop */}
              <div className="mt-3 grid grid-cols-1 gap-2">
                <a
                  href={phonePrimaryHref}
                  className="hover-card-dark flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 transition hover:border-[#d4a24e]/45 hover:bg-white/[0.07]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#5b1d48]/70 text-amber-300">
                      <Phone className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-stone-400">{copy.callPrimary}</div>
                      <div dir="ltr" className="text-[13px] font-bold tracking-wide text-white">+971 55 865 2898</div>
                    </div>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-stone-500" />
                </a>

                <a
                  href={phoneSecondaryHref}
                  className="hover-card-dark flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 transition hover:border-[#d4a24e]/45 hover:bg-white/[0.07]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#5b1d48]/70 text-amber-300">
                      <Phone className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-stone-400">{copy.callSecondary}</div>
                      <div dir="ltr" className="text-[13px] font-bold tracking-wide text-white">+971 55 566 0189</div>
                    </div>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-stone-500" />
                </a>

                <a
                  href={mailHref}
                  className="hover-card-dark flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 transition hover:border-[#d4a24e]/45 hover:bg-white/[0.07]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#5b1d48]/70 text-amber-300">
                      <Mail className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-stone-400">{copy.emailLabel}</div>
                      <div dir="ltr" className="break-all text-[13px] font-bold text-white">{CONTACT.email}</div>
                    </div>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-stone-500" />
                </a>

                <button
                  type="button"
                  onClick={handleShare}
                  className="hover-card-dark flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-start transition hover:border-[#d4a24e]/45 hover:bg-white/[0.07] cursor-pointer"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#5b1d48]/70 text-amber-300">
                      {copied ? <Check className="h-4 w-4" /> : typeof navigator !== "undefined" && navigator.share ? <Share2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-stone-400">
                        {copied ? copy.copiedLabel : copy.shareLabel}
                      </div>
                      <div dir="ltr" className="text-[13px] font-bold text-white">plumsnpearls.com/card</div>
                    </div>
                  </div>
                  <Copy className="h-3.5 w-3.5 shrink-0 text-stone-500" />
                </button>
              </div>
            </div>

            <div className="mx-5 h-px bg-gradient-to-r from-transparent via-[#d4a24e]/25 to-transparent sm:mx-7" />

            {/* Core supply lines */}
            <section className="px-5 py-5 sm:px-7">
              <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#d4a24e]">
                {copy.supplyHeading}
              </h2>
              <div className="flex flex-wrap gap-2">
                {copy.supplyTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[12px] font-medium text-stone-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </section>

            <div className="mx-5 h-px bg-gradient-to-r from-transparent via-[#d4a24e]/25 to-transparent sm:mx-7" />

            {/* Office & Google Maps embed */}
            <section className="px-5 py-5 sm:px-7">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#d4a24e]">
                  {copy.locationHeading}
                </h2>
                <a
                  href={CONTACT.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[#d4a24e]/40 bg-[#d4a24e]/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200 transition hover:bg-[#d4a24e]/20"
                >
                  <Navigation className="h-3 w-3" />
                  {copy.directions}
                </a>
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
                <div className="h-44 w-full bg-[#241a32]">
                  <iframe
                    title="Plums and Pearls FZE LLC · Deira, Dubai Map"
                    src={CARD_MAP_EMBED_URL}
                    width="100%"
                    height="100%"
                    style={{ width: "100%", height: "100%", display: "block" }}
                    className="border-0"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <div className="p-3.5">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#d4a24e]" />
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-white">{copy.addressTitle}</p>
                      <p className="mt-0.5 text-[12px] leading-relaxed text-stone-400">
                        {copy.addressFull}
                      </p>
                      <p className="mt-1.5 text-[11.5px] font-medium text-amber-200/90">
                        {copy.hoursFull}
                      </p>
                    </div>
                  </div>
                  <a
                    href={CONTACT.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#d4a24e]/35 bg-[#5b1d48]/55 px-3.5 py-2.5 text-xs font-bold text-amber-100 transition hover:border-[#d4a24e]/60 hover:bg-[#5b1d48]/80"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#d4a24e]" />
                    <span>{copy.openMaps}</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                  </a>
                </div>
              </div>
            </section>

            <div className="mx-5 h-px bg-gradient-to-r from-transparent via-[#d4a24e]/25 to-transparent sm:mx-7" />

            {/* Explore links hub */}
            <section className="px-5 py-5 sm:px-7">
              <div className="mb-3">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#d4a24e]">
                  {copy.exploreHeading}
                </h2>
                <p className="mt-0.5 text-[12px] text-stone-400">{copy.exploreSub}</p>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {copy.links.map((item) => (
                  <Link
                    key={item.key}
                    to={item.to}
                    className="hover-card-dark group flex items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3 transition hover:border-[#d4a24e]/50 hover:bg-white/[0.08]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#5b1d48]/60 transition group-hover:bg-[#5b1d48]">
                        {renderExploreIcon(item.icon)}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-bold text-white group-hover:text-amber-200">
                          {item.title}
                        </div>
                        <div className="truncate text-[11px] text-stone-400">{item.meta}</div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-white/10 bg-[#130d1c] px-5 py-4 text-center sm:px-7">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#d4a24e]/90">
                {copy.regionsHeading}
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-stone-400">{copy.regions}</p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-stone-500">
                <span>© 2026 Plums and Pearls FZE LLC</span>
                <span aria-hidden="true">·</span>
                <Link to={localizedHome} className="text-stone-400 underline-offset-2 hover:text-amber-200 hover:underline">
                  {copy.footerNote}
                </Link>
              </div>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
