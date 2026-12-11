import { SITE_CONFIG } from "../config/site.config.js";
import { buildLocalizedPath, stripLangPrefix } from "../config/languages.config.js";

export function toAbsoluteUrl(pathOrUrl = "/") {
  if (!pathOrUrl) return `${SITE_CONFIG.siteUrl}/`;
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl.replace(/^http:\/\//i, "https://").replace(/^https:\/\/www\./i, "https://");
  }
  const clean = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_CONFIG.siteUrl}${clean}`;
}

export function normalizeCanonicalPath(pathname = "/") {
  const { lang, basePath } = stripLangPrefix(pathname);
  return buildLocalizedPath(basePath, lang);
}

export function buildAlternates(basePath = "/", hasArabicTranslation = true) {
  const cleanBase = basePath === "/" ? "/" : `/${String(basePath).replace(/^\/+|\/+$/g, "")}`;
  const enUrl = toAbsoluteUrl(cleanBase);
  const alternates = [
    { hreflang: "en", href: enUrl },
    { hreflang: "x-default", href: enUrl },
  ];
  if (hasArabicTranslation) {
    alternates.push({
      hreflang: "ar",
      href: toAbsoluteUrl(buildLocalizedPath(cleanBase, "ar")),
    });
  }
  return alternates;
}
