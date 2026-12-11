/**
 * Privacy-conscious conversion telemetry for B2B procurement actions.
 * Deliberately excludes personal contact details, emails, phone numbers,
 * or full RFQ text, and never treats channel clicks as confirmed orders.
 */
const ALLOWED_EVENTS = new Set([
  "view_product",
  "view_brand",
  "view_category",
  "search_catalog",
  "add_to_boq",
  "remove_from_boq",
  "start_rfq",
  "submit_rfq",
  "click_whatsapp",
  "click_email",
  "click_phone",
  "request_custom_product",
]);

export function trackSeoEvent(eventName, metadata = {}) {
  if (!ALLOWED_EVENTS.has(eventName) || typeof window === "undefined") return;

  // Strip any accidental PII fields
  const cleanMeta = {};
  for (const [k, v] of Object.entries(metadata || {})) {
    if (/email|phone|mobile|name|company|message|notes/i.test(k)) continue;
    if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") {
      cleanMeta[k] = typeof v === "string" ? v.slice(0, 120) : v;
    }
  }

  const payload = {
    event: eventName,
    path: window.location.pathname || "/",
    lang: document.documentElement.lang || "en",
    meta: cleanMeta,
  };

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, {
        page_path: payload.path,
        language: payload.lang,
        ...cleanMeta,
      });
    }
  } catch {
    // Ignore analytics hook errors
  }

  try {
    const isStaticHost =
      /\.github\.io$/i.test(window.location.hostname || "") ||
      (typeof import.meta !== "undefined" && import.meta.env?.VITE_STATIC_ONLY === "1");
    if (!isStaticHost && navigator.sendBeacon) {
      const body = JSON.stringify(payload);
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon("/api/seo.php?action=event", blob);
    }
  } catch {
    // Telemetry must never break UX
  }
}
