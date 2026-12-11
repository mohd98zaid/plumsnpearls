// Shared catalog, 28 global OEM brands, 20 component lines, and PHP API hydration
// Hydrates seamlessly from api/products.php & api/brands.php when hosted on PHP/MySQL,
// and provides rich static catalog & SEO-ready data everywhere.

import { ALL_STATIC_PRODUCTS } from "./data/products100.js";

export const CONTACT = {
  company: "Plums and Pearls FZE LLC",
  phonePrimary: "+971 55 865 2898",
  phoneSecondary: "+971 55 566 0189",
  whatsappNumber: "971558652898",
  email: "sales@plumsnpearls.com",
  addressLine1: "Eternity Hub, Business Centre",
  addressLine2: "Deira, Dubai, United Arab Emirates",
  mapsUrl: "https://maps.google.com/?q=Eternity+Hub+Business+Centre+Deira+Dubai",
};

export const STATIC_PRODUCTS = ALL_STATIC_PRODUCTS;

export const STATIC_BRANDS = [
  {
    id: "b1",
    name: "Weinzierl",
    logo_path: "b1.png",
    domain: "KNX & Gateways",
    origin: "Germany",
    specialty: "KNX IP routers, USB interfaces, BAOS modules, and Modbus/BACnet/EnOcean gateways.",
  },
  {
    id: "b2",
    name: "Zennio",
    logo_path: "b2.png",
    domain: "KNX & Smart Building",
    origin: "Spain",
    specialty: "Capacitive glass touch panels, hospitality GRMS controllers, and KNX actuators.",
  },
  {
    id: "b3",
    name: "STEINEL",
    logo_path: "b3.png",
    domain: "Sensors & Lighting",
    origin: "Germany",
    specialty: "True Presence, infrared, and ultrasonic occupancy sensors for KNX & DALI-2.",
  },
  {
    id: "b4",
    name: "Legrand",
    logo_path: "b4.png",
    domain: "Switchgear & Wiring",
    origin: "France",
    specialty: "Architectural wiring accessories, structured cabling, and distribution protection.",
  },
  {
    id: "b5",
    name: "Siemens",
    logo_path: "b5.png",
    domain: "Industrial & BMS",
    origin: "Germany",
    specialty: "GAMMA instabus KNX devices, industrial PLCs, HMIs, and HVAC building controls.",
  },
  {
    id: "b6",
    name: "Schneider Electric",
    logo_path: "b6.png",
    domain: "Switchgear & Power",
    origin: "France",
    specialty: "SpaceLogic KNX, circuit protection, contactors, and energy management systems.",
  },
  {
    id: "b7",
    name: "Hager",
    logo_path: "b7.png",
    domain: "Switchgear & Power",
    origin: "Germany",
    specialty: "Distribution boards, DIN-rail modular protection, and KNX building automation.",
  },
  {
    id: "b8",
    name: "JUNG",
    logo_path: "b8.png",
    domain: "KNX & Smart Building",
    origin: "Germany",
    specialty: "LS 990 architectural switches, KNX push-button sensors, and room controllers.",
  },
  {
    id: "b9",
    name: "Theben",
    logo_path: "b9.png",
    domain: "Sensors & Lighting",
    origin: "Germany",
    specialty: "LUXORliving/KNX actuators, astronomical time switches, and presence detectors.",
  },
  {
    id: "b10",
    name: "ESYLUX",
    logo_path: "b10.png",
    domain: "Sensors & Lighting",
    origin: "Germany",
    specialty: "Intelligent presence detectors, DALI-2 lighting controllers, and emergency lighting.",
  },
  {
    id: "b11",
    name: "KAISER",
    logo_path: "b11.png",
    domain: "Installation Systems",
    origin: "Germany",
    specialty: "Airtight flush-mounting boxes, concrete casting housings, and fire-rated enclosures.",
  },
  {
    id: "b12",
    name: "Lingg & Janke",
    logo_path: "b12.png",
    domain: "KNX & Gateways",
    origin: "Germany",
    specialty: "KNX smart metering interfaces, M-Bus gateways, and binary I/O modules.",
  },
  {
    id: "b13",
    name: "Elsner Elektronik",
    logo_path: "b13.png",
    domain: "Sensors & Lighting",
    origin: "Germany",
    specialty: "KNX weather stations, wind/rain sensors, and precision indoor climate controllers.",
  },
  {
    id: "b14",
    name: "WAGO",
    logo_path: "b14.png",
    domain: "Industrial & BMS",
    origin: "Germany",
    specialty: "CAGE CLAMP terminal blocks, lever connectors, and industrial I/O controllers.",
  },
  {
    id: "b15",
    name: "ABB",
    logo_path: "b15.png",
    domain: "Industrial & BMS",
    origin: "Switzerland",
    specialty: "ABB i-bus KNX, miniature circuit breakers, drives, and industrial automation.",
  },
  {
    id: "b16",
    name: "MK by Honeywell",
    logo_path: "b16.png",
    domain: "Switchgear & Wiring",
    origin: "UK",
    specialty: "High-grade UK-standard wiring accessories, sockets, and circuit protection.",
  },
  {
    id: "b17",
    name: "Gira",
    logo_path: "b17.svg",
    monogram: "GIRA",
    accent: "#1f2937",
    domain: "KNX & Smart Building",
    origin: "Germany",
    specialty: "System 55 switches, Gira X1/HomeServer KNX visualization, and door intercoms.",
  },
  {
    id: "b18",
    name: "MDT Technologies",
    logo_path: "b18.svg",
    monogram: "MDT",
    accent: "#0f4c81",
    domain: "KNX & Gateways",
    origin: "Germany",
    specialty: "High-density KNX switching/dimming actuators, glass push-buttons, and IP routers.",
  },
  {
    id: "b19",
    name: "Busch-Jaeger",
    logo_path: "b19.svg",
    monogram: "BJ",
    accent: "#991b1b",
    domain: "KNX & Smart Building",
    origin: "Germany",
    specialty: "Architectural switch ranges, KNX Busch-priOn controllers, and room automation.",
  },
  {
    id: "b20",
    name: "Mean Well",
    logo_path: "b20.svg",
    monogram: "MW",
    accent: "#0369a1",
    domain: "Power & Drives",
    origin: "Taiwan",
    specialty: "Industrial DIN-rail 24V/48V DC power supplies, KNX bus PSUs, and DALI LED drivers.",
  },
  {
    id: "b21",
    name: "Phoenix Contact",
    logo_path: "b21.svg",
    monogram: "PX",
    accent: "#0f766e",
    domain: "Industrial & BMS",
    origin: "Germany",
    specialty: "PLCnext controllers, surge protection devices, managed switches, and terminal blocks.",
  },
  {
    id: "b22",
    name: "Eaton",
    logo_path: "b22.svg",
    monogram: "EATON",
    accent: "#1d4ed8",
    domain: "Switchgear & Power",
    origin: "Ireland / USA",
    specialty: "xEffect MCBs/MCCBs, industrial push buttons, smart relays, and UPS systems.",
  },
  {
    id: "b23",
    name: "Beckhoff",
    logo_path: "b23.svg",
    monogram: "BECKHOFF",
    accent: "#b91c1c",
    domain: "Industrial & BMS",
    origin: "Germany",
    specialty: "PC-based TwinCAT controllers, EtherCAT I/O terminals, and building automation.",
  },
  {
    id: "b24",
    name: "Omron",
    logo_path: "b24.svg",
    monogram: "OMRON",
    accent: "#0284c7",
    domain: "Industrial & BMS",
    origin: "Japan",
    specialty: "Industrial PLCs, photoelectric/proximity sensors, safety relays, and panel meters.",
  },
  {
    id: "b25",
    name: "B.E.G. Luxomat",
    logo_path: "b25.svg",
    monogram: "B.E.G.",
    accent: "#334155",
    domain: "Sensors & Lighting",
    origin: "Germany",
    specialty: "DALI-2 & KNX occupancy detectors, high-bay warehouse sensors, and daylight control.",
  },
  {
    id: "b26",
    name: "Finder",
    logo_path: "b26.svg",
    monogram: "FINDER",
    accent: "#1e40af",
    domain: "Switchgear & Power",
    origin: "Italy",
    specialty: "Modular relays, NFC astronomical timers, MID energy meters, and cabinet heaters.",
  },
  {
    id: "b27",
    name: "Loxone",
    logo_path: "b27.svg",
    monogram: "LOXONE",
    accent: "#4d7c0f",
    domain: "KNX & Smart Building",
    origin: "Austria",
    specialty: "Miniserver building controllers, Tree/Air extensions, and multi-zone climate/audio.",
  },
  {
    id: "b28",
    name: "Somfy",
    logo_path: "b28.svg",
    monogram: "SOMFY",
    accent: "#ca8a04",
    domain: "Motion & Shading",
    origin: "France",
    specialty: "Motorized curtain, roller blind, and exterior louver automation with KNX/RS485.",
  },
];

