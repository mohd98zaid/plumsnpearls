import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  Cpu,
  Mail,
  MessageCircle,
  Network,
  Plus,
  Server,
  Sparkles,
} from "lucide-react";
import { CONTACT } from "../catalog.js";
import { trackSeoEvent } from "../seo/core/analytics.js";
import { useBoq } from "../context/BoqContext.jsx";
import { useLang } from "../context/LanguageContext.jsx";

const LANE_ICONS = [Network, Server, Camera, Cpu];

export function OnRequestSection({ compact = false }) {
  const { addItem, setDrawerOpen, requestPrefill } = useBoq();
  const { t, tObj } = useLang();
  const partInputRef = useRef(null);
  const options = tObj("onRequest.options") || [];
  const lanes = (tObj("onRequest.lanes") || []).map((l, idx) => ({
    ...l,
    icon: LANE_ICONS[idx % LANE_ICONS.length],
  }));
  const [catIndex, setCatIndex] = useState(0);
  const category = options[catIndex] || options[0] || "IT & Networking Hardware";
  const [partText, setPartText] = useState("");
  const [addedMsg, setAddedMsg] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (requestPrefill?.ts && requestPrefill.text) {
      setPartText(requestPrefill.text);
      setError("");
      const targetEl = document.getElementById("on-request");
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      setTimeout(() => {
        partInputRef.current?.focus();
      }, 280);
    }
  }, [requestPrefill?.ts, requestPrefill?.text]);

  const validate = () => {
    if (!partText.trim()) {
      setError(t("onRequest.validationError"));
      return false;
    }
    setError("");
    return true;
  };

  const handleAddToBoq = () => {
    if (!validate()) return;
    trackSeoEvent("request_custom_product", { channel: "boq", category });
    addItem({
      key: `custom-${Date.now()}`,
      name: partText.trim(),
      code: `ON REQUEST · ${category}`,
    });
    setAddedMsg(true);
    setPartText("");
    setTimeout(() => setAddedMsg(false), 2000);
    setDrawerOpen(true);
  };

  const handleWhatsApp = () => {
    if (!validate()) return;
    trackSeoEvent("request_custom_product", { channel: "whatsapp", category });
    trackSeoEvent("click_whatsapp", { source: "on_request" });
    const text = `Hello Plums & Pearls,\nI would like to source a Product on Request:\nCategory: ${category}\nItem / Spec: ${partText.trim()}`;
    window.open(
      `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener"
    );
  };

  const handleEmail = () => {
    if (!validate()) return;
    trackSeoEvent("request_custom_product", { channel: "email", category });
    trackSeoEvent("click_email", { source: "on_request" });
    const subject = `Product on Request (${category})`;
    const body = `Hello Plums & Pearls Team,\n\nPlease quote availability and lead time for the following item on request:\n\nCategory: ${category}\nProduct / Part Number / Spec:\n${partText.trim()}\n`;
    window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section
      id="on-request"
      className={compact ? "py-7 sm:py-10" : "py-8 sm:py-14"}
    >
      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
        <div className="bg-dark-grid relative overflow-hidden rounded-3xl bg-[#16101f] p-4 text-white shadow-2xl sm:rounded-[32px] sm:p-9 lg:p-11">
          <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-[#7e2262]/30 blur-[110px]" />
          <div className="pointer-events-none absolute -bottom-16 left-10 h-64 w-64 rounded-full bg-amber-400/15 blur-[110px]" />

          <div className="relative max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-[11px] font-semibold text-amber-200 sm:text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              {t("onRequest.badge")}
            </div>
            <h2 className="mt-3 text-xl font-bold tracking-tight text-white sm:mt-4 sm:text-4xl">
              {t("onRequest.title")}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-stone-300 sm:mt-3 sm:text-base">
              {t("onRequest.subtitle")}
            </p>
          </div>

          <div className="relative mt-5 grid grid-cols-2 gap-2.5 sm:mt-7 sm:gap-4 lg:grid-cols-4">
            {lanes.map((lane) => {
              const Icon = lane.icon;
              return (
                <article
                  key={lane.tag}
                  className="group hover-card-dark flex flex-col rounded-2xl border border-white/10 bg-white/[0.05] p-3 backdrop-blur-md sm:p-5"
                >
                  <div className="relative z-10 mb-2 flex items-center justify-between gap-1.5 sm:mb-3">
                    <span className="truncate text-[9px] font-bold uppercase tracking-wider text-amber-300 sm:text-[10px]">
                      {lane.tag}
                    </span>
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-amber-200 transition-all duration-300 group-hover:scale-105 group-hover:bg-amber-300/20 sm:h-9 sm:w-9 sm:rounded-xl">
                      <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </div>
                  </div>
                  <h3 className="text-xs font-bold text-white sm:text-base">{lane.title}</h3>
                  <ul className="mt-2 space-y-1 text-[11px] leading-snug text-stone-300 sm:mt-3 sm:space-y-1.5 sm:text-xs">
                    {(lane.items || []).slice(0, 3).map((item) => (
                      <li key={item} className="flex items-start gap-1.5 sm:gap-2">
                        <span className="text-amber-300">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>

          <div className="relative mt-5 rounded-2xl border border-white/15 bg-white/[0.06] p-3.5 backdrop-blur-xl sm:mt-7 sm:p-6">
            <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-4">
                <label
                  htmlFor={compact ? "req-cat-compact" : "req-cat-home"}
                  className="mb-1.5 block text-xs font-semibold text-stone-200"
                >
                  {t("onRequest.catLabel")}
                </label>
                <select
                  id={compact ? "req-cat-compact" : "req-cat-home"}
                  value={catIndex}
                  onChange={(e) => setCatIndex(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/15 bg-[#120d19] px-3.5 py-3 text-sm text-white outline-none focus:border-amber-300"
                >
                  {options.map((opt, idx) => (
                    <option key={idx} value={idx}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-4">
                <label
                  htmlFor={compact ? "req-part-compact" : "req-part-home"}
                  className="mb-1.5 block text-xs font-semibold text-stone-200"
                >
                  {t("onRequest.partLabel")}
                </label>
                <input
                  ref={partInputRef}
                  id={compact ? "req-part-compact" : "req-part-home"}
                  type="text"
                  value={partText}
                  onChange={(e) => setPartText(e.target.value)}
                  placeholder={t("onRequest.partPlaceholder")}
                  className="w-full rounded-xl border border-white/15 bg-[#120d19] px-3.5 py-3 text-sm text-white placeholder:text-stone-500 outline-none focus:border-amber-300"
                />
              </div>

              <div className="flex flex-wrap gap-2 lg:col-span-4">
                <button
                  type="button"
                  onClick={handleAddToBoq}
                  className="hover-btn-glow inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-amber-300 px-3.5 py-2.5 text-xs font-bold text-[#16121d] hover:bg-amber-200 sm:px-4 sm:py-3"
                >
                  {addedMsg ? <Check className="h-4 w-4 shrink-0" /> : <Plus className="h-4 w-4 shrink-0" />}
                  {addedMsg ? t("onRequest.added") : t("onRequest.addBoq")}
                </button>
                <button
                  type="button"
                  onClick={handleWhatsApp}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500 sm:px-4 sm:py-3"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  {t("onRequest.whatsapp")}
                </button>
                <button
                  type="button"
                  onClick={handleEmail}
                  className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:border-amber-300 sm:px-4 sm:py-3"
                  aria-label={t("onRequest.emailBtn")}
                >
                  <Mail className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </div>

            {error && (
              <p className="mt-2.5 text-xs font-semibold text-amber-300" role="alert">
                {error}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
