export const SITE_CONFIG = {
  siteUrl: "https://plumsnpearls.com",
  brandName: "Plums & Pearls",
  legalName: "Plums and Pearls FZE LLC",
  tagline: "B2B Industrial Automation, Building Automation, Switchgear & IT Sourcing in Dubai, UAE",
  businessModel: "Wholesale Engineering Hardware Supplier & Procurement Desk (RFQ / BOQ)",
  email: "sales@plumsnpearls.com",
  phonePrimary: "+971 55 865 2898",
  phonePrimaryHref: "+971558652898",
  phoneSecondary: "+971 55 566 0189",
  phoneSecondaryHref: "+971555660189",
  whatsappNumber: "971558652898",
  defaultImage: "/img/hero_automation.jpg",
  logoImage: "/img/logo.png",
  address: {
    streetAddress: "Eternity Hub, Business Centre, Deira",
    addressLocality: "Dubai",
    addressRegion: "Dubai",
    addressCountry: "AE",
    countryName: "United Arab Emirates",
    mapsUrl: "https://maps.google.com/?q=Eternity+Hub+Business+Centre+Deira+Dubai",
    geo: {
      latitude: 25.2733,
      longitude: 55.3078,
    },
  },
  openingHours: [
    {
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "18:00",
    },
    {
      dayOfWeek: ["Saturday"],
      opens: "09:30",
      closes: "14:00",
    },
  ],
  markets: {
    primary: [
      { code: "AE-DU", name: "Dubai", countryCode: "AE", label: "Dubai, UAE" },
      { code: "AE-AZ", name: "Abu Dhabi", countryCode: "AE", label: "Abu Dhabi, UAE" },
      { code: "AE-SH", name: "Sharjah", countryCode: "AE", label: "Sharjah, UAE" },
    ],
    secondary: [
      { code: "SA", name: "Saudi Arabia", arName: "المملكة العربية السعودية" },
      { code: "QA", name: "Qatar", arName: "قطر" },
      { code: "OM", name: "Oman", arName: "عمان" },
      { code: "BH", name: "Bahrain", arName: "البحرين" },
      { code: "KW", name: "Kuwait", arName: "الكويت" },
      { code: "JO", name: "Jordan", arName: "الأردن" },
    ],
    countryCodes: ["AE", "SA", "QA", "OM", "BH", "KW", "JO"],
  },
  crawlerPolicy: {
    disallowPaths: ["/admin/", "/api/", "/private/", "/tmp/", "/seo/", "/storage/"],
    contentSignal: "search=yes, ai-train=no",
    searchBots: [
      "Googlebot",
      "Bingbot",
      "OAI-SearchBot",
      "ChatGPT-User",
      "Claude-SearchBot",
      "Claude-User",
      "PerplexityBot",
      "Perplexity-User",
      "Applebot",
    ],
    trainingBots: ["GPTBot", "ClaudeBot", "Google-Extended", "CCBot"],
    allowTrainingByDefault: false,
  },
  sameAs: [],
};

export function slugify(input = "") {
  return String(input || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
