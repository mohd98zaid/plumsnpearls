import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { STATIC_PRODUCTS, fetchProducts } from "../catalog.js";
import { ProductCard } from "../components/Cards.jsx";
import SeoHead from "../components/SeoHead.jsx";
import { Breadcrumbs } from "../seo/components/Breadcrumbs.jsx";
import { buildLocalizedPath } from "../seo/config/languages.config.js";
import {
  CATEGORY_TAXONOMY,
  getCategoryBySlug,
  matchProductsToTaxonomy,
} from "../seo/config/taxonomy.config.js";
import {
  buildBreadcrumbSchema,
  buildCollectionSchema,
  buildFaqSchema,
  wrapGraph,
} from "../seo/core/schema.js";
import { trackSeoEvent } from "../seo/core/analytics.js";
import { useLang } from "../context/LanguageContext.jsx";
import { NotFoundPage } from "./NotFoundPage.jsx";

export function CategoryDetailPage() {
  const { slug } = useParams();
  const { lang } = useLang();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const lp = (p) => buildLocalizedPath(p, effectiveLang);
  const [products, setProducts] = useState(STATIC_PRODUCTS);

  useEffect(() => {
    fetchProducts().then(setProducts);
  }, []);

  if (!slug) {
    const idxTitle =
      effectiveLang === "ar"
        ? "فئات معدات الأتمتة والكهرباء | بلومز آند بيرلز دبي"
        : "Automation, PLC & Switchgear Component Categories | Plums & Pearls Dubai";
    const idxDesc =
      "Browse normalized procurement categories: KNX automation, industrial PLCs, modular switchgear, DALI-2 lighting, presence sensors, power supplies, and enclosures.";
    const idxGraph = wrapGraph([
      buildCollectionSchema({
        urlPath: lp("/categories"),
        name: idxTitle,
        description: idxDesc,
        items: CATEGORY_TAXONOMY.map((c) => ({
          name: c.name,
          urlPath: lp(`/categories/${c.slug}`),
        })),
      }),
      buildBreadcrumbSchema([
        { name: "Home", path: lp("/") },
        { name: "Categories", path: lp("/categories") },
      ]),
    ]);

    return (
      <>
        <SeoHead title={idxTitle} description={idxDesc} path="/categories" lang={effectiveLang} jsonLd={idxGraph} />
        <section className="bg-arch-grid border-b border-stone-200/80 py-9 sm:py-12">
          <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
            <Breadcrumbs lang={effectiveLang} items={[{ label: effectiveLang === "ar" ? "الفئات" : "Categories" }]} />
            <h1 className="text-2xl font-bold text-[#16121d] sm:text-4xl">
              {effectiveLang === "ar" ? "فئات الأجهزة والمكونات الهندسية" : "Engineering Component Categories"}
            </h1>
            <p className="mt-2 max-w-2xl text-xs text-stone-600 sm:text-sm">
              Dedicated landing hubs organized by protocol, control layer, and procurement family.
            </p>
          </div>
        </section>

        <section className="bg-white py-9 sm:py-12">
          <div className="mx-auto grid max-w-7xl gap-4 px-3.5 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
            {CATEGORY_TAXONOMY.map((cat) => {
              const count = matchProductsToTaxonomy(products, cat).length;
              return (
                <Link
                  key={cat.slug}
                  to={lp(`/categories/${cat.slug}`)}
                  className="group flex flex-col justify-between rounded-3xl border border-stone-200 bg-[#faf9f6] p-6 transition hover:border-[#5b1d48]/40 hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#5b1d48]">
                      <span>{count} Components</span>
                      <span>{(cat.protocols || [])[0] || "OEM"}</span>
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-[#16121d] group-hover:text-[#5b1d48]">
                      {effectiveLang === "ar" ? cat.arName || cat.name : cat.name}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-stone-600">
                      {effectiveLang === "ar" ? cat.arDescription || cat.description : cat.description}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#5b1d48]">
                    Explore Category <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </>
    );
  }

  const category = getCategoryBySlug(slug);
  useEffect(() => {
    if (category) {
      trackSeoEvent("view_category", { slug: category.slug, name: category.name });
    }
  }, [category?.slug]);

  if (!category) {
    return <NotFoundPage />;
  }

  const matched = matchProductsToTaxonomy(products, category);
  const title = effectiveLang === "ar" ? category.arTitle || category.title : category.title;
  const description = effectiveLang === "ar" ? category.arDescription || category.description : category.description;
  const heading = effectiveLang === "ar" ? category.arName || category.name : category.name;
  const overview = effectiveLang === "ar" ? category.arOverview || category.overview : category.overview;
  const basePath = `/categories/${category.slug}`;

  const jsonLd = wrapGraph([
    buildCollectionSchema({
      urlPath: lp(basePath),
      name: title,
      description,
      items: matched.map((p) => ({
        name: p.name,
        urlPath: lp(`/product/${p.static_id || p.id}`),
      })),
    }),
    buildFaqSchema(category.faqs || []),
    buildBreadcrumbSchema([
      { name: "Home", path: lp("/") },
      { name: "Categories", path: lp("/categories") },
      { name: heading, path: lp(basePath) },
    ]),
  ]);

  return (
    <>
      <SeoHead
        title={title}
        description={description}
        path={basePath}
        lang={effectiveLang}
        image={category.image}
        jsonLd={jsonLd}
      />

      <section className="bg-arch-grid border-b border-stone-200/80 py-9 sm:py-12">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <Breadcrumbs
            lang={effectiveLang}
            items={[
              { label: effectiveLang === "ar" ? "الفئات" : "Categories", to: "/categories" },
              { label: heading },
            ]}
          />
          <h1 className="max-w-3xl text-2xl font-bold text-[#16121d] sm:text-4xl">{heading}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-stone-600 sm:text-base">
            {overview}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(category.protocols || []).map((proto) => (
              <span
                key={proto}
                className="rounded-full border border-[#5b1d48]/20 bg-white px-3 py-1 font-mono text-xs font-semibold text-[#5b1d48]"
              >
                {proto}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-9 sm:py-12">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          {(category.guidance || []).length > 0 && (
            <div className="mb-8 rounded-3xl border border-stone-200 bg-[#faf9f6] p-6">
              <h2 className="text-base font-bold text-[#16121d]">Procurement &amp; Selection Guidance</h2>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {category.guidance.map((g) => (
                  <li key={g} className="flex items-start gap-2 text-xs leading-relaxed text-stone-700 sm:text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#16121d]">
              {heading} Hardware ({matched.length} Items)
            </h2>
            <Link to={lp("/products")} className="inline-flex items-center gap-1 text-xs font-bold text-[#5b1d48] hover:underline">
              Open Full Searchable Catalog <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {matched.map((p) => (
              <ProductCard key={p.id || p.static_id || p.name} product={p} compact />
            ))}
          </div>

          {(category.faqs || []).length > 0 && (
            <div className="mt-10 border-t border-stone-200 pt-8">
              <h2 className="text-lg font-bold text-[#16121d]">Technical FAQs</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {category.faqs.map((faq) => (
                  <article key={faq.q} className="rounded-2xl border border-stone-200 bg-[#faf9f6] p-5">
                    <h3 className="text-sm font-bold text-[#16121d]">{faq.q}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-600 sm:text-sm">{faq.a}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          <div className="mt-10 border-t border-stone-200 pt-6">
            <h2 className="text-sm font-bold text-[#16121d]">Related Categories</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {CATEGORY_TAXONOMY.filter((c) => c.slug !== category.slug).slice(0, 6).map((c) => (
                <Link
                  key={c.slug}
                  to={lp(`/categories/${c.slug}`)}
                  className="rounded-full border border-stone-200 bg-[#faf9f6] px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-[#5b1d48] hover:text-[#5b1d48]"
                >
                  {effectiveLang === "ar" ? c.arName || c.name : c.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
