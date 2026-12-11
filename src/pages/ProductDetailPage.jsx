import React, { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, Mail, MessageCircle, Plus } from "lucide-react";
import {
  CONTACT,
  STATIC_PRODUCTS,
  fetchProductById,
  fetchProducts,
  resolveProductImg,
} from "../catalog.js";
import { ProductCard } from "../components/Cards.jsx";
import SeoHead from "../components/SeoHead.jsx";
import { useBoq } from "../context/BoqContext.jsx";
import { useLang } from "../context/LanguageContext.jsx";

export function ProductDetailPage() {
  const { id: paramId } = useParams();
  const [searchParams] = useSearchParams();
  const id = paramId || searchParams.get("id");

  const { addItem, setDrawerOpen } = useBoq();
  const { t, tCat } = useLang();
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
          description="The requested automation component could not be found. Browse 118+ KNX, PLC, and switchgear items or submit a custom IT/OEM sourcing request."
          path="/products"
          noindex
        />
        <section className="py-20 text-center text-[#16121d]">
        <div className="mx-auto max-w-md rounded-3xl border border-stone-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold">{t("productDetail.notFoundTitle")}</h1>
          <p className="mt-2 text-sm text-stone-600">
            {t("productDetail.notFoundDesc")}
          </p>
          <Link
            to="/products"
            className="mt-5 inline-flex rounded-full bg-[#16121d] px-6 py-2.5 text-xs font-bold text-white"
          >
            {t("productDetail.backToCatalog")}
          </Link>
        </div>
      </section>
      </>
    );
  }

  const related = allProducts.filter((p) => p.name !== product.name).slice(0, 4);
  const waHref = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
    `Hi Plums & Pearls, I would like pricing & datasheet info for: ${product.name}`
  )}`;
  const mailHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
    `Product Quote Request: ${product.name}`
  )}&body=${encodeURIComponent(
    `Hello Plums & Pearls Team,\n\nPlease share availability and pricing for: ${product.name} (${product.category}).\n\nQuantity / Project Details:\n`
  )}`;

  const canonicalProductId = encodeURIComponent(id || product.static_id || product.id || "s1");
  const productUrl = `https://plumsnpearls.com/product/${canonicalProductId}`;
  const productImgRel = resolveProductImg(product.image_path);
  const productImgAbs =
    productImgRel && productImgRel.startsWith("/")
      ? `https://plumsnpearls.com${productImgRel}`
      : "https://plumsnpearls.com/img/hero_automation.jpg";
  const productJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: product.name,
        sku: product.code || String(canonicalProductId).toUpperCase(),
        category: product.category,
        image: productImgAbs,
        description: product.description,
        brand: {
          "@type": "Brand",
          name: product.brandRefs || "Plums and Pearls OEM Partner",
        },
        url: productUrl,
        offers: {
          "@type": "Offer",
          url: productUrl,
          priceCurrency: "AED",
          availability: "https://schema.org/InStock",
          seller: { "@id": "https://plumsnpearls.com/#organization" },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://plumsnpearls.com/" },
          { "@type": "ListItem", position: 2, name: "Products", item: "https://plumsnpearls.com/products" },
          { "@type": "ListItem", position: 3, name: product.name, item: productUrl },
        ],
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={`${product.name}${product.code ? ` (${product.code})` : ""} | Plums and Pearls FZE LLC Dubai`}
        description={
          product.description ||
          `${product.name} (${product.category}) supplied in Dubai, UAE & GCC by Plums and Pearls FZE LLC.`
        }
        path={`/product/${canonicalProductId}`}
        image={productImgAbs}
        type="product"
        jsonLd={productJsonLd}
      />
      <section className="border-b border-stone-200/80 bg-white py-3">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-3.5 text-xs font-medium text-stone-500 sm:px-6 lg:px-8">
          <Link to="/" className="hover:text-[#5b1d48]">{t("nav.home")}</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-[#5b1d48]">{t("nav.products")}</Link>
          <span>/</span>
          <span className="truncate font-semibold text-[#5b1d48]">{product.name}</span>
        </div>
      </section>

      <section className="py-6 sm:py-10">
        <div className="mx-auto grid max-w-7xl gap-6 px-3.5 sm:px-6 lg:grid-cols-12 lg:items-start lg:gap-8 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm sm:rounded-3xl lg:col-span-5">
            <img
              src={resolveProductImg(product.image_path)}
              alt={`${product.name} — ${product.brandRefs || product.category}`}
              width={800}
              height={540}
              fetchPriority="high"
              loading="eager"
              decoding="async"
              className="aspect-[16/10] w-full object-cover sm:aspect-[4/3]"
            />
            <div className="flex items-center justify-between bg-[#16121d] px-4 py-2.5 sm:px-5 sm:py-3">
              <span className="font-mono text-xs font-semibold text-amber-300">
                {product.code || "OEM SPEC"}
              </span>
              <span className="font-mono text-xs text-emerald-400">
                {product.leadTime || t("productDetail.available")}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-[#5b1d48]">
              {tCat(product.category)}
            </span>
            <h1 className="mt-2 text-2xl font-bold text-[#16121d] sm:text-4xl">{product.name}</h1>

            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-stone-600 sm:text-sm">
              <span>
                {t("productDetail.supportedStandards")} <strong className="text-[#16121d]">{product.protocols}</strong>
              </span>
              <span>
                {t("productDetail.recommendedOems")} <strong className="text-[#5b1d48]">{product.brandRefs}</strong>
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-stone-700 sm:text-base">
              {product.description}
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
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-xs font-bold text-white transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                {t("productDetail.inquireWa")}
              </a>
              <a
                href={mailHref}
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
              to="/products"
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
