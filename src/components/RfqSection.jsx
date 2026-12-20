import React, { useEffect, useRef, useState } from "react";
import { Check, Copy, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { CONTACT } from "../catalog.js";
import { trackSeoEvent } from "../seo/core/analytics.js";
import { useLang } from "../context/LanguageContext.jsx";

export function RfqSection({ id = "contact", showMap = false, hideHeader = false }) {
  const { t, tObj, lang } = useLang();
  const [copiedKey, setCopiedKey] = useState("");
  const mapContainerRef = useRef(null);
  const [mapRenderKey, setMapRenderKey] = useState(0);

  useEffect(() => {
    if (!showMap || !mapContainerRef.current) return;
    let lastW = Math.round(mapContainerRef.current.clientWidth / 24);
    let lastDpr = window.devicePixelRatio || 1;
    const check = () => {
      if (!mapContainerRef.current) return;
      const nextW = Math.round(mapContainerRef.current.clientWidth / 24);
      const nextDpr = window.devicePixelRatio || 1;
      if (nextW !== lastW || nextDpr !== lastDpr) {
        lastW = nextW;
        lastDpr = nextDpr;
        setMapRenderKey((k) => k + 1);
      }
    };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(check) : null;
    if (ro) ro.observe(mapContainerRef.current);
    window.addEventListener("resize", check);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("resize", check);
    };
  }, [showMap]);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [sector, setSector] = useState("Residential & Smart Villa");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const sectors = tObj("rfq.sectors");
    if (Array.isArray(sectors) && sectors.length && !sectors.includes(sector)) {
      setSector(sectors[0]);
    }
  }, [lang]);

  const copyText = async (key, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const validate = () => {
    if (!name.trim() || !message.trim()) {
      setError(t("rfq.validationError"));
      return false;
    }
    setError("");
    return true;
  };

  const dispatchWhatsApp = () => {
    if (!validate()) return;
    trackSeoEvent("submit_rfq", { channel: "whatsapp", sector });
    trackSeoEvent("click_whatsapp", { source: "rfq_form" });
    const lines = [
      "Hello Plums & Pearls Team,",
      `Name: ${name.trim()}`,
      company.trim() ? `Company: ${company.trim()}` : null,
      `Sector: ${sector}`,
      `Requirement: ${message.trim()}`,
    ].filter(Boolean);
    window.open(
      `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank",
      "noopener"
    );
  };

  const dispatchEmail = () => {
    if (!validate()) return;
    trackSeoEvent("submit_rfq", { channel: "email", sector });
    trackSeoEvent("click_email", { source: "rfq_form" });
    const subject = `RFQ Inquiry (${sector}) - ${company.trim() || name.trim()}`;
    const body = [
      `Name: ${name.trim()}`,
      `Company: ${company.trim() || "N/A"}`,
      `Sector: ${sector}`,
      "",
      "Requirement / BOQ Details:",
      message.trim(),
    ].join("\n");
    window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section id={id} className="border-t border-stone-200 bg-white py-7 text-[#16121d] sm:py-16">
      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
        {!hideHeader && (
          <div className="mb-5 max-w-2xl sm:mb-9">
            <span className="text-xs font-bold uppercase tracking-widest text-[#5b1d48]">
              {t("rfq.eyebrow")}
            </span>
            <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#16121d] sm:mt-2 sm:text-4xl">
              {t("rfq.title")}
            </h2>
            <p className="mt-2 text-xs text-stone-600 sm:mt-3 sm:text-base">
              {t("rfq.subtitle")}
            </p>
          </div>
        )}

        <div className="grid gap-5 sm:gap-8 lg:grid-cols-12 lg:items-start">
          <div className="grid min-w-0 gap-2.5 sm:gap-3.5 lg:col-span-5">
            <div className="hover-card-luxe flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-[#faf9f6] p-3.5 sm:items-start sm:p-5">
              <div className="flex min-w-0 gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#5b1d48]/10 text-[#5b1d48]">
                  <Phone className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#16121d]">{t("rfq.phoneTitle")}</h3>
                  <a href="tel:+971558652898" className="mt-1 block text-sm font-medium text-stone-700 hover:text-[#5b1d48]">
                    +971 55 865 2898
                  </a>
                  <a href="tel:+971555660189" className="block text-sm text-stone-600 hover:text-[#5b1d48]">
                    +971 55 566 0189
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyText("phone", CONTACT.phonePrimary)}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-[#5b1d48]"
              >
                {copiedKey === "phone" ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedKey === "phone" ? t("rfq.copied") : t("rfq.copy")}
              </button>
            </div>

            <div className="hover-card-luxe flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-[#faf9f6] p-3.5 sm:items-start sm:p-5">
              <div className="flex min-w-0 gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#16121d]">{t("rfq.waTitle")}</h3>
                  <a
                    href={`https://wa.me/${CONTACT.whatsappNumber}`}
                    target="_blank"
                    rel="noopener"
                    className="mt-1 block truncate text-xs font-medium text-emerald-700 hover:underline sm:text-sm"
                  >
                    {t("rfq.waLink")}
                  </a>
                </div>
              </div>
              <a
                href={`https://wa.me/${CONTACT.whatsappNumber}`}
                target="_blank"
                rel="noopener"
                className="hover-btn-glow shrink-0 whitespace-nowrap rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                {t("rfq.open")}
              </a>
            </div>

            <div className="hover-card-luxe flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-[#faf9f6] p-3.5 sm:items-start sm:p-5">
              <div className="flex min-w-0 gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#5b1d48]/10 text-[#5b1d48]">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#16121d]">{t("rfq.emailTitle")}</h3>
                  <a href={`mailto:${CONTACT.email}`} className="mt-1 block break-all text-sm font-medium text-stone-700 hover:text-[#5b1d48]">
                    {CONTACT.email}
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyText("email", CONTACT.email)}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-[#5b1d48]"
              >
                {copiedKey === "email" ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedKey === "email" ? t("rfq.copied") : t("rfq.copy")}
              </button>
            </div>

            <div className="hover-card-luxe flex gap-3 rounded-2xl border border-stone-200 bg-[#faf9f6] p-3.5 sm:gap-3.5 sm:p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700">
                <MapPin className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#16121d]">{t("rfq.hqTitle")}</h3>
                <p className="mt-1 text-xs text-stone-700 sm:text-sm">{t("footer.addressLine1")}</p>
                <p className="text-xs text-stone-500 sm:text-sm">{t("footer.addressLine2")}</p>
                <a
                  href={CONTACT.mapsUrl}
                  target="_blank"
                  rel="noopener"
                  className="mt-2 inline-block text-xs font-semibold text-[#5b1d48] hover:underline"
                >
                  {t("rfq.openMaps")}
                </a>
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-stone-200 bg-[#faf9f6] p-4 shadow-sm sm:rounded-3xl sm:p-8 lg:col-span-7">
            <h3 className="text-xl font-bold text-[#16121d] sm:text-2xl">{t("rfq.formTitle")}</h3>
            <p className="mt-1 text-sm text-stone-600">
              {t("rfq.formSub")}
            </p>

            <form
              toolname="prepare_rfq_inquiry"
              tooldescription="Populate a B2B hardware RFQ procurement form for Plums and Pearls FZE LLC in Dubai, UAE. User reviews and sends via WhatsApp or Email."
              onSubmit={(e) => {
                e.preventDefault();
                dispatchWhatsApp();
              }}
              className="mt-5 grid gap-4"
              noValidate
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${id}-name`} className="mb-1.5 block text-xs font-semibold text-stone-700">
                    {t("rfq.nameLabel")}
                  </label>
                  <input
                    id={`${id}-name`}
                    name="name"
                    type="text"
                    required
                    toolparamdescription="Full name of the procurement or engineering contact"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("rfq.namePlaceholder")}
                    className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-[#16121d] outline-none transition focus:border-[#5b1d48]"
                  />
                </div>
                <div>
                  <label htmlFor={`${id}-company`} className="mb-1.5 block text-xs font-semibold text-stone-700">
                    {t("rfq.companyLabel")}
                  </label>
                  <input
                    id={`${id}-company`}
                    name="company"
                    type="text"
                    toolparamdescription="Optional company or contracting organization name"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={t("rfq.companyPlaceholder")}
                    className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-[#16121d] outline-none transition focus:border-[#5b1d48]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor={`${id}-sector`} className="mb-1.5 block text-xs font-semibold text-stone-700">
                  {t("rfq.sectorLabel")}
                </label>
                <select
                  id={`${id}-sector`}
                  name="sector"
                  toolparamdescription="Project sector (Residential & Smart Villa, Commercial / Hospitality / BMS, or Industrial & IT Hardware)"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-[#16121d] outline-none transition focus:border-[#5b1d48]"
                >
                  {(t("rfq.sectors") || []).map((s, idx) => (
                    <option key={idx} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor={`${id}-msg`} className="mb-1.5 block text-xs font-semibold text-stone-700">
                  {t("rfq.msgLabel")}
                </label>
                <textarea
                  id={`${id}-msg`}
                  name="requirement"
                  rows={4}
                  required
                  toolparamdescription="Requested OEM part numbers, quantities, brands, or IT equipment specifications"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t("rfq.msgPlaceholder")}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-[#16121d] outline-none transition focus:border-[#5b1d48]"
                />
              </div>

              {error && (
                <p className="text-xs font-semibold text-red-600" role="alert">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2.5 pt-1 sm:flex sm:flex-wrap sm:gap-3">
                <button
                  type="button"
                  onClick={dispatchWhatsApp}
                  className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-emerald-500 sm:px-6 sm:py-3 sm:text-sm"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  {t("rfq.sendWa")}
                </button>
                <button
                  type="button"
                  onClick={dispatchEmail}
                  className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#16121d] px-4 py-2.5 text-xs font-bold text-[#16121d] transition hover:bg-[#16121d] hover:text-white sm:px-6 sm:py-3 sm:text-sm"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  {t("rfq.sendEmail")}
                </button>
              </div>
            </form>
          </div>
        </div>

        {showMap && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm sm:mt-8 sm:rounded-3xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/80 bg-[#faf9f6] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#5b1d48]" />
                <span className="text-xs font-bold text-[#16121d] sm:text-sm">
                  {t("footer.addressLine1")} · {t("footer.addressLine2")}
                </span>
              </div>
              <a
                href={CONTACT.mapsUrl}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-1 rounded-full border border-[#5b1d48]/25 bg-white px-3 py-1 text-[11px] font-bold text-[#5b1d48] transition hover:bg-[#5b1d48] hover:text-white"
              >
                {t("rfq.openMaps")}
              </a>
            </div>
            <div ref={mapContainerRef} className="h-72 w-full bg-stone-100 sm:h-[380px]">
              <iframe
                key={mapRenderKey}
                title="Plums and Pearls FZE LLC · Deira, Dubai Location Map"
                src="https://maps.google.com/maps?q=Plums+and+Pearls+FZE+LLC,+Al+Murar,+Dubai&ll=25.2785812,55.3121585&z=18&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ width: "100%", height: "100%", display: "block" }}
                className="border-0"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
