import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Award,
  Check,
  ChevronDown,
  ClipboardList,
  Globe,
  Home,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Phone,
  Plus,
  Search,
  Trash2,
  User,
  X,
} from "lucide-react";
const logoImg = `${import.meta.env.BASE_URL}img/logo.webp`;
import {
  CONTACT,
  STATIC_BRANDS,
  STATIC_PRODUCTS,
  resolveBrandLogo,
  resolveProductImg,
} from "../catalog.js";
import { buildLocalizedPath, stripLangPrefix } from "../seo/config/languages.config.js";
import { trackSeoEvent } from "../seo/core/analytics.js";
import { useBoq } from "../context/BoqContext.jsx";
import { useLang } from "../context/LanguageContext.jsx";

const NAV_ITEMS = [
  { to: "/", key: "nav.home", icon: Home, end: true },
  { to: "/about", key: "nav.about", icon: User },
  { to: "/brands", key: "nav.brands", icon: Award },
  { to: "/products", key: "nav.products", icon: Package },
  { to: "/contact", key: "nav.contact", icon: Phone },
];

function LanguageSwitcher() {
  const { lang, setLang, languages, currentMeta, t } = useLang();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = () => setOpen(false);
    if (!open) return;
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [open]);

  return (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("header.langLabel")}
        className="nav-action-pill inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-bold text-stone-700 shadow-sm hover:border-[#5b1d48] hover:text-[#5b1d48] sm:gap-1.5 sm:px-3 sm:py-2"
      >
        <Globe className="h-3.5 w-3.5 text-[#5b1d48]" />
        <span>{currentMeta.label}</span>
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t("header.langLabel")}
          className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-2xl border border-stone-200 bg-white p-1.5 shadow-xl"
        >
          {languages.map((item) => {
            const active = item.code === lang;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setLang(item.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-start text-xs font-semibold transition ${
                  active
                    ? "bg-[#16121d] text-white"
                    : "text-stone-700 hover:bg-stone-100"
                }`}
              >
                <span>{item.name}</span>
                <span className="flex items-center gap-1 font-mono text-[10px] opacity-75">
                  {item.label}
                  {active && <Check className="h-3 w-3" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function BoqDrawer() {
  const {
    items,
    totalCount,
    updateQty,
    removeItem,
    clearBoq,
    drawerOpen,
    setDrawerOpen,
  } = useBoq();
  const { t } = useLang();
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  if (!drawerOpen) return null;

  const buildSummary = () => {
    const list = items.length
      ? items
          .map((i, idx) => `${idx + 1}. ${i.name} (${i.subtitle}) | Qty: ${i.qty}`)
          .join("\n")
      : "General Automation / IT Quote Inquiry";
    return [
      `Name: ${name.trim() || "Trade Buyer"}`,
      company.trim() ? `Company: ${company.trim()}` : null,
      "",
      "Selected BOQ Items:",
      list,
      notes.trim() ? `\nNotes: ${notes.trim()}` : null,
    ]
      .filter((x) => x !== null)
      .join("\n");
  };

  const sendWhatsApp = () => {
    if (!name.trim()) {
      setError(t("boq.validationError"));
      return;
    }
    setError("");
    trackSeoEvent("submit_rfq", { channel: "boq_whatsapp", count: totalCount });
    trackSeoEvent("click_whatsapp", { source: "boq_drawer" });
    window.open(
      `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
        `Hello Plums & Pearls,\n${buildSummary()}`
      )}`,
      "_blank",
      "noopener"
    );
  };

  const sendEmail = () => {
    if (!name.trim()) {
      setError(t("boq.validationError"));
      return;
    }
    setError("");
    trackSeoEvent("submit_rfq", { channel: "boq_email", count: totalCount });
    trackSeoEvent("click_email", { source: "boq_drawer" });
    const subject = `BOQ Quote Request (${totalCount || 1} items) - ${company.trim() || name.trim()}`;
    window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(buildSummary())}`;
  };

  return (
    <div className="fixed inset-0 z-[1200] flex justify-end bg-black/50 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={() => setDrawerOpen(false)} />
      <aside
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-stone-200 bg-white text-[#16121d] shadow-2xl"
        aria-label="BOQ Quote Drawer"
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#5b1d48]/10 text-[#5b1d48]">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#16121d]">{t("boq.title")}</h2>
              <p className="text-xs text-stone-500">
                {totalCount} {totalCount === 1 ? t("boq.itemSingular") : t("boq.itemPlural")} {t("boq.selected")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded-full border border-stone-200 p-2 text-stone-500 transition hover:border-stone-400 hover:text-[#16121d]"
            aria-label={t("boq.closeAria")}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-stone-200 bg-stone-50 p-7 text-center">
              <p className="text-sm font-semibold text-stone-700">{t("boq.emptyTitle")}</p>
              <p className="mt-1 text-xs text-stone-500">
                {t("boq.emptyDesc")}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#16121d]">{item.name}</p>
                    <p className="text-xs font-medium text-[#5b1d48]">{item.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateQty(item.key, -1)}
                      className="rounded-lg border border-stone-200 bg-white p-1.5 text-stone-700 hover:border-[#5b1d48]"
                      aria-label={`Decrease quantity for ${item.name}`}
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center font-mono text-xs font-bold">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.key, 1)}
                      className="rounded-lg border border-stone-200 bg-white p-1.5 text-stone-700 hover:border-[#5b1d48]"
                      aria-label={`Increase quantity for ${item.name}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="ml-1 rounded-lg p-1.5 text-stone-400 hover:text-red-600"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={clearBoq}
                className="text-xs font-medium text-stone-500 underline hover:text-[#16121d]"
              >
                {t("boq.clear")}
              </button>
            </div>
          )}

          <div className="mt-6 space-y-3 border-t border-stone-200 pt-5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">{t("boq.nameLabel")}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("boq.namePlaceholder")}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-[#16121d] placeholder:text-stone-400 focus:border-[#5b1d48] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">{t("boq.companyLabel")}</label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder={t("boq.companyPlaceholder")}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-[#16121d] placeholder:text-stone-400 focus:border-[#5b1d48] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">{t("boq.notesLabel")}</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t("boq.notesPlaceholder")}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-[#16121d] placeholder:text-stone-400 focus:border-[#5b1d48] focus:bg-white focus:outline-none"
              />
            </div>
            {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 border-t border-stone-200 bg-stone-50 p-4">
          <button
            type="button"
            onClick={sendWhatsApp}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-500"
          >
            <MessageCircle className="h-4 w-4" />
            {t("boq.whatsappBtn")}
          </button>
          <button
            type="button"
            onClick={sendEmail}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#16121d] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#5b1d48]"
          >
            <Mail className="h-4 w-4" />
            {t("boq.emailBtn")}
          </button>
        </div>
      </aside>
    </div>
  );
}

function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addItem, setDrawerOpen } = useBoq();
  const { t, tCat, tProductName, tProductDesc, lang } = useLang();
  if (!quickViewProduct) return null;

  const p = quickViewProduct;
  const id = encodeURIComponent(p.id || p.static_id || "");
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const displayName = tProductName(p);
  const displayDesc = tProductDesc(p);

  return (
    <div className="fixed inset-0 z-[1250] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
      <div className="absolute inset-0" onClick={() => setQuickViewProduct(null)} />
      <div className="relative z-10 grid w-full max-w-3xl overflow-hidden rounded-3xl border border-stone-200 bg-white text-[#16121d] shadow-2xl md:grid-cols-2">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          className="absolute right-4 top-4 z-20 rounded-full bg-white/90 p-2 text-[#16121d] shadow-md backdrop-blur-md hover:bg-[#5b1d48] hover:text-white"
          aria-label={t("quickView.closeAria")}
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative bg-stone-100">
          <img
            src={resolveProductImg(p.image_path)}
            alt={displayName}
            width={480}
            height={360}
            loading="lazy"
            decoding="async"
            className="h-64 w-full object-cover md:h-full"
          />
          <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 font-mono text-xs font-semibold text-[#5b1d48] shadow-sm">
            {p.code || "OEM SPEC"}
          </span>
        </div>

        <div className="flex flex-col gap-3 p-7">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#5b1d48]">
            {tCat(p.category)}
          </span>
          <h3 className="text-2xl font-bold text-[#16121d]">{displayName}</h3>
          <p className="text-xs font-semibold text-stone-500">
            {t("quickView.oemPartners")} <span className="text-[#16121d]">{p.brandRefs || t("brands.oemPartner")}</span>
          </p>
          <p className="text-sm leading-relaxed text-stone-600">{displayDesc}</p>

          <ul className="space-y-1.5 border-t border-stone-100 pt-3 text-xs text-stone-700">
            {(p.specs || []).map((s, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-bold text-[#b9893e]">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>

          <div className="mt-auto grid grid-cols-2 gap-2.5 pt-4">
            <button
              type="button"
              onClick={() => {
                addItem(p);
                setQuickViewProduct(null);
                setDrawerOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#5b1d48] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#461537]"
            >
              <Plus className="h-4 w-4" />
              {t("quickView.addBoq")}
            </button>
            <Link
              to={buildLocalizedPath(`/product/${id}`, effectiveLang)}
              onClick={() => setQuickViewProduct(null)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-stone-300 px-4 py-2.5 text-xs font-semibold text-[#16121d] transition hover:border-[#16121d]"
            >
              {t("quickView.fullSpec")}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function QuickSearchModal() {
  const { searchOpen, setSearchOpen, requestProduct } = useBoq();
  const { t, tCat, tDomain, tProductName, lang } = useLang();
  const [q, setQ] = useState("");
  const [scope, setScope] = useState("all");
  const navigate = useNavigate();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const lp = (p) => buildLocalizedPath(p, effectiveLang);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSearchOpen]);

  if (!searchOpen) return null;

  const term = q.trim().toLowerCase();
  const allProductMatches = STATIC_PRODUCTS.filter(
    (p) =>
      !term ||
      p.name.toLowerCase().includes(term) ||
      tProductName(p).toLowerCase().includes(term) ||
      (p.code || "").toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term) ||
      p.protocols.toLowerCase().includes(term) ||
      p.brandRefs.toLowerCase().includes(term)
  );
  const allBrandMatches = STATIC_BRANDS.filter(
    (b) =>
      !term ||
      b.name.toLowerCase().includes(term) ||
      b.domain.toLowerCase().includes(term) ||
      b.origin.toLowerCase().includes(term)
  );
  const productMatches = allProductMatches.slice(0, scope === "products" ? 12 : 6);
  const brandMatches = allBrandMatches.slice(0, scope === "brands" ? 12 : 4);

  const go = (path) => {
    setSearchOpen(false);
    if (term) trackSeoEvent("search_catalog", { queryLength: term.length });
    navigate(lp(path));
  };

  const handleRequestFromSearch = () => {
    const raw = q.trim();
    if (!raw) return;
    requestProduct(raw);
    if (!document.getElementById("on-request")) {
      navigate(lp("/"));
      setTimeout(() => {
        document.getElementById("on-request")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
  };

  const showProducts = scope !== "brands";
  const showBrands = scope !== "products";

  return (
    <div className="fixed inset-0 z-[1260] flex items-start justify-center bg-[#120d19]/65 p-3 pt-12 backdrop-blur-md sm:p-4 sm:pt-16">
      <div className="absolute inset-0" onClick={() => setSearchOpen(false)} />
      <div className="relative z-10 flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/60 bg-white text-[#16121d] shadow-[0_32px_90px_-16px_rgba(22,16,31,0.55),0_0_0_1px_rgba(91,29,72,0.1)]">
        {/* Top gradient hairline */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#5b1d48] to-amber-400/70"
        />

        {/* Sleek borderless search bar with subtle plum wrapper focus */}
        <div className="border-b border-stone-200/80 bg-[#faf9f6]/90 px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2.5 rounded-2xl border border-stone-200/90 bg-white px-3.5 py-2 shadow-xs transition focus-within:border-[#5b1d48]/45 focus-within:ring-2 focus-within:ring-[#5b1d48]/12">
            <Search className="h-4 w-4 shrink-0 text-[#5b1d48]" />
            <input
              type="search"
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("searchModal.placeholder", { count: STATIC_PRODUCTS.length })}
              className="flex-1 bg-transparent text-sm text-[#16121d] placeholder:text-stone-400 focus:outline-none focus-visible:!outline-none"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                className="rounded-full p-1 text-stone-400 transition hover:bg-stone-100 hover:text-[#16121d]"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="shrink-0 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 font-mono text-[10px] font-semibold text-stone-500 transition hover:border-[#5b1d48]/30 hover:text-[#5b1d48]"
            >
              ESC
            </button>
          </div>

          {/* Scope filter chips */}
          <div className="mt-2.5 flex items-center gap-1.5">
            {[
              { id: "all", label: tCat("All"), count: allProductMatches.length + allBrandMatches.length },
              { id: "products", label: t("nav.products"), count: allProductMatches.length },
              { id: "brands", label: t("nav.brands"), count: allBrandMatches.length },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScope(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                  scope === tab.id
                    ? "bg-[#16121d] text-white shadow-xs"
                    : "border border-stone-200 bg-white text-stone-600 hover:border-[#5b1d48]/40 hover:text-[#5b1d48]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0 font-mono text-[10px] ${
                    scope === tab.id ? "bg-amber-300/20 text-amber-200" : "bg-stone-100 text-stone-500"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable results body */}
        <div className="thin-scroll flex-1 space-y-4 overflow-y-auto p-3.5 sm:p-4">
          {showProducts && (
            <div>
              <div className="mb-2 flex items-center justify-between px-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#5b1d48]">
                  {t("searchModal.hardwareSkus", { count: allProductMatches.length })}
                </p>
                {allProductMatches.length > productMatches.length && (
                  <button
                    type="button"
                    onClick={() => go(`/products${term ? `?q=${encodeURIComponent(q.trim())}` : ""}`)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5b1d48] hover:underline"
                  >
                    {t("searchModal.viewAll", { count: allProductMatches.length })}
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                )}
              </div>
              <div className="grid gap-1 sm:grid-cols-1">
                {productMatches.map((p) => (
                  <button
                    key={p.static_id}
                    type="button"
                    onClick={() => go(`/product/${p.static_id}`)}
                    className="group flex w-full items-center gap-3 rounded-2xl border border-transparent px-2.5 py-2 text-left transition hover:border-[#5b1d48]/18 hover:bg-[#5b1d48]/[0.04]"
                  >
                    <img
                      src={resolveProductImg(p.image_path)}
                      alt=""
                      width={40}
                      height={40}
                      loading="lazy"
                      className="h-10 w-10 shrink-0 rounded-xl border border-stone-200/80 bg-stone-100 object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#16121d] transition-colors group-hover:text-[#5b1d48] sm:text-sm">
                        {tProductName(p)}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-stone-500">
                        <span className="rounded bg-stone-100 px-1.5 py-0 font-semibold text-stone-600">
                          {tCat(p.category)}
                        </span>
                        <span className="truncate">{p.brandRefs}</span>
                      </p>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-stone-300 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#5b1d48]" />
                  </button>
                ))}
                {term && productMatches.length === 0 && (
                  <p className="rounded-2xl border border-stone-200/80 bg-[#faf9f6] px-3.5 py-3 text-xs text-stone-600">
                    {t("searchModal.noMatches", { query: q.trim() })}
                  </p>
                )}
              </div>
            </div>
          )}

          {showBrands && (
            <div>
              <div className="mb-2 flex items-center justify-between px-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-stone-500">
                  {t("searchModal.oemPartners")}
                </p>
                {allBrandMatches.length > brandMatches.length && (
                  <button
                    type="button"
                    onClick={() => go(`/brands${term ? `?q=${encodeURIComponent(q.trim())}` : ""}`)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5b1d48] hover:underline"
                  >
                    {t("searchModal.viewAll", { count: allBrandMatches.length })}
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                )}
              </div>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {brandMatches.map((b) => {
                  const logo = resolveBrandLogo(b.logo_path);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => go(`/brands/${b.slug}`)}
                      className="group flex w-full items-center gap-2.5 rounded-2xl border border-stone-200/70 bg-white px-2.5 py-2 text-left transition hover:border-[#5b1d48]/30 hover:bg-[#5b1d48]/[0.03]"
                    >
                      <span className="flex h-8 w-12 shrink-0 items-center justify-center rounded-lg border border-stone-100 bg-white p-1">
                        {logo ? (
                          <img src={logo} alt="" width={40} height={24} loading="lazy" className="max-h-5 w-auto object-contain" />
                        ) : (
                          <span className="text-[10px] font-bold text-[#5b1d48]">{b.name.slice(0, 3)}</span>
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-[#16121d] group-hover:text-[#5b1d48]">{b.name}</p>
                        <p className="truncate text-[10px] text-stone-500">{tDomain(b.domain)}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {term && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#5b1d48]/20 bg-[#faf9f6] p-3">
              <span className="text-xs font-medium text-stone-700">
                {t("searchModal.requestPrompt", { query: q.trim() })}
              </span>
              <button
                type="button"
                onClick={handleRequestFromSearch}
                className="hover-btn-glow inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#5b1d48] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#461537]"
              >
                {t("searchModal.requestBtn", { query: q.trim() })}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Clean modal footer */}
        <div className="flex items-center justify-between border-t border-stone-200/80 bg-[#faf9f6]/90 px-4 py-2 text-[11px] text-stone-500 sm:px-5">
          <span className="flex items-center gap-1.5">
            <kbd className="rounded border border-stone-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-stone-600">Ctrl+K</kbd>
            <span>{t("header.search")}</span>
          </span>
          <button
            type="button"
            onClick={() => go("/sourcing")}
            className="font-semibold text-[#5b1d48] hover:underline"
          >
            {t("footer.productsOnRequest")} &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}

export function SiteLayout({ children }) {
  const { totalCount, setDrawerOpen, setSearchOpen } = useBoq();
  const { t, lang } = useLang();
  const effectiveLang = lang === "ar" ? "ar" : "en";
  const lp = (p) => buildLocalizedPath(p, effectiveLang);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const isProductsGroup = stripLangPrefix(pathname).basePath.startsWith("/product");

  return (
    <div className="min-h-screen bg-[#faf9f6] text-[#16121d]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[2000] focus:rounded-lg focus:bg-[#5b1d48] focus:px-4 focus:py-2 focus:font-bold focus:text-white"
      >
        {t("header.skip")}
      </a>

      {/* Clean Frosted Editorial Navbar */}
      <header className="sticky top-0 z-50 border-b border-stone-200/80 bg-[#faf9f6]/88 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:h-[74px] sm:gap-2.5 sm:px-6 lg:px-8">
          <Link to={lp("/")} className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-stone-200 bg-white p-1 shadow-sm sm:h-10 sm:w-10">
              <img src={logoImg} alt="Plums and Pearls FZE LLC Logo" width={40} height={40} loading="eager" className="h-full w-full object-contain" />
            </div>
            <div>
              <div className="whitespace-nowrap font-display text-[13px] font-bold leading-tight text-[#16121d] sm:text-base">
                Plums &amp; Pearls
              </div>
              <div className="whitespace-nowrap text-[10px] font-semibold tracking-wide text-[#9a6b24] sm:text-[11px]">
                {t("brandSub")}
              </div>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:block">
            <ul className="flex items-center gap-1 rounded-full border border-stone-200/90 bg-white p-1 shadow-sm">
              {NAV_ITEMS.map((item) => {
                const forceProductsActive = item.to === "/products" && isProductsGroup;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={lp(item.to)}
                      end={item.end}
                      className={({ isActive }) =>
                        `block whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium ${
                          isActive || forceProductsActive
                            ? "nav-pill-active bg-[#16121d] font-semibold text-white"
                            : "nav-pill-item text-stone-600"
                        }`
                      }
                    >
                      {t(item.key)}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <LanguageSwitcher />

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="nav-action-pill inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-stone-200 bg-white px-2.5 py-2 text-xs font-semibold text-stone-700 shadow-sm hover:border-[#5b1d48] hover:text-[#5b1d48] sm:px-3"
              aria-label="Search catalog and brands"
            >
              <Search className="h-3.5 w-3.5 text-[#5b1d48]" />
              <span className="hidden md:inline">{t("header.search")}</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="group nav-action-pill inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#5b1d48]/25 bg-[#5b1d48]/10 px-2.5 py-1.5 text-xs font-bold text-[#5b1d48] hover:bg-[#5b1d48] hover:text-white sm:gap-1.5 sm:px-3 sm:py-2"
            >
              <ClipboardList className="h-3.5 w-3.5 transition-transform duration-200 group-hover:scale-110" />
              <span>{t("header.boq")}</span>
              <span className="rounded-full bg-[#5b1d48] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white transition-colors duration-200 group-hover:bg-amber-300 group-hover:text-[#16121d]">
                {totalCount}
              </span>
            </button>

            <a
              href={`https://wa.me/${CONTACT.whatsappNumber}`}
              target="_blank"
              rel="noopener"
              className="hover-btn-glow hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-500 sm:inline-flex"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {t("header.whatsapp")}
            </a>
          </div>
        </div>
      </header>

      <main id="main-content">{children}</main>

      {/* Compact Dark Architectural Footer with mobile floating taskbar clearance */}
      <footer
        className="relative overflow-hidden border-t border-white/10 bg-[#120d19] pb-24 pt-9 text-stone-400 lg:pb-6 lg:pt-10"
        role="contentinfo"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/45 to-transparent"
        />
        <div className="pointer-events-none absolute -top-24 left-1/4 h-48 w-96 rounded-full bg-[#5b1d48]/22 blur-[90px]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-7 border-b border-white/10 pb-7 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-4">
              <Link to={lp("/")} className="inline-flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white p-1 shadow-xs">
                  <img src={logoImg} alt="Plums and Pearls Logo" width={36} height={36} loading="lazy" className="h-full w-full object-contain" />
                </div>
                <div>
                  <div className="font-display text-sm font-bold text-white">Plums &amp; Pearls</div>
                  <div className="text-[10px] font-semibold tracking-wide text-amber-300">
                    FZE LLC · Dubai, UAE
                  </div>
                </div>
              </Link>
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-stone-400">
                {t("footer.blurb")}
              </p>
              <div className="mt-3.5 flex flex-wrap gap-1.5">
                <a
                  href={`https://wa.me/${CONTACT.whatsappNumber}`}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-600 hover:text-white"
                >
                  <MessageCircle className="h-3 w-3" />
                  {t("header.whatsapp")}
                </a>
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold text-stone-200 transition hover:border-amber-300/40 hover:text-amber-200"
                >
                  <Mail className="h-3 w-3" />
                  Email
                </a>
                <a
                  href={CONTACT.mapsUrl}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold text-stone-200 transition hover:border-amber-300/40 hover:text-amber-200"
                >
                  <MapPin className="h-3 w-3" />
                  Maps
                </a>
              </div>
            </div>

            <div className="lg:col-span-3">
              <h4 className="mb-2.5 font-display text-xs font-bold uppercase tracking-wider text-white">{t("footer.explore")}</h4>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                <li><Link to={lp("/")} className="footer-link">{t("nav.home")}</Link></li>
                <li><Link to={lp("/about")} className="footer-link">{t("nav.about")}</Link></li>
                <li><Link to={lp("/brands")} className="footer-link">{t("nav.brands")}</Link></li>
                <li><Link to={lp("/products")} className="footer-link">{t("nav.products")}</Link></li>
                <li><Link to={lp("/sourcing")} className="footer-link">{t("footer.productsOnRequest")}</Link></li>
                <li><Link to={lp("/knowledge")} className="footer-link">{t("footer.knowledgeCenter")}</Link></li>
                <li><Link to={lp("/contact")} className="footer-link">{t("nav.contact")}</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h4 className="mb-2.5 font-display text-xs font-bold uppercase tracking-wider text-white">{t("footer.categories")}</h4>
              <ul className="space-y-1.5 text-xs">
                <li><Link to={lp("/categories/knx-automation")} className="footer-link">{t("footer.catAutomation")}</Link></li>
                <li><Link to={lp("/categories/industrial-plc")} className="footer-link">{t("footer.catControl")}</Link></li>
                <li><Link to={lp("/categories/switchgear")} className="footer-link">{t("footer.catSwitchgear")}</Link></li>
                <li><Link to={lp("/categories/ac-motors-and-bearings")} className="footer-link">AC Motors &amp; Bearings</Link></li>
                <li><Link to={lp("/categories")} className="footer-link font-semibold text-amber-300">{t("footer.allCategories")}</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h4 className="mb-2.5 font-display text-xs font-bold uppercase tracking-wider text-white">{t("footer.office")}</h4>
              <ul className="space-y-1.5 text-xs">
                <li className="text-stone-300">{t("footer.addressLine1")}</li>
                <li>{t("footer.addressLine2")}</li>
                <li>
                  <a href="tel:+971558652898" className="font-medium text-stone-200 transition hover:text-amber-300">
                    +971 55 865 2898
                  </a>
                </li>
                <li>
                  <a href={`mailto:${CONTACT.email}`} className="break-all text-stone-300 transition hover:text-amber-300">
                    {CONTACT.email}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-4 text-[11px] text-stone-500">
            <p>&copy; {new Date().getFullYear()} {t("footer.rights")}</p>
            <div className="flex flex-wrap items-center gap-3">
              <Link to={lp("/terms")} className="text-stone-400 underline-offset-4 transition hover:text-amber-300 hover:underline">
                {t("footer.terms")}
              </Link>
              <span className="text-stone-600">·</span>
              <span>{t("footer.serving")}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Mobile Dock Taskbar */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-3.5 pb-[max(0.85rem,env(safe-area-inset-bottom))] lg:hidden">
        <nav
          className="mobile-floating-bar pointer-events-auto relative grid w-full max-w-[396px] grid-cols-5 items-center gap-1 rounded-[28px] border border-white/15 bg-[#16101f]/92 p-1.5 shadow-[0_20px_50px_-10px_rgba(22,16,31,0.58),inset_0_1px_0_rgba(255,255,255,0.16)] ring-1 ring-[#5b1d48]/30 backdrop-blur-2xl"
          aria-label="Mobile floating menu taskbar"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/45 to-transparent"
          />
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const forceProductsActive = item.to === "/products" && isProductsGroup;
            return (
              <NavLink
                key={item.to}
                to={lp(item.to)}
                end={item.end}
                className={({ isActive }) => {
                  const active = isActive || forceProductsActive;
                  return `group relative flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-[22px] px-1 py-1.5 text-[10px] leading-none transition-all duration-200 active:scale-95 ${
                    active
                      ? "bg-gradient-to-b from-[#7a2460] to-[#4c153d] font-bold text-white shadow-[0_8px_20px_-4px_rgba(122,36,96,0.65),inset_0_1px_0_rgba(255,255,255,0.25)] ring-1 ring-amber-300/35"
                      : "font-medium text-stone-300/85 hover:bg-white/[0.06] hover:text-white"
                  }`;
                }}
              >
                {({ isActive }) => {
                  const active = isActive || forceProductsActive;
                  return (
                    <>
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-transform duration-200 ${
                          active
                            ? "scale-105 text-amber-200"
                            : "text-stone-300/90 group-hover:text-white"
                        }`}
                        strokeWidth={active ? 2.25 : 1.85}
                      />
                      <span className="max-w-full truncate whitespace-nowrap tracking-tight">
                        {t(item.key)}
                      </span>
                      {active && (
                        <span
                          aria-hidden="true"
                          className="h-[2.5px] w-4 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.85)]"
                        />
                      )}
                    </>
                  );
                }}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <BoqDrawer />
      <QuickViewModal />
      <QuickSearchModal />
    </div>
  );
}
