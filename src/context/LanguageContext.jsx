import React, { createContext, useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LANGUAGES, TRANSLATIONS, interpolate } from "../data/translations.js";
import { BRAND_SPECIALTIES } from "../data/brandTranslations.js";
import { PRODUCT_TRANSLATIONS } from "../data/productTranslations.js";
import { buildLocalizedPath, stripLangPrefix } from "../seo/config/languages.config.js";

const LanguageContext = createContext(null);
const STORAGE_KEY = "pnp_lang_v1";

function getByPath(obj, keys) {
  return keys.reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj);
}

export function LanguageProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [lang, setLangState] = useState(() => {
    try {
      const { lang: urlLang } = stripLangPrefix(location.pathname || "/");
      if (urlLang === "ar") return "ar";
      const params = new URLSearchParams(window.location.search);
      const qLang = params.get("lang")?.trim().toLowerCase();
      if (qLang && LANGUAGES.some((l) => l.code === qLang)) return qLang;
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && LANGUAGES.some((l) => l.code === saved)) return saved;
    } catch {
      // Ignore storage/location access errors
    }
    return "en";
  });

  // Sync URL language prefix (/ar/...) automatically on navigation
  useEffect(() => {
    const { lang: pathLang } = stripLangPrefix(location.pathname || "/");
    if (pathLang === "ar" && lang !== "ar") {
      setLangState("ar");
    } else if (pathLang === "en" && lang === "ar") {
      setLangState("en");
    }
  }, [location.pathname]);

  const setLang = (nextCode) => {
    if (!LANGUAGES.some((l) => l.code === nextCode)) return;
    setLangState(nextCode);
    const { basePath } = stripLangPrefix(location.pathname || "/");
    if (nextCode === "ar") {
      const target = buildLocalizedPath(basePath, "ar") + (location.search || "");
      if (location.pathname + (location.search || "") !== target) {
        navigate(target);
      }
    } else if ((location.pathname || "/").startsWith("/ar")) {
      const target = buildLocalizedPath(basePath, "en") + (location.search || "");
      navigate(target);
    }
  };

  const currentMeta = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage access errors
    }
    // Keep layout direction fixed (LTR) across all languages so UI elements never flip places.
    document.documentElement.lang = lang;
    document.documentElement.dir = "ltr";
  }, [lang]);

  const t = (path, vars) => {
    const keys = path.split(".");
    const val =
      getByPath(TRANSLATIONS[lang], keys) ??
      getByPath(TRANSLATIONS.en, keys) ??
      path;

    return typeof val === "string" && vars ? interpolate(val, vars) : val;
  };

  const tObj = (path) => {
    const keys = path.split(".");
    return (
      getByPath(TRANSLATIONS[lang], keys) ??
      getByPath(TRANSLATIONS.en, keys)
    );
  };

  const tCat = (raw) => {
    const map = tObj("categoriesMap");
    return (map && map[raw]) || raw;
  };

  const tDomain = (raw) => {
    const map = tObj("domainsMap");
    return (map && map[raw]) || raw;
  };

  const tOrigin = (raw) => {
    const map = tObj("originsMap");
    return (map && map[raw]) || raw;
  };

  const tCategoryHub = (slug, fallback = "") => {
    const map = tObj("categoryHubsMap");
    return (map && map[slug]) || fallback || slug;
  };

  const tBrandSpecialty = (brand) => {
    if (!brand) return "";
    const slug = String(brand.slug || "").toLowerCase();
    return BRAND_SPECIALTIES[slug]?.[lang] || brand.specialty || "";
  };

  const tProductName = (product) => {
    if (!product) return "";
    const pid = String(product.static_id || product.id || "");
    return PRODUCT_TRANSLATIONS[pid]?.[lang]?.name || product.name || "";
  };

  const tProductDesc = (product) => {
    if (!product) return "";
    const pid = String(product.static_id || product.id || "");
    return PRODUCT_TRANSLATIONS[pid]?.[lang]?.description || product.description || "";
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        languages: LANGUAGES,
        currentMeta,
        isRtl: false,
        t,
        tObj,
        tCat,
        tDomain,
        tOrigin,
        tCategoryHub,
        tBrandSpecialty,
        tProductName,
        tProductDesc,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used inside LanguageProvider");
  return ctx;
}
