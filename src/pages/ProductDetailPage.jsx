import React, { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, ExternalLink, Mail, MessageCircle, Plus } from "lucide-react";
import {
  CONTACT,
  STATIC_BRANDS,
  STATIC_PRODUCTS,
  fetchProductById,
  fetchProducts,
  resolveProductImg,
} from "../catalog.js";
import { ProductCard } from "../components/Cards.jsx";
import SeoHead from "../components/SeoHead.jsx";
import { buildLocalizedPath } from "../seo/config/languages.config.js";
import { slugify } from "../seo/config/site.config.js";
import { CATEGORY_TAXONOMY, matchProductsToTaxonomy } from "../seo/config/taxonomy.config.js";
import {
  buildBreadcrumbSchema,
  buildProductSchema,
  resolveSingleManufacturerName,
  wrapGraph,
} from "../seo/core/schema.js";
import { trackSeoEvent } from "../seo/core/analytics.js";
import { useBoq } from "../context/BoqContext.jsx";
import { useLang } from "../context/LanguageContext.jsx";

export function ProductDetailPage() {
  const { id: paramId } = useParams();
  const [searchParams] = useSearchParams();
  const id = paramId || searchParams.get("id");

  const { addItem, setDrawerOpen } = useBoq();
  const { t, tCat, tCategoryHub, tProductName, tProductDesc, lang } = useLang();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const lp = (p) => buildLocalizedPath(p, effectiveLang);

  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState(STATIC_PRODUCTS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
    Promise.all([fetchProducts(), id ? fetchProductById(id) : Promise.resolve(STATIC_PRODUCTS[0])]).then(
      ([list, item]) => {
        setAllProducts(list);
        const resolved = item || (!id ? list[0] : null);
        setProduct(resolved);
        setLoaded(true);
        if (resolved) {
          trackSeoEvent("view_product", {
            id: String(resolved.static_id || resolved.id || id || "s1"),
            category: resolved.category || "",
          });
        }
      }
    );
  }, [id]);

  if (!loaded) {
    return (
      <section className="py-20 text-center text-stone-600">
        <p className="font-mono text-sm">{t("productDetail.loading")}</p>
      </section>
    );
  }

  if (!product) {
    return (
      <>
        <SeoHead
          title="Component Not Found | Plums and Pearls FZE LLC"
          description="The requested automation component could not be found. Browse our active catalog or submit a custom IT/OEM sourcing request."
          path="/products"
          lang={effectiveLang}
          noindex
        />
        <section className="py-20 text-center text-[#16121d]">
          <div className="mx-auto max-w-md rounded-3xl border border-stone-200 bg-white p-8 shadow-sm">
            <h1 className="text-2xl font-bold">{t("productDetail.notFoundTitle")}</h1>
            <p className="mt-2 text-sm text-stone-600">{t("productDetail.notFoundDesc")}</p>
            <Link
              to={lp("/products")}
              className="mt-5 inline-flex rounded-full bg-[#16121d] px-6 py-2.5 text-xs font-bold text-white"
            >
              {t("productDetail.backToCatalog")}
            </Link>
          </div>
        </section>
      </>
    );
  }

  const sameCatRelated = allProducts
    .filter((p) => p.name !== product.name && p.category === product.category)
    .slice(0, 4);
  const related =
    sameCatRelated.length >= 2
      ? sameCatRelated
      : allProducts.filter((p) => p.name !== product.name).slice(0, 4);

  const waHref = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
    `Hi Plums & Pearls, I would like pricing & datasheet info for: ${product.name}`
  )}`;
  const mailHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
    `Product Quote Request: ${product.name}`
  )}&body=${encodeURIComponent(
    `Hello Plums & Pearls Team,\n\nPlease share availability and pricing for: ${product.name} (${product.category}).\n\nQuantity / Project Details:\n`
  )}`;

  const displayName = tProductName(product);
  const displayDesc = tProductDesc(product);
  const canonicalProductId = encodeURIComponent(product.static_id || product.id || id || "s1");
  const baseProductPath = `/product/${canonicalProductId}`;
  const productImgRel = resolveProductImg(product.image_path);
  const productImgAbs =
    productImgRel && productImgRel.startsWith("/")
      ? `https://plumsnpearls.com${productImgRel}`
      : "https://plumsnpearls.com/img/hero_automation.jpg";

  const manufacturer = resolveSingleManufacturerName(product);
  const matchingBrand = manufacturer
    ? STATIC_BRANDS.find((b) => b.name.toLowerCase() === manufacturer.toLowerCase())
    : null;
  const matchingCategoryHub = CATEGORY_TAXONOMY.find((c) =>
    matchProductsToTaxonomy([product], c).length > 0
  );

  const productJsonLd = wrapGraph([
    buildProductSchema(product, lp(baseProductPath), productImgAbs),
    buildBreadcrumbSchema([
      { name: t("nav.home"), path: lp("/") },
      { name: t("nav.products"), path: lp("/products") },
      ...(matchingCategoryHub
        ? [
            {
              name: matchingCategoryHub.name,
              path: lp(`/categories/${matchingCategoryHub.slug}`),
            },
          ]
        : []),
      { name: product.name, path: lp(baseProductPath) },
    ]),
  ]);

  return (
    <>
      <SeoHead
        title={
          product.seo_title ||
          `${product.name}${product.manufacturer_part_number ? ` (${product.manufacturer_part_number})` : ""} | Plums and Pearls Dubai`
        }
        description={
          product.seo_description ||
          product.description ||
          `${product.name} (${product.category}) supplied in Dubai, UAE & GCC by Plums and Pearls FZE LLC.`
        }
        path={baseProductPath}
        lang={effectiveLang}
        image={product.seo_image || productImgAbs}
        type="product"
        noindex={product.indexable === false || product.indexable === 0}
        jsonLd={productJsonLd}
      />

      <section className="border-b border-stone-200/80 bg-white py-3">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-3.5 text-xs font-medium text-stone-500 sm:px-6 lg:px-8">
          <Link to={lp("/")} className="hover:text-[#5b1d48]">{t("nav.home")}</Link>
          <span>/</span>
          <Link to={lp("/products")} className="hover:text-[#5b1d48]">{t("nav.products")}</Link>
          {matchingCategoryHub && (
            <>
              <span>/</span>
              <Link to={lp(`/categories/${matchingCategoryHub.slug}`)} className="hover:text-[#5b1d48]">
                {tCategoryHub(matchingCategoryHub.slug, matchingCategoryHub.name)}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="truncate font-semibold text-[#5b1d48]">{displayName}</span>
        </div>
      </section>

      <section className="py-6 sm:py-10">
        <div className="mx-auto grid max-w-7xl gap-6 px-3.5 sm:px-6 lg:grid-cols-12 lg:items-start lg:gap-8 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm sm:rounded-3xl lg:col-span-5">
            <img
              src={resolveProductImg(product.image_path)}
              alt={`${product.name} - ${product.brandRefs || product.category}`}
              width={800}
              height={540}
              fetchPriority="high"
              loading="eager"
              decoding="async"
              className="aspect-[16/10] w-full object-cover sm:aspect-[4/3]"
            />
            <div className="flex items-center justify-between bg-[#16121d] px-4 py-2.5 sm:px-5 sm:py-3">
              <span className="font-mono text-xs font-semibold text-amber-300">
                {product.manufacturer_part_number
                  ? `MPN: ${product.manufacturer_part_number}`
                  : `${t("productDetail.refPrefix")}: ${product.code || "OEM SPEC"}`}
              </span>
              <span className="font-mono text-xs text-emerald-400">
                {product.leadTime || t("productDetail.available")}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              {matchingCategoryHub ? (
                <Link
                  to={lp(`/categories/${matchingCategoryHub.slug}`)}
                  className="text-xs font-bold uppercase tracking-widest text-[#5b1d48] hover:underline"
                >
                  {tCategoryHub(matchingCategoryHub.slug, matchingCategoryHub.name)}
                </Link>
              ) : (
                <span className="text-xs font-bold uppercase tracking-widest text-[#5b1d48]">
                  {tCat(product.category)}
                </span>
              )}
              {product.product_type === "component_family" && (
                <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-600">
                  {t("productDetail.sourcingFamily")}
                </span>
              )}
            </div>

            <h1 className="mt-2 text-2xl font-bold text-[#16121d] sm:text-4xl">{displayName}</h1>

            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-stone-600 sm:text-sm">
              <span>
                {t("productDetail.supportedStandards")}{" "}
                <strong className="text-[#16121d]">{product.protocols}</strong>
              </span>
              <span>
                {manufacturer ? t("productDetail.oemManufacturer") : t("productDetail.recommendedOems")}{" "}
                {matchingBrand ? (
                  <Link
                    to={lp(`/brands/${matchingBrand.slug || slugify(matchingBrand.name)}`)}
                    className="font-bold text-[#5b1d48] hover:underline"
                  >
                    {manufacturer}
                  </Link>
                ) : (
                  <strong className="text-[#5b1d48]">{product.brandRefs}</strong>
                )}
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-stone-700 sm:text-base">
              {displayDesc}
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-stone-200 bg-white p-6">
                <h2 className="text-sm font-bold text-[#16121d]">{t("productDetail.techHighlights")}</h2>
                <ul className="mt-3 space-y-2 text-xs text-stone-600 sm:text-sm">
                  {(product.specs || []).map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-bold text-[#5b1d48]">•</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl border border-stone-200 bg-white p-6">
                <h2 className="text-sm font-bold text-[#16121d]">{t("productDetail.primaryApps")}</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(product.applications || []).map((a) => (
                    <span
                      key={a}
                      className="rounded-full bg-[#5b1d48]/10 px-3 py-1 text-xs font-semibold text-[#5b1d48]"
                    >
                      {a}
                    </span>
                  ))}
                </div>
                {product.datasheet_url && /^https?:\/\//i.test(product.datasheet_url) && (
                  <a
                    href={product.datasheet_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#5b1d48] hover:underline"
                  >
                    {t("productDetail.refDatasheet")} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  addItem(product);
                  setDrawerOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#16121d] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#5b1d48]"
              >
                <Plus className="h-4 w-4" />
                {t("productDetail.addBoq")}
              </button>
              <a
                href={waHref}
                target="_blank"
                rel="noopener"
                onClick={() => trackSeoEvent("click_whatsapp", { product: product.name })}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-xs font-bold text-white transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                {t("productDetail.inquireWa")}
              </a>
              <a
                href={mailHref}
                onClick={() => trackSeoEvent("click_email", { product: product.name })}
                className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-6 py-3 text-xs font-bold text-[#16121d] transition hover:border-[#16121d]"
              >
                <Mail className="h-4 w-4" />
                {t("productDetail.reqEmail")}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-stone-200 bg-white py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#5b1d48]">
                {t("productDetail.relatedEyebrow")}
              </span>
              <h2 className="mt-1 text-xl font-bold text-[#16121d] sm:text-2xl">{t("productDetail.relatedTitle")}</h2>
            </div>
            <Link
              to={lp("/products")}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5b1d48] hover:underline"
            >
              {t("productDetail.viewAll", { count: allProducts.length })} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-4">
            {related.map((p) => (
              <ProductCard key={p.id || p.static_id || p.name} product={p} compact />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