export const SECTOR_ARCHITECTURE = {
  residential: {
    badge: "RESIDENTIAL & LUXURY VILLAS",
    title: "Seamless Living & Architectural Control",
    summary:
      "Unified lighting scenes, motorized shading, multi-zone climate control, and bespoke glass/metal keypads built on open KNX standards.",
    standards: ["KNX / KNX Secure", "DALI-2 Dimming", "Voice & App Gateway"],
    components: [
      "Touch Screen Room Controllers",
      "Architectural Switches & Sockets",
      "Blind & Dimming Actuators",
      "Weather & Presence Sensors",
    ],
    brands: ["JUNG", "Zennio", "Gira", "MDT", "Somfy"],
  },
  commercial: {
    badge: "COMMERCIAL TOWERS & HOSPITALITY",
    title: "Energy-Optimized BMS & Guest Experience",
    summary:
      "Scalable floor-by-floor automation reducing HVAC and lighting loads through precision presence detection, GRMS keycards, and centralized IP routing.",
    standards: ["BACnet / IP", "KNX IP Routing", "DALI-2 Emergency"],
    components: [
      "True-Presence Ceiling Sensors",
      "Hospitality GRMS Keypads",
      "KNX IP Routers & Metering Gateways",
      "High-Channel DIN Relay Actuators",
    ],
    brands: ["STEINEL", "ESYLUX", "B.E.G.", "Weinzierl", "Schneider Electric"],
  },
  industrial: {
    badge: "INDUSTRIAL PANELS & INFRASTRUCTURE",
    title: "Rugged Control, Power & Interconnect",
    summary:
      "High-uptime electrical distribution, DIN-rail power redundancy, PLC logic controllers, surge protection, and vibration-proof panel termination hardware.",
    standards: ["IEC 61131-3 PLC", "EtherCAT / Modbus", "24V DC Redundant"],
    components: [
      "Industrial PLCs & Remote I/O",
      "Regulated DIN-Rail Power Supplies",
      "MCBs, Surge Arresters & Relays",
      "LSZH Bus Cables & Lever Connectors",
    ],
    brands: ["Siemens", "Beckhoff", "WAGO", "Phoenix Contact", "ABB"],
  },
};

