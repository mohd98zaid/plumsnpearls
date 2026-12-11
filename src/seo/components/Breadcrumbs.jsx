import React from "react";
import { Link } from "react-router-dom";
import { buildLocalizedPath } from "../config/languages.config.js";
import { useLang } from "../../context/LanguageContext.jsx";

export function Breadcrumbs({ items = [], lang = "en" }) {
  const { t } = useLang();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  return (
    <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-medium text-stone-500">
      <Link to={buildLocalizedPath("/", effectiveLang)} className="hover:text-[#5b1d48]">
        {t("nav.home")}
      </Link>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            <span>/</span>
            {isLast || !item.to ? (
              <span className="truncate font-semibold text-[#5b1d48]">{item.label}</span>
            ) : (
              <Link to={buildLocalizedPath(item.to, effectiveLang)} className="hover:text-[#5b1d48]">
                {item.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
