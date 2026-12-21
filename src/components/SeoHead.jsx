import { useEffect } from "react";
import { buildRouteMetadata } from "../seo/core/metadata.js";
import { safeJsonLdSerialize } from "../seo/core/schema.js";
import { buildAlternates } from "../seo/core/canonical.js";

function upsertMeta(attr, key, value) {
  if (!value) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
}

function upsertLink(rel, href, extraAttr, extraVal) {
  if (!href) return;
  const selector = extraAttr
    ? `link[rel="${rel}"][${extraAttr}="${extraVal}"]`
    : `link[rel="${rel}"]`;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    if (extraAttr && extraVal) el.setAttribute(extraAttr, extraVal);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export default function SeoHead({
  title,
  description,
  path = "/",
  lang = "en",
  keywords,
  image,
  type = "website",
  noindex = false,
  robots = null,
  hasArabicTranslation = true,
  jsonLd = null,
}) {
  const meta = buildRouteMetadata({
    title,
    description,
    basePath: path,
    lang,
    image,
    type,
    noindex,
    hasArabicTranslation,
    jsonLd,
  });

  const serializedJsonLd = safeJsonLdSerialize(meta.jsonLd);
  const alternatesKey = JSON.stringify(meta.alternates);

  useEffect(() => {
    if (meta.title) {
      document.title = meta.title;
      upsertMeta("property", "og:title", meta.title);
      upsertMeta("name", "twitter:title", meta.title);
    }

    if (meta.description) {
      upsertMeta("name", "description", meta.description);
      upsertMeta("property", "og:description", meta.description);
      upsertMeta("name", "twitter:description", meta.description);
    }

    if (keywords) {
      upsertMeta("name", "keywords", keywords);
    }

    upsertMeta("name", "robots", robots || meta.robots);
    upsertMeta("property", "og:type", meta.ogType);
    upsertMeta("property", "og:locale", meta.ogLocale);
    upsertMeta("property", "og:url", meta.canonicalUrl);
    upsertMeta("property", "og:image", meta.image);
    upsertMeta("name", "twitter:image", meta.image);

    upsertLink("canonical", meta.canonicalUrl);

    // Clear stale hreflang links before writing accurate route alternates
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((n) => n.remove());
    if (!noindex) {
      const alts = buildAlternates(meta.basePath, hasArabicTranslation);
      for (const alt of alts) {
        upsertLink("alternate", alt.href, "hreflang", alt.hreflang);
      }
    }

    const existingScripts = document.head.querySelectorAll('script[data-seo-route="1"]');
    existingScripts.forEach((n, idx) => {
      if (idx > 0 || !serializedJsonLd) n.remove();
    });
    let scriptEl = serializedJsonLd ? document.head.querySelector('script[data-seo-route="1"]') : null;
    if (serializedJsonLd) {
      if (!scriptEl) {
        scriptEl = document.createElement("script");
        scriptEl.type = "application/ld+json";
        scriptEl.setAttribute("data-seo-route", "1");
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = serializedJsonLd;
    }
  }, [
    meta.title,
    meta.description,
    meta.robots,
    robots,
    meta.ogType,
    meta.ogLocale,
    meta.canonicalUrl,
    meta.image,
    meta.basePath,
    keywords,
    noindex,
    hasArabicTranslation,
    alternatesKey,
    serializedJsonLd,
  ]);

  return null;
}
