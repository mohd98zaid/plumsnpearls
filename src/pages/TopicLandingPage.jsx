import React, { useEffect } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, CheckCircle2, Info, MessageCircle, PackageSearch } from "lucide-react";
import { CONTACT } from "../catalog.js";
import { OnRequestSection } from "../components/OnRequestSection.jsx";
import SeoHead from "../components/SeoHead.jsx";
import { Breadcrumbs } from "../seo/components/Breadcrumbs.jsx";
import { slugify } from "../seo/config/site.config.js";
import { buildLocalizedPath } from "../seo/config/languages.config.js";
import {
  INDUSTRY_PAGES,
  SOLUTION_PAGES,
  SOURCING_PAGES,
  getPillarByRoute,
} from "../seo/data/pillars.js";
import { buildBreadcrumbSchema, wrapGraph } from "../seo/core/schema.js";
import { useBoq } from "../context/BoqContext.jsx";
import { useLang } from "../context/LanguageContext.jsx";
import { NotFoundPage } from "./NotFoundPage.jsx";

export function TopicLandingPage({ group }) {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const { requestProduct } = useBoq();
  const { t, lang } = useLang();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const lp = (p) => buildLocalizedPath(p, effectiveLang);

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam && qParam.trim()) {
      requestProduct(qParam.trim());
    }
  }, [searchParams, requestProduct]);

  const pool =
    group === "industries"
      ? INDUSTRY_PAGES
      : group === "solutions"
        ? SOLUTION_PAGES
        : SOURCING_PAGES;

  const groupLabel =
    group === "industries"
      ? t("topicLanding.industriesCrumb")
      : group === "solutions"
        ? t("topicLanding.solutionsCrumb")
        : t("topicLanding.sourcingCrumb");

  const activeSlug = slug || (group === "sourcing" ? "index" : null);

  if (!activeSlug) {
    const idxPath = `/${group}`;
    const idxTitle = `${groupLabel} Hardware Supply in Dubai & UAE | Plums & Pearls`;
    const idxDesc = `Verified B2B component supply across ${groupLabel.toLowerCase()} for contractors, panel builders, and hospitality projects across UAE & GCC.`;
    return (
      <>
        <SeoHead
          title={idxTitle}
          description={idxDesc}
          path={idxPath}
          lang={effectiveLang}
          jsonLd={wrapGraph([
            buildBreadcrumbSchema([
              { name: "Home", path: lp("/") },
              { label: groupLabel, name: groupLabel, path: lp(idxPath) },
            ]),
          ])}
        />
        <section className="bg-arch-grid border-b border-stone-200/80 py-9 sm:py-12">
          <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
            <Breadcrumbs lang={effectiveLang} items={[{ label: groupLabel }]} />
            <h1 className="text-2xl font-bold text-[#16121d] sm:text-4xl">
              {t("topicLanding.supplyTitle", { label: groupLabel })}
            </h1>
            <p className="mt-2 max-w-2xl text-xs text-stone-600 sm:text-sm">
              {t("topicLanding.indexDesc")}
            </p>
          </div>
        </section>

        <section className="bg-white py-9 sm:py-12">
          <div className="mx-auto grid max-w-7xl gap-4 px-3.5 sm:grid-cols-2 sm:px-6 lg:px-8">
            {pool.map((item) => (
              <Link
                key={item.slug}
                to={lp(`/${group}/${item.slug}`)}
                className="group rounded-3xl border border-stone-200 bg-[#faf9f6] p-6 transition hover:border-[#5b1d48]/40 hover:bg-white hover:shadow-md"
              >
                <span className="text-[11px] font-semibold text-[#5b1d48]">
                  {item.eyebrow}
                </span>
                <h2 className="mt-2 text-lg font-bold text-[#16121d] group-hover:text-[#5b1d48]">
                  {effectiveLang === "ar" ? item.arName || item.name : item.name}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-stone-600 sm:text-sm">
                  {effectiveLang === "ar" ? item.arSummary || item.summary : item.summary}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#5b1d48]">
                  {t("topicLanding.exploreScope")} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </>
    );
  }

  const pillarType = group === "industries" ? "industry" : group === "solutions" ? "solution" : "sourcing";
  const item = getPillarByRoute(pillarType, activeSlug);
  if (!item) {
    return <NotFoundPage />;
  }

  const routePath = item.slug === "index" ? `/${group}` : `/${group}/${item.slug}`;
  const title = effectiveLang === "ar" ? item.arTitle || item.title : item.title;
  const desc = effectiveLang === "ar" ? item.arDescription || item.description : item.description;
  const heading = effectiveLang === "ar" ? item.arName || item.name : item.name;
  const summary = effectiveLang === "ar" ? item.arSummary || item.summary : item.summary;

  return (
    <>
      <SeoHead
        title={title}
        description={desc}
        path={routePath}
        lang={effectiveLang}
        jsonLd={wrapGraph([
          buildBreadcrumbSchema([
            { name: "Home", path: lp("/") },
            { name: groupLabel, path: lp(`/${group}`) },
            ...(item.slug === "index" ? [] : [{ name: heading, path: lp(routePath) }]),
          ]),
        ])}
      />

      <section className="bg-arch-grid border-b border-stone-200/80 py-9 sm:py-12">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <Breadcrumbs
            lang={effectiveLang}
            items={
              item.slug === "index"
                ? [{ label: groupLabel }]
                : [{ label: groupLabel, to: `/${group}` }, { label: heading }]
            }
          />
          <span className="text-xs font-semibold text-[#5b1d48]">
            {item.eyebrow}
          </span>
          <h1 className="mt-2 max-w-3xl text-2xl font-bold text-[#16121d] sm:text-4xl">{heading}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-stone-600 sm:text-base">{summary}</p>
        </div>
      </section>

      <section className="bg-white py-9 sm:py-12">
        <div className="mx-auto max-w-7xl space-y-8 px-3.5 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-stone-700 sm:text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#b9893e]" />
            <span>{item.scopeNote}</span>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-stone-200 bg-[#faf9f6] p-6">
              <h2 className="text-base font-bold text-[#16121d]">{t("topicLanding.supportedScope")}</h2>
              <ul className="mt-3 space-y-2.5">
                {(item.highlights || []).map((h) => (
                  <li key={h} className="flex items-start gap-2 text-xs leading-relaxed text-stone-700 sm:text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-[#faf9f6] p-6">
              <h2 className="text-base font-bold text-[#16121d]">{t("topicLanding.catsAndBrands")}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {(item.categorySlugs || []).map((cSlug) => (
                  <Link
                    key={cSlug}
                    to={lp(`/categories/${cSlug}`)}
                    className="rounded-full border border-[#5b1d48]/25 bg-white px-3.5 py-1 text-xs font-semibold text-[#5b1d48] hover:bg-[#5b1d48] hover:text-white"
                  >
                    {cSlug}
                  </Link>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {(item.brandNames || []).map((bName) => (
                  <Link
                    key={bName}
                    to={lp(`/brands/${slugify(bName)}`)}
                    className="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-semibold text-stone-700 hover:border-[#5b1d48]"
                  >
                    {bName}
                  </Link>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
                    `Hello Plums & Pearls, I would like a commercial quotation for: ${heading}`
                  )}`}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t("topicLanding.whatsappDesk")}
                </a>
                <Link
                  to={lp("/contact")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#16121d] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#5b1d48]"
                >
                  {t("topicLanding.openRfq")}
                </Link>
                <a
                  href="#on-request"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#5b1d48]/30 bg-white px-5 py-2.5 text-xs font-bold text-[#5b1d48] hover:border-[#5b1d48] hover:bg-[#5b1d48] hover:text-white"
                >
                  <PackageSearch className="h-4 w-4" />
                  {effectiveLang === "ar" ? "اطلب منتجاً غير مدرج" : "Raise a Custom Request"}
                </a>
              </div>
            </div>
          </div>

          {group === "sourcing" && (
            <div className="border-t border-stone-200 pt-6">
              <h2 className="mb-3 text-sm font-bold text-[#16121d]">{t("topicLanding.allSourcing")}</h2>
              <div className="flex flex-wrap gap-2">
                {SOURCING_PAGES.map((s) => (
                  <Link
                    key={s.slug}
                    to={lp(s.slug === "index" ? "/sourcing" : `/sourcing/${s.slug}`)}
                    className="rounded-full border border-stone-200 bg-[#faf9f6] px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-[#5b1d48]"
                  >
                    {effectiveLang === "ar" ? s.arName || s.name : s.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <OnRequestSection compact />
    </>
  );
}
