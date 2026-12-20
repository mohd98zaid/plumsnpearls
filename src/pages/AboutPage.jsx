import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Cpu,
  Globe,
  Layers,
  MapPin,
  MessageCircle,
  Server,
  ShieldCheck,
  Zap,
} from "lucide-react";
const logoImg = `${import.meta.env.BASE_URL}img/logo.webp`;
import SeoHead from "../components/SeoHead.jsx";
import { CONTACT, STATIC_BRANDS, STATIC_PRODUCTS } from "../catalog.js";
import { buildLocalizedPath } from "../seo/config/languages.config.js";
import { useLang } from "../context/LanguageContext.jsx";

export function AboutPage() {
  const { t, tObj, lang } = useLang();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const lp = (p) => buildLocalizedPath(p, effectiveLang);
  const pillarIcons = [ShieldCheck, Globe, Zap, Layers];
  const pillars = (tObj("about.pillars") || []).map((p, idx) => ({
    ...p,
    icon: pillarIcons[idx % pillarIcons.length],
  }));
  const countries = tObj("why.countries") || ["AE · UAE", "SA · Saudi Arabia", "QA · Qatar", "OM · Oman", "JO · Jordan"];

  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `https://plumsnpearls.com${lp("/about")}#webpage`,
        url: `https://plumsnpearls.com${lp("/about")}`,
        name: "About Us | Plums and Pearls FZE LLC · Dubai, UAE",
        isPartOf: { "@id": "https://plumsnpearls.com/#website" },
        about: { "@id": "https://plumsnpearls.com/#organization" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `https://plumsnpearls.com${lp("/")}` },
          { "@type": "ListItem", position: 2, name: "About Us", item: `https://plumsnpearls.com${lp("/about")}` },
        ],
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={
          effectiveLang === "ar"
            ? "من نحن | بلومز آند بيرلز دبي"
            : "About Plums & Pearls Dubai | Hardware Supply"
        }
        description={`Based in Deira, Dubai, Plums and Pearls supplies ${STATIC_PRODUCTS.length}+ KNX automation, PLC, switchgear, and IT hardware lines across UAE and MENA.`}
        path="/about"
        lang={effectiveLang}
        jsonLd={aboutJsonLd}
      />

      {/* 1. Light Architectural Split Intro matching Site Brand Flow */}
      <section className="bg-arch-grid relative overflow-hidden border-b border-stone-200/80 py-7 sm:py-14">
        <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-[#5b1d48]/10 blur-[110px]" />
        <div className="pointer-events-none absolute right-0 top-10 h-72 w-72 rounded-full bg-[#b9893e]/12 blur-[110px]" />

        <div className="relative mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="mb-3 flex items-center gap-2 text-xs font-medium text-stone-500">
            <Link to={lp("/")} className="hover:text-[#5b1d48]">{t("nav.home")}</Link>
            <span>/</span>
            <span className="font-semibold text-[#5b1d48]">{t("pages.aboutCrumb")}</span>
          </div>

          <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#5b1d48]/20 bg-white px-3 py-1 text-[11px] font-semibold text-[#5b1d48] shadow-sm">
                <span className="h-2 w-2 rounded-full bg-[#5b1d48]" />
                {t("about.whoEyebrow")} · {t("about.hqCity")}
              </span>

              <h1 className="mt-3 text-2xl font-bold leading-tight text-[#16121d] sm:mt-4 sm:text-5xl">
                {t("pages.aboutTitle")}
              </h1>

              <p className="mt-3 text-xs leading-relaxed text-stone-600 sm:mt-4 sm:text-base">
                {t("about.whoP1")}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5 sm:mt-5">
                {countries.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#16121d] shadow-2xs"
                  >
                    <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                    {c}
                  </span>
                ))}
              </div>

              <div className="mt-5 flex flex-col gap-2 sm:mt-7 sm:flex-row sm:flex-wrap sm:gap-3">
                <Link
                  to={lp("/products")}
                  className="hover-btn-glow inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#16121d] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#5b1d48] sm:px-6 sm:py-3"
                >
                  {t("about.browseCta")}
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
                <Link
                  to={lp("/contact")}
                  className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-stone-300 bg-white px-4 py-2.5 text-xs font-bold text-[#16121d] transition hover:border-[#5b1d48] hover:text-[#5b1d48] sm:px-6 sm:py-3"
                >
                  {t("about.reqQuote")}
                </Link>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <div className="bg-dark-grid relative overflow-hidden rounded-[24px] border border-[#5b1d48]/30 bg-[#16101f] p-4 text-white shadow-[0_24px_60px_rgba(22,18,29,0.18)] sm:rounded-[26px] sm:p-6">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-300/70 to-transparent"
                />
                <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#7a2460]/45 blur-[65px]" />
                <div className="pointer-events-none absolute -bottom-12 -left-10 h-40 w-40 rounded-full bg-amber-400/20 blur-[65px]" />

                <div className="relative flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-200">
                    <Building2 className="h-3 w-3 shrink-0" />
                    Deira, Dubai · Trade Desk
                  </span>
                  <span className="rounded-full border border-emerald-400/25 bg-emerald-500/12 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                    10:00 - 18:00 GST
                  </span>
                </div>

                <div className="relative mt-4 grid grid-cols-2 gap-2 sm:gap-3">
                  {[
                    { icon: Layers, title: "KNX & Smart Building", sub: "Keypads, Actuators, DALI-2" },
                    { icon: Cpu, title: "Industrial PLC & Drives", sub: "SCADA, I/O, Switchgear" },
                    { icon: Zap, title: "AC Motors & Bearings", sub: "IEC/NEMA & Industrial Units" },
                    { icon: Server, title: "Enterprise IT on RFQ", sub: "Switches, Racks, UPS, CCTV" },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="group hover-card-dark min-w-0 rounded-2xl border border-white/10 bg-white/[0.05] p-2.5 backdrop-blur-sm sm:p-3.5"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-300/15 text-amber-200 transition group-hover:scale-105 group-hover:bg-amber-300/25">
                          <Icon className="h-4 w-4" />
                        </div>
                        <p className="mt-2 text-xs font-bold leading-snug text-white sm:mt-2.5 sm:text-sm">{item.title}</p>
                        <p className="mt-0.5 text-[10px] leading-snug text-stone-300 sm:text-[11px]">{item.sub}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="relative mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#120d19]/90 px-3.5 py-2.5 backdrop-blur-xl">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white p-1">
                      <img src={logoImg} alt="Plums and Pearls Emblem" width={32} height={32} className="h-full w-full object-contain" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                        {t("about.hqLabel")}
                      </p>
                      <p className="truncate text-xs font-bold text-white sm:text-sm">
                        {t("footer.addressLine1")}, {t("about.hqCity")}
                      </p>
                    </div>
                  </div>
                  <a
                    href={`https://wa.me/${CONTACT.whatsappNumber}`}
                    target="_blank"
                    rel="noopener"
                    className="hover-btn-glow hidden shrink-0 items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500 sm:inline-flex"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    {t("header.whatsapp")}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Dark Obsidian Engineering Supply Matrix + Vision & Mission */}
      <section className="bg-dark-grid bg-[#16101f] py-8 text-white sm:py-14">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                {t("about.visionEyebrow")}
              </span>
              <h2 className="mt-1.5 text-2xl font-bold text-white sm:text-4xl">
                {t("about.whoTitle")}
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-stone-300 sm:text-sm">
                {t("about.whoP2")}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
                {[
                  { icon: Layers, val: `${STATIC_BRANDS.length}+`, label: t("hero.statBrands") },
                  { icon: Building2, val: `${STATIC_PRODUCTS.length}+`, label: t("hero.statSkus") },
                  { icon: Cpu, val: "KNX", label: "DALI · PLC" },
                  { icon: Server, val: "IT", label: t("hero.statCustomSub") },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.val}
                      className="rounded-2xl border border-white/10 bg-white/[0.05] p-2.5 text-center backdrop-blur-md sm:p-3.5"
                    >
                      <Icon className="mx-auto mb-1 h-4 w-4 text-amber-300" />
                      <div className="font-display text-base font-bold text-white sm:text-xl">{stat.val}</div>
                      <div className="truncate text-[10px] text-stone-400">{stat.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
              <article className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-md sm:rounded-3xl sm:p-6">
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-300 to-[#b9893e]" />
                <span className="font-mono text-[11px] font-bold text-amber-300">{t("about.visionTag")}</span>
                <h3 className="mt-1.5 text-lg font-bold text-white">{t("about.visionTitle")}</h3>
                <p className="mt-2 text-xs leading-relaxed text-stone-300 sm:text-sm">
                  {t("about.visionText")}
                </p>
              </article>

              <article className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-md sm:rounded-3xl sm:p-6">
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#a83882] to-[#5b1d48]" />
                <span className="font-mono text-[11px] font-bold text-amber-200">{t("about.missionTag")}</span>
                <h3 className="mt-1.5 text-lg font-bold text-white">{t("about.missionTitle")}</h3>
                <p className="mt-2 text-xs leading-relaxed text-stone-300 sm:text-sm">
                  {t("about.missionText")}
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Capabilities + Direct Dubai Dispatch CTA */}
      <section className="bg-white py-8 sm:py-14">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#5b1d48]">
                {t("about.capEyebrow")}
              </span>
              <h2 className="mt-1.5 text-xl font-bold text-[#16121d] sm:text-4xl">
                {t("about.capHeading")}
              </h2>
            </div>
            <Link
              to={lp("/brands")}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-[#faf9f6] px-4 py-2 text-xs font-bold text-[#16121d] transition hover:border-[#5b1d48] hover:text-[#5b1d48]"
            >
              {t("about.brandsCta")} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-2xl border border-stone-200 bg-[#faf9f6] p-3.5 transition hover:border-[#5b1d48]/30 hover:shadow-sm sm:rounded-3xl sm:p-5"
                >
                  <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-[#5b1d48] text-amber-200 sm:mb-3 sm:h-10 sm:w-10 sm:rounded-2xl">
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <h3 className="text-xs font-bold text-[#16121d] sm:text-base">{item.title}</h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-stone-600 sm:mt-1.5 sm:text-sm">{item.desc}</p>
                </article>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#5b1d48]/20 bg-[#faf9f6] p-4 sm:mt-8 sm:rounded-3xl sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#5b1d48]/10 text-[#5b1d48]">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#16121d] sm:text-sm">
                  {CONTACT.company} · {t("about.hqCity")}
                </p>
                <p className="text-[11px] text-stone-600 sm:text-xs">
                  {t("footer.addressLine1")} · {CONTACT.phonePrimary} · {CONTACT.email}
                </p>
              </div>
            </div>
            <Link
              to={lp("/contact")}
              className="inline-flex items-center gap-2 rounded-full bg-[#5b1d48] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#461537]"
            >
              {t("about.reqQuote")} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
