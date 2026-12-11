import React from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import SeoHead from "../components/SeoHead.jsx";
import { Breadcrumbs } from "../seo/components/Breadcrumbs.jsx";
import { buildLocalizedPath } from "../seo/config/languages.config.js";
import { KNOWLEDGE_ARTICLES, getArticleBySlug } from "../seo/data/knowledge.js";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildTechArticleSchema,
  wrapGraph,
} from "../seo/core/schema.js";
import { useLang } from "../context/LanguageContext.jsx";
import { NotFoundPage } from "./NotFoundPage.jsx";

export function KnowledgePage() {
  const { slug } = useParams();
  const { lang } = useLang();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const lp = (p) => buildLocalizedPath(p, effectiveLang);

  if (!slug) {
    const title =
      effectiveLang === "ar"
        ? "مركز المعرفة الهندسية لأتمتة المباني والصناعة | بلومز آند بيرلز"
        : "Engineering Knowledge Center: KNX, PLC, DALI-2 & BOQ Guides | Plums & Pearls";
    const desc =
      "Practical procurement and engineering guides covering KNX topology, BACnet vs Modbus, DALI-2 tunable white lighting, hospitality GRMS, PLC sizing, and OEM part identification.";

    return (
      <>
        <SeoHead
          title={title}
          description={desc}
          path="/knowledge"
          lang={effectiveLang}
          jsonLd={wrapGraph([
            buildBreadcrumbSchema([
              { name: "Home", path: lp("/") },
              { name: "Knowledge Center", path: lp("/knowledge") },
            ]),
          ])}
        />
        <section className="bg-arch-grid border-b border-stone-200/80 py-9 sm:py-12">
          <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
            <Breadcrumbs lang={effectiveLang} items={[{ label: effectiveLang === "ar" ? "مركز المعرفة" : "Knowledge Center" }]} />
            <h1 className="text-2xl font-bold text-[#16121d] sm:text-4xl">
              {effectiveLang === "ar" ? "مركز المعرفة التقنية الهندسية" : "Technical Automation & Procurement Knowledge Center"}
            </h1>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-stone-600 sm:text-sm">{desc}</p>
          </div>
        </section>

        <section className="bg-white py-9 sm:py-12">
          <div className="mx-auto grid max-w-7xl gap-4 px-3.5 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
            {KNOWLEDGE_ARTICLES.map((a) => (
              <Link
                key={a.slug}
                to={lp(`/knowledge/${a.slug}`)}
                className="group flex flex-col justify-between rounded-3xl border border-stone-200 bg-[#faf9f6] p-6 transition hover:border-[#5b1d48]/40 hover:bg-white hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#5b1d48]">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5" /> Technical Guide
                    </span>
                    <span className="inline-flex items-center gap-1 text-stone-500">
                      <Clock className="h-3 w-3" /> {a.readMinutes} min
                    </span>
                  </div>
                  <h2 className="mt-2 text-base font-bold text-[#16121d] group-hover:text-[#5b1d48]">
                    {effectiveLang === "ar" ? a.arTitle || a.title : a.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-stone-600">
                    {effectiveLang === "ar" ? a.arDirectAnswer || a.description : a.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#5b1d48]">
                  Read Guide <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </>
    );
  }

  const art = getArticleBySlug(slug);
  if (!art) {
    return <NotFoundPage />;
  }

  const path = `/knowledge/${art.slug}`;
  const title = effectiveLang === "ar" ? art.arTitle || art.title : art.title;
  const description = effectiveLang === "ar" ? art.arDescription || art.description : art.description;
  const directAnswer = effectiveLang === "ar" ? art.arDirectAnswer || art.directAnswer : art.directAnswer;

  const jsonLd = wrapGraph([
    buildTechArticleSchema(art, lp(path), effectiveLang),
    buildFaqSchema(art.faqs || []),
    buildBreadcrumbSchema([
      { name: "Home", path: lp("/") },
      { name: "Knowledge Center", path: lp("/knowledge") },
      { name: title, path: lp(path) },
    ]),
  ]);

  return (
    <>
      <SeoHead
        title={`${title} | Plums & Pearls`}
        description={description}
        path={path}
        lang={effectiveLang}
        type="article"
        jsonLd={jsonLd}
      />

      <article className="bg-white py-9 sm:py-12">
        <div className="mx-auto max-w-4xl px-3.5 sm:px-6 lg:px-8">
          <Breadcrumbs
            lang={effectiveLang}
            items={[
              { label: effectiveLang === "ar" ? "مركز المعرفة" : "Knowledge Center", to: "/knowledge" },
              { label: title },
            ]}
          />

          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-stone-500">
            <span>By Plums and Pearls FZE LLC Engineering Supply Desk</span>
            <span>·</span>
            <time dateTime={art.updatedAt}>Updated {art.updatedAt}</time>
            <span>·</span>
            <span>{art.readMinutes} min read</span>
          </div>

          <h1 className="mt-3 text-2xl font-bold leading-tight text-[#16121d] sm:text-4xl">
            {title}
          </h1>

          <div className="mt-6 rounded-3xl border border-[#5b1d48]/20 bg-[#faf9f6] p-5 sm:p-6">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#5b1d48]">
              Direct Summary
            </p>
            <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#16121d] sm:text-base">
              {directAnswer}
            </p>
          </div>

          <div className="mt-7 space-y-6">
            {(art.sections || []).map((sec) => (
              <section key={sec.heading}>
                <h2 className="text-lg font-bold text-[#16121d] sm:text-xl">{sec.heading}</h2>
                <p className="mt-2 text-sm leading-relaxed text-stone-700 sm:text-base">{sec.body}</p>
              </section>
            ))}
          </div>

          {art.comparisonTable && (
            <div className="mt-8 overflow-x-auto rounded-2xl border border-stone-200">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#16121d] text-white">
                  <tr>
                    {art.comparisonTable.headers.map((h) => (
                      <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 bg-white">
                  {art.comparisonTable.rows.map((row, idx) => (
                    <tr key={idx}>
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-4 py-3 text-stone-700">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {(art.faqs || []).length > 0 && (
            <div className="mt-8 border-t border-stone-200 pt-7">
              <h2 className="text-lg font-bold text-[#16121d]">Frequently Asked Questions</h2>
              <div className="mt-3 space-y-3">
                {art.faqs.map((f) => (
                  <div key={f.q} className="rounded-2xl border border-stone-200 bg-[#faf9f6] p-4">
                    <h3 className="text-sm font-bold text-[#16121d]">{f.q}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600 sm:text-sm">{f.a}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-[#16101f] p-6 text-white">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-300">Hardware Procurement</p>
              <p className="mt-1 text-base font-bold">Ready to request BOQ pricing from Dubai?</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {art.categorySlug && (
                <Link
                  to={lp(`/categories/${art.categorySlug}`)}
                  className="rounded-full bg-amber-300 px-5 py-2.5 text-xs font-bold text-[#16121d]"
                >
                  Browse Related Hardware
                </Link>
              )}
              <Link
                to={lp("/contact")}
                className="rounded-full border border-white/25 px-5 py-2.5 text-xs font-bold text-white hover:border-amber-300"
              >
                Submit RFQ
              </Link>
            </div>
          </div>
        </div>
      </article>
    </>
  );
}
