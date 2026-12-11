export const SEO_LANGUAGES = {
  defaultLang: "en",
  indexableLangs: ["en", "ar"],
  uiOnlyLangs: ["fr", "de", "es", "hi"],
  allLangs: [
    { code: "en", label: "EN", name: "English", hreflang: "en", ogLocale: "en_AE", prefix: "", dir: "ltr", indexable: true },
    { code: "ar", label: "AR", name: "العربية", hreflang: "ar", ogLocale: "ar_AE", prefix: "/ar", dir: "ltr", indexable: true },
    { code: "fr", label: "FR", name: "Français", hreflang: "fr", ogLocale: "fr_FR", prefix: "", dir: "ltr", indexable: false },
    { code: "de", label: "DE", name: "Deutsch", hreflang: "de", ogLocale: "de_DE", prefix: "", dir: "ltr", indexable: false },
    { code: "es", label: "ES", name: "Español", hreflang: "es", ogLocale: "es_ES", prefix: "", dir: "ltr", indexable: false },
    { code: "hi", label: "HI", name: "हिन्दी", hreflang: "hi", ogLocale: "hi_IN", prefix: "", dir: "ltr", indexable: false },
  ],
};

export function stripLangPrefix(pathname = "/") {
  const clean = pathname.startsWith("/") ? pathname : `/${pathname}`;
  if (clean === "/ar" || clean === "/ar/") {
    return { lang: "ar", basePath: "/" };
  }
  if (clean.startsWith("/ar/")) {
    return { lang: "ar", basePath: clean.slice(3) || "/" };
  }
  return { lang: "en", basePath: clean === "/" ? "/" : clean.replace(/\/+$/, "") || "/" };
}

export function buildLocalizedPath(basePath = "/", lang = "en") {
  const clean = basePath === "/" ? "/" : `/${String(basePath).replace(/^\/+|\/+$/g, "")}`;
  if (lang === "ar") {
    return clean === "/" ? "/ar" : `/ar${clean}`;
  }
  return clean;
}
