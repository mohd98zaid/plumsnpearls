import { SITE_CONFIG, slugify } from "../config/site.config.js";
import { toAbsoluteUrl } from "./canonical.js";

const ORG_ID = `${SITE_CONFIG.siteUrl}/#organization`;
const WEBSITE_ID = `${SITE_CONFIG.siteUrl}/#website`;
const LOCAL_BIZ_ID = `${SITE_CONFIG.siteUrl}/#localbusiness`;

export function buildOrganizationSchema() {
  const verifiedProfiles = Array.isArray(SITE_CONFIG.sameAs)
    ? SITE_CONFIG.sameAs.filter((u) => typeof u === "string" && /^https?:\/\//i.test(u))
    : [];
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE_CONFIG.legalName,
    legalName: SITE_CONFIG.legalName,
    url: `${SITE_CONFIG.siteUrl}/`,
    ...(verifiedProfiles.length ? { sameAs: verifiedProfiles } : {}),
    logo: {
      "@type": "ImageObject",
      url: toAbsoluteUrl(SITE_CONFIG.logoImage),
    },
    image: toAbsoluteUrl(SITE_CONFIG.defaultImage),
    email: SITE_CONFIG.email,
    telephone: SITE_CONFIG.phonePrimaryHref,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE_CONFIG.address.streetAddress,
      addressLocality: SITE_CONFIG.address.addressLocality,
      addressRegion: SITE_CONFIG.address.addressRegion,
      addressCountry: SITE_CONFIG.address.addressCountry,
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: SITE_CONFIG.phonePrimaryHref,
        contactType: "sales",
        areaServed: SITE_CONFIG.markets.countryCodes,
        availableLanguage: ["en", "ar", "fr", "de", "es", "hi"],
      },
      {
        "@type": "ContactPoint",
        telephone: SITE_CONFIG.phoneSecondaryHref,
        contactType: "customer support",
        areaServed: SITE_CONFIG.markets.countryCodes,
        availableLanguage: ["en", "ar"],
      },
    ],
  };
}

export function buildWebsiteSchema() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE_CONFIG.siteUrl}/`,
    name: SITE_CONFIG.legalName,
    inLanguage: ["en", "ar"],
    publisher: { "@id": ORG_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_CONFIG.siteUrl}/products?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbSchema(crumbs = []) {
  if (!Array.isArray(crumbs) || !crumbs.length) return null;
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: String(c.name || ""),
      item: toAbsoluteUrl(c.path || "/"),
    })),
  };
}

/**
 * Resolve true single manufacturer name when unambiguous;
 * returns null for multi-brand component families ("JUNG · Gira · Legrand") so we never fabricate a brand entity.
 */
export function resolveSingleManufacturerName(product) {
  if (!product) return null;
  if (product.manufacturer_name && String(product.manufacturer_name).trim()) {
    return String(product.manufacturer_name).trim();
  }
  const refs = String(product.brandRefs || "").trim();
  if (!refs || refs.includes("·") || refs.includes(",") || /tier-1|global/i.test(refs)) {
    return null;
  }
  return refs;
}

/**
 * Builds accurate B2B Product JSON-LD:
 * - Single OEM brand only when genuinely known.
 * - Real MPN only when verified (`manufacturer_part_number`), never internal catalog reference codes.
 * - Offer omitted for RFQ/quote-only lines or when verified positive price & inventory are absent.
 */
export function buildProductSchema(product, productPath, imageAbsUrl) {
  const url = toAbsoluteUrl(productPath);
  const manufacturer = resolveSingleManufacturerName(product);

  const schema = {
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name,
    category: product.category,
    image: imageAbsUrl || toAbsoluteUrl(SITE_CONFIG.defaultImage),
    description: product.description || `${product.name} hardware supplied from Dubai by ${SITE_CONFIG.legalName}.`,
    url,
  };

  if (product.sku || product.code) {
    schema.sku = String(product.sku || product.code);
  }
  if (product.manufacturer_part_number) {
    schema.mpn = String(product.manufacturer_part_number);
  }
  if (product.gtin) {
    schema.gtin = String(product.gtin);
  }
  if (manufacturer) {
    schema.brand = {
      "@type": "Brand",
      name: manufacturer,
    };
  }

  // Strictly include Offer ONLY when a genuine verified price, currency, and non-quote status exist
  const hasVerifiedPrice =
    product.quote_only === false || product.quote_only === 0 || product.quote_only === "0";
  const numericPrice = Number(product.price);
  if (hasVerifiedPrice && Number.isFinite(numericPrice) && numericPrice > 0) {
    const availabilityMap = {
      in_stock: "https://schema.org/InStock",
      limited: "https://schema.org/LimitedAvailability",
      preorder: "https://schema.org/PreOrder",
      on_request: "https://schema.org/BackOrder",
      out_of_stock: "https://schema.org/OutOfStock",
    };
    const offer = {
      "@type": "Offer",
      url,
      price: numericPrice.toFixed(2),
      priceCurrency: String(product.currency || "AED").toUpperCase(),
      seller: { "@id": ORG_ID },
    };
    if (product.availability_status && availabilityMap[product.availability_status]) {
      offer.availability = availabilityMap[product.availability_status];
    }
    schema.offers = offer;
  }

  return schema;
}

export function buildCollectionSchema({ urlPath, name, description, items = [], aboutBrand = null }) {
  const abs = toAbsoluteUrl(urlPath);
  const pageNode = {
    "@type": "CollectionPage",
    "@id": `${abs}#webpage`,
    url: abs,
    name,
    description,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.slice(0, 20).map((it, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: it.name,
        url: toAbsoluteUrl(it.urlPath),
      })),
    },
  };
  if (aboutBrand) {
    pageNode.about = {
      "@type": "Brand",
      name: aboutBrand.name,
      ...(aboutBrand.website_url ? { sameAs: aboutBrand.website_url } : {}),
    };
  }
  return pageNode;
}

export function buildTechArticleSchema(article, urlPath, lang = "en") {
  const abs = toAbsoluteUrl(urlPath);
  return {
    "@type": "TechArticle",
    "@id": `${abs}#article`,
    mainEntityOfPage: abs,
    headline: lang === "ar" && article.arTitle ? article.arTitle : article.title,
    description: lang === "ar" && article.arDescription ? article.arDescription : article.description,
    inLanguage: lang,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    image: toAbsoluteUrl(SITE_CONFIG.defaultImage),
  };
}

export function buildFaqSchema(faqs = []) {
  if (!Array.isArray(faqs) || !faqs.length) return null;
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };
}

export function wrapGraph(nodes = []) {
  const filtered = nodes.filter(Boolean);
  if (!filtered.length) return null;
  return {
    "@context": "https://schema.org",
    "@graph": filtered,
  };
}

export function safeJsonLdSerialize(schemaObj) {
  if (!schemaObj) return "";
  return JSON.stringify(schemaObj)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

export { LOCAL_BIZ_ID, ORG_ID, WEBSITE_ID };
