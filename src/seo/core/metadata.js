import { SITE_CONFIG } from "../config/site.config.js";
import { buildLocalizedPath } from "../config/languages.config.js";
import { buildAlternates, toAbsoluteUrl } from "./canonical.js";

export const ROBOTS_INDEX_FULL =
  "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";
export const ROBOTS_NOINDEX_FOLLOW = "noindex, follow";

export function buildRouteMetadata({
  title,
  description,
  basePath = "/",
  lang = "en",
  image = SITE_CONFIG.defaultImage,
  type = "website",
  noindex = false,
  hasArabicTranslation = true,
  jsonLd = null,
}) {
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const localizedPath = buildLocalizedPath(basePath, effectiveLang);
  const canonicalUrl = toAbsoluteUrl(localizedPath);
  const absImage = toAbsoluteUrl(image || SITE_CONFIG.defaultImage);

  return {
    title,
    description,
    lang: effectiveLang,
    basePath,
    canonicalUrl,
    robots: noindex ? ROBOTS_NOINDEX_FOLLOW : ROBOTS_INDEX_FULL,
    ogType: type,
    ogLocale: effectiveLang === "ar" ? "ar_AE" : "en_AE",
    image: absImage,
    alternates: noindex ? [] : buildAlternates(basePath, hasArabicTranslation),
    jsonLd,
  };
}
