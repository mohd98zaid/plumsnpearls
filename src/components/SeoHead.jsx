import { useEffect } from "react";

const SITE_URL = "https://plumsnpearls.com";
const DEFAULT_IMAGE = `${SITE_URL}/img/hero_automation.jpg`;
const DEFAULT_ROBOTS = "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";

function toAbsoluteUrl(pathOrUrl = "/") {
  if (!pathOrUrl) return SITE_URL + "/";
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${normalized}`;
}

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
  keywords,
  image,
  type = "website",
  noindex = false,
  jsonLd = null,
}) {
  const canonicalUrl = toAbsoluteUrl(path);
  const absImage =
    image && /^(\/(?:img|assets|prd)\/|https?:\/\/)/i.test(image)
      ? toAbsoluteUrl(image)
      : DEFAULT_IMAGE;
  const serializedJsonLd = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    if (title) {
      document.title = title;
      upsertMeta("property", "og:title", title);
      upsertMeta("name", "twitter:title", title);
    }

    if (description) {
      upsertMeta("name", "description", description);
      upsertMeta("property", "og:description", description);
      upsertMeta("name", "twitter:description", description);
    }

    if (keywords) {
      upsertMeta("name", "keywords", keywords);
    }

    upsertMeta("name", "robots", noindex ? "noindex, follow" : DEFAULT_ROBOTS);
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("property", "og:image", absImage);
    upsertMeta("name", "twitter:image", absImage);

    upsertLink("canonical", canonicalUrl);
    upsertLink("alternate", canonicalUrl, "hreflang", "en");
    upsertLink("alternate", canonicalUrl, "hreflang", "x-default");

    let scriptEl = document.head.querySelector('script[data-seo-route="1"]');
    if (serializedJsonLd) {
      if (!scriptEl) {
        scriptEl = document.createElement("script");
        scriptEl.type = "application/ld+json";
        scriptEl.setAttribute("data-seo-route", "1");
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = serializedJsonLd;
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [title, description, keywords, type, noindex, canonicalUrl, absImage, serializedJsonLd]);

  return null;
}