export function escHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function resolveProductImg(imagePath) {
  if (!imagePath) return "/prd/controllers.jpg";
  if (imagePath.startsWith("http") || imagePath.startsWith("/")) return imagePath;
  return imagePath.includes("/") ? `/${imagePath}` : `/prd/${imagePath}`;
}

export function resolveBrandLogo(logoPath) {
  if (!logoPath) return null;
  if (logoPath.startsWith("http") || logoPath.startsWith("/")) return logoPath;
  return logoPath.includes("/") ? `/${logoPath}` : `/bnd/${logoPath}`;
}

function enrichProduct(p, idx) {
  const match = STATIC_PRODUCTS.find(
    (s) =>
      s.static_id === p.static_id ||
      s.name.toLowerCase() === String(p.name || "").toLowerCase()
  );
  return {
    ...(match || {}),
    ...p,
    code: p.code || match?.code || `PNP-CAT-${String(idx + 1).padStart(2, "0")}`,
    brandRefs: p.brandRefs || match?.brandRefs || "Global Tier-1 OEMs",
    protocols: p.protocols || match?.protocols || "OEM Spec · Industrial Grade",
    specs: p.specs || match?.specs || [
      "Genuine OEM manufacturer warranty",
      "UAE & MENA technical support",
      "Available for project BOQ pricing",
    ],
    applications: p.applications || match?.applications || [
      "Commercial",
      "Residential",
      "Industrial",
    ],
    leadTime: p.leadTime || match?.leadTime || "Available on Request",
  };
}

export async function fetchProducts() {
  try {
    const res = await fetch("/api/products.php", {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      return STATIC_PRODUCTS.map(enrichProduct);
    }
    const merged = [...data];
    for (const sp of STATIC_PRODUCTS) {
      const exists = merged.some(
        (m) => String(m.name || "").toLowerCase() === sp.name.toLowerCase()
      );
      if (!exists) merged.push(sp);
    }
    return merged.map(enrichProduct);
  } catch {
    return STATIC_PRODUCTS.map(enrichProduct);
  }
}

export async function fetchProductById(id) {
  const cleanId = String(id || "").trim();
  if (!cleanId) return null;

  // Static IDs (e.g. "s11") live locally; only query MySQL for numeric DB IDs
  if (/^\d+$/.test(cleanId)) {
    try {
      const res = await fetch(`/api/products.php?id=${encodeURIComponent(cleanId)}`, {
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        const data = await res.json();
        if (data && !data.error && data.name) {
          return enrichProduct(data, 0);
        }
      }
    } catch {
      // Fall back to static list
    }
  }

  const fallback = STATIC_PRODUCTS.find(
    (p) => p.static_id === cleanId || String(p.id) === cleanId
  );
  return fallback ? enrichProduct(fallback, 0) : null;
}

export async function fetchBrands() {
  try {
    const res = await fetch("/api/brands.php", {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      return STATIC_BRANDS;
    }
    const merged = data.map((b) => {
      const known = STATIC_BRANDS.find(
        (sb) =>
          (sb.logo_path && sb.logo_path === b.logo_path) ||
          sb.name.toLowerCase() === String(b.name || "").toLowerCase()
      );
      return {
        domain: known?.domain || "OEM Partner",
        origin: known?.origin || "Global",
        specialty:
          known?.specialty ||
          "Certified automation & electrical components supplied via Plums & Pearls Dubai.",
        ...b,
      };
    });
    for (const sb of STATIC_BRANDS) {
      const exists = merged.some(
        (m) =>
          (sb.logo_path && m.logo_path === sb.logo_path) ||
          String(m.name || "").toLowerCase() === sb.name.toLowerCase()
      );
      if (!exists) merged.push(sb);
    }
    return merged;
  } catch {
    return STATIC_BRANDS;
  }
}
