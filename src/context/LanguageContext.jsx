import React, { createContext, useContext, useEffect, useState } from "react";
import { LANGUAGES, TRANSLATIONS, interpolate } from "../data/translations.js";

const LanguageContext = createContext(null);
const STORAGE_KEY = "pnp_lang_v1";

function getByPath(obj, keys) {
  return keys.reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj);
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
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
