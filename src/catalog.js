// Shared catalog, 28 global OEM brands, 20 component lines, and PHP API hydration
// Hydrates seamlessly from api/products.php & api/brands.php when hosted on PHP/MySQL,
// and provides rich static catalog & SEO-ready data everywhere.

import { ALL_STATIC_PRODUCTS } from "./data/products100.js";
import { slugify } from "./seo/config/site.config.js";
import { resolveSingleManufacturerName } from "./seo/core/schema.js";

export const CONTACT = {
  company: "Plums and Pearls FZE LLC",
  phonePrimary: "+971 55 865 2898",
  phoneSecondary: "+971 55 566 0189",
  whatsappNumber: "971558652898",
  email: "sales@plumsnpearls.com",
  addressLine1: "Eternity Hub, Business Centre",
  addressLine2: "Deira, Dubai, United Arab Emirates",
  mapsUrl: "https://www.google.com/maps/place/Plums+and+Pearls+FZE+LLC/@25.2785812,55.3121585,19z/data=!4m6!3m5!1s0x3e5f430070ef539b:0xbd63675a9b867209!8m2!3d25.2785812!4d55.3121585!16s%2Fg%2F11_14y_qvh",
};

export function enrichProduct(p, idx = 0) {
  const match = ALL_STATIC_PRODUCTS.find(
    (s) =>
      (p.static_id && s.static_id === p.static_id) ||
      s.name.toLowerCase() === String(p.name || "").toLowerCase()
  );
  const base = { ...(match || {}), ...p };
  const stableId = base.static_id || (base.id !== undefined && base.id !== null ? String(base.id) : "");
  const canonicalSlug = base.slug || slugify(base.name || stableId || `item-${idx + 1}`);
  const manufacturerName = resolveSingleManufacturerName(base);
  const productType =
    base.product_type ||
    (manufacturerName ? "oem_product" : "component_family");

  return {
    ...base,
    slug: canonicalSlug,
    product_type: productType,
    manufacturer_name: manufacturerName,
    code: base.code || base.sku || match?.code || `PNP-CAT-${String(idx + 1).padStart(2, "0")}`,
    brandRefs: base.brandRefs || match?.brandRefs || "Multi-Brand OEM Sourcing",
    protocols: base.protocols || match?.protocols || "OEM Spec · Industrial Grade",
    specs: Array.isArray(base.specs)
      ? base.specs
      : typeof base.specifications === "string" && base.specifications.trim()
        ? base.specifications.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
        : match?.specs || [
            "Genuine OEM hardware sourcing via Dubai trade desk",
            "UAE & MENA commercial procurement support",
            "Available for project BOQ & RFQ pricing",
          ],
    applications: Array.isArray(base.applications)
      ? base.applications
      : typeof base.applications === "string" && base.applications.trim()
        ? base.applications.split(",").map((s) => s.trim()).filter(Boolean)
        : match?.applications || ["Commercial", "Residential", "Industrial"],
    leadTime: base.lead_time || base.leadTime || match?.leadTime || "Available on Request · Dubai RFQ",
    quote_only: base.quote_only === undefined ? true : Boolean(Number(base.quote_only)),
    availability_status: base.availability_status || null,
  };
}

export const STATIC_PRODUCTS = ALL_STATIC_PRODUCTS.map((p, idx) => enrichProduct(p, idx));

const RAW_STATIC_BRANDS = [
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
  {
    id: "b29",
    name: "Honeywell",
    logo_path: "b29.png",
    domain: "Industrial & BMS",
    origin: "USA",
    specialty: "Building management controllers, HVAC motorized valves, actuators, and field sensors.",
  },
  {
    id: "b30",
    name: "Johnson Controls",
    logo_path: "b30.png",
    domain: "Industrial & BMS",
    origin: "Ireland / USA",
    specialty: "Metasys BMS field controllers, VAV box actuators, thermostats, and chiller telemetry.",
  },
  {
    id: "b31",
    name: "Danfoss",
    logo_path: "b31.png",
    domain: "Industrial & BMS",
    origin: "Denmark",
    specialty: "VLT variable frequency drives, pressure transmitters, and hydronic HVAC control valves.",
  },
  {
    id: "b32",
    name: "Belimo",
    logo_path: "b32.png",
    domain: "Motion & Shading",
    origin: "Switzerland",
    specialty: "HVAC damper actuators, pressure-independent control valves, and BACnet/Modbus flow meters.",
  },
  {
    id: "b33",
    name: "Mitsubishi Electric",
    logo_path: "b33.png",
    domain: "Industrial & BMS",
    origin: "Japan",
    specialty: "MELSEC iQ-R/FX PLCs, GOT HMIs, servo drives, and industrial molded-case switchgear.",
  },
  {
    id: "b34",
    name: "Rockwell Automation",
    logo_path: "b34.png",
    domain: "Industrial & BMS",
    origin: "USA",
    specialty: "Allen-Bradley CompactLogix/ControlLogix PLCs, PowerFlex VFDs, and safety controllers.",
  },
  {
    id: "b35",
    name: "Rittal",
    logo_path: "b35.png",
    domain: "Installation Systems",
    origin: "Germany",
    specialty: "IP66 industrial enclosures, VX25 panel cabinets, rack cooling units, and busbar distributions.",
  },
  {
    id: "b36",
    name: "Weidmüller",
    logo_path: "b36.png",
    domain: "Installation Systems",
    origin: "Germany",
    specialty: "Klippon Connect terminal blocks, managed industrial Ethernet switches, and DIN power supplies.",
  },
  {
    id: "b37",
    name: "Tridonic",
    logo_path: "b37.svg",
    domain: "Sensors & Lighting",
    origin: "Austria",
    specialty: "DALI-2 LED drivers, sceneCOM lighting controllers, emergency converters, and wireless modules.",
  },
  {
    id: "b38",
    name: "OSRAM",
    logo_path: "b38.png",
    domain: "Sensors & Lighting",
    origin: "Germany",
    specialty: "OPTOTRONIC DALI-2 and 0-10V constant-current/voltage LED drivers and lighting management units.",
  },
  {
    id: "b39",
    name: "Chint",
    logo_path: "b39.png",
    domain: "Switchgear & Power",
    origin: "China",
    specialty: "DIN-rail MCBs, NXM molded-case circuit breakers, AC contactors, and digital panel meters.",
  },
  {
    id: "b40",
    name: "DEHN",
    logo_path: "b40.svg",
    domain: "Switchgear & Power",
    origin: "Germany",
    specialty: "Type 1+2+3 DEHNventil/DEHNguard lightning arresters and KNX/PoE data-line surge protection.",
  },
  {
    id: "b41",
    name: "Eelectron",
    logo_path: "b41.svg",
    domain: "KNX & Smart Building",
    origin: "Italy",
    specialty: "Architectural Italian KNX glass keypads, hospitality GRMS interfaces, and DIN multifunction actuators.",
  },
  {
    id: "b42",
    name: "Lutron",
    logo_path: "b42.svg",
    domain: "Sensors & Lighting",
    origin: "USA",
    specialty: "Architectural dimming processors, luxury keypads, DALI/0-10V interfaces, and motorized shades.",
  },
  {
    id: "b43",
    name: "Cisco",
    logo_path: "b43.png",
    domain: "IT & Networking",
    origin: "USA",
    specialty: "Catalyst managed switches, ISR enterprise routers, Wi-Fi access points, and Meraki cloud hardware.",
  },
  {
    id: "b44",
    name: "HPE Aruba",
    logo_path: "b44.png",
    domain: "IT & Networking",
    origin: "USA",
    specialty: "Aruba CX campus/core PoE+ switches, Wi-Fi 6E/7 access points, and SD-Branch gateways.",
  },
  {
    id: "b45",
    name: "Ubiquiti",
    logo_path: "b45.png",
    domain: "IT & Networking",
    origin: "USA",
    specialty: "UniFi managed Layer-2/3 PoE switches, security gateways, Wi-Fi APs, and fiber distribution hardware.",
  },
  {
    id: "b46",
    name: "MikroTik",
    logo_path: "b46.png",
    domain: "IT & Networking",
    origin: "Latvia",
    specialty: "Cloud Core Routers (CCR), CRS managed SFP+ switches, and industrial DIN-rail LTE/RouterBOARDs.",
  },
  {
    id: "b47",
    name: "Fortinet",
    logo_path: "b47.png",
    domain: "IT & Networking",
    origin: "USA",
    specialty: "FortiGate next-generation firewalls, FortiSwitch PoE access switches, and rugged OT/BMS appliances.",
  },
  {
    id: "b48",
    name: "Dell Technologies",
    logo_path: "b48.png",
    domain: "IT & Networking",
    origin: "USA",
    specialty: "PowerEdge rack/tower servers, PowerSwitch data-center switching, storage arrays, and workstations.",
  },
  {
    id: "b49",
    name: "HPE",
    logo_path: "b49.png",
    domain: "IT & Networking",
    origin: "USA",
    specialty: "ProLiant Gen10/Gen11 enterprise servers, MSA SAN storage, smart array controllers, and server spares.",
  },
  {
    id: "b50",
    name: "Lenovo",
    logo_path: "b50.png",
    domain: "IT & Networking",
    origin: "Hong Kong / USA",
    specialty: "ThinkSystem enterprise servers, ThinkStation CAD/BIM workstations, and commercial endpoints.",
  },
  {
    id: "b51",
    name: "Synology",
    logo_path: "b51.png",
    domain: "IT & Networking",
    origin: "Taiwan",
    specialty: "RackStation & DiskStation NAS appliances, backup servers, and enterprise surveillance NVRs.",
  },
  {
    id: "b52",
    name: "APC by Schneider Electric",
    logo_path: "b52.png",
    domain: "IT & Networking",
    origin: "USA / France",
    specialty: "Smart-UPS online rackmount power backup, metered rack PDUs, and NetShelter server enclosures.",
  },
  {
    id: "b53",
    name: "Vertiv",
    logo_path: "b53.png",
    domain: "IT & Networking",
    origin: "USA",
    specialty: "Liebert online double-conversion UPS systems, precision rack cooling, and intelligent PDUs.",
  },
  {
    id: "b54",
    name: "Hikvision",
    logo_path: "b54.png",
    domain: "IT & Networking",
    origin: "China",
    specialty: "Enterprise IP surveillance cameras, NVR storage servers, ANPR systems, and biometric access terminals.",
  },
  {
    id: "b55",
    name: "Axis Communications",
    logo_path: "b55.png",
    domain: "IT & Networking",
    origin: "Sweden",
    specialty: "Network IP cameras, thermal perimeter analytics, PTZ domes, and SIP access/intercom units.",
  },
  {
    id: "b56",
    name: "TP-Link Omada",
    logo_path: "b56.png",
    domain: "IT & Networking",
    origin: "Singapore",
    specialty: "Omada JetStream managed PoE+ switches, multi-gigabit fiber uplinks, and commercial Wi-Fi APs.",
  },
  {
    id: "b57",
    name: "Juniper Networks",
    logo_path: "b57.png",
    domain: "IT & Networking",
    origin: "USA",
    specialty: "EX Series campus switches, SRX branch firewalls, and QFX high-density data-center fabrics.",
  },
  {
    id: "b58",
    name: "Netgear",
    logo_path: "b58.png",
    domain: "IT & Networking",
    origin: "USA",
    specialty: "AV Line and ProSAFE managed PoE+ switches engineered for IP-AV, BMS, and high-throughput VLANs.",
  },
  {
    id: "b59",
    name: "Panduit",
    logo_path: "b59.png",
    domain: "IT & Networking",
    origin: "USA",
    specialty: "Cat6A/Cat6 structured copper & fiber optic cabling, patch panels, and server rack management.",
  },
  {
    id: "b60",
    name: "Teltonika",
    logo_path: "b60.png",
    domain: "IT & Networking",
    origin: "Lithuania",
    specialty: "Industrial DIN-rail 4G/5G cellular routers, Modbus/MQTT telemetry gateways, and PoE switches.",
  },
  {
    id: "b61",
    name: "Delta Electronics",
    logo_path: "b61.png",
    domain: "Industrial & BMS",
    origin: "Taiwan",
    specialty: "DVP/AS series industrial PLCs, variable frequency drives, DOP HMIs, and DIN-rail power supplies.",
  },
  {
    id: "b62",
    name: "Pepperl+Fuchs",
    logo_path: "b62.png",
    domain: "Sensors & Lighting",
    origin: "Germany",
    specialty: "Inductive, capacitive, and ultrasonic sensors, AS-Interface masters, and intrinsic safety barriers.",
  },
  {
    id: "b63",
    name: "SICK",
    logo_path: "b63.png",
    domain: "Sensors & Lighting",
    origin: "Germany",
    specialty: "Photoelectric industrial sensors, safety light curtains, rotary encoders, and LiDAR measurement units.",
  },
  {
    id: "b64",
    name: "ifm electronic",
    logo_path: "b64.png",
    domain: "Sensors & Lighting",
    origin: "Germany",
    specialty: "IO-Link masters, industrial pressure/flow/temperature transducers, and condition monitoring sensors.",
  },
  {
    id: "b65",
    name: "Keyence",
    logo_path: "b65.svg",
    domain: "Sensors & Lighting",
    origin: "Japan",
    specialty: "Fiber-optic amplifiers, precision laser sensors, KV modular PLCs, and machine vision hardware.",
  },
  {
    id: "b66",
    name: "Moxa",
    logo_path: "b66.svg",
    domain: "IT & Networking",
    origin: "Taiwan",
    specialty: "Rugged DIN-rail EDS Ethernet switches, Modbus-to-TCP gateways, and industrial OT/IT serial servers.",
  },
  {
    id: "b67",
    name: "Socomec",
    logo_path: "b67.svg",
    domain: "Switchgear & Power",
    origin: "France",
    specialty: "DIRIS multifunction power meters, motorized transfer switches, and modular load-break isolators.",
  },
  {
    id: "b68",
    name: "Carlo Gavazzi",
    logo_path: "b68.png",
    domain: "Industrial & BMS",
    origin: "Switzerland",
    specialty: "Solid-state relays, panel energy analyzers, monitoring relays, and capacitive proximity switches.",
  },
  {
    id: "b69",
    name: "Basalte",
    logo_path: "b69.svg",
    domain: "KNX & Smart Building",
    origin: "Belgium",
    specialty: "Luxury Belgian brass & bronze KNX capacitive touch keypads (Sentido/Fibonacci) and Core servers.",
  },
  {
    id: "b70",
    name: "Crestron",
    logo_path: "b70.svg",
    domain: "KNX & Smart Building",
    origin: "USA",
    specialty: "Commercial AV distribution, enterprise room control processors, and architectural touchscreens.",
  },
  {
    id: "b71",
    name: "BTicino",
    logo_path: "b71.png",
    domain: "Switchgear & Wiring",
    origin: "Italy",
    specialty: "Living Now & Axolute architectural wiring accessories, MyHOME bus controls, and intercom panels.",
  },
  {
    id: "b72",
    name: "Philips Dynalite",
    logo_path: "b72.png",
    domain: "Sensors & Lighting",
    origin: "Netherlands",
    specialty: "Networked DALI-2 lighting controllers, rack dimming cabinets, and hotel/commercial multi-sensors.",
  },
  {
    id: "b73",
    name: "Palo Alto Networks",
    logo_path: "b73.png",
    domain: "IT & Networking",
    origin: "USA",
    specialty: "Enterprise next-generation firewalls, PA-Series hardware appliances, and OT zero-trust segmentation.",
  },
  {
    id: "b74",
    name: "Sophos",
    logo_path: "b74.png",
    domain: "IT & Networking",
    origin: "UK",
    specialty: "XGS hardware security firewalls, CS managed PoE+ switches, and Wi-Fi 6 enterprise access points.",
  },
  {
    id: "b75",
    name: "SonicWall",
    logo_path: "b75.png",
    domain: "IT & Networking",
    origin: "USA",
    specialty: "TZ and NSa perimeter security appliances, multi-gigabit switches, and SonicWave wireless hardware.",
  },
  {
    id: "b76",
    name: "Ruckus Networks",
    logo_path: "b76.png",
    domain: "IT & Networking",
    origin: "USA",
    specialty: "High-density hospitality & commercial Wi-Fi 6/6E/7 APs and ICX stackable campus switches.",
  },
  {
    id: "b77",
    name: "D-Link",
    logo_path: "b77.png",
    domain: "IT & Networking",
    origin: "Taiwan",
    specialty: "Managed Gigabit/10G PoE switches, industrial SFP fiber media converters, and commercial APs.",
  },
  {
    id: "b78",
    name: "QNAP",
    logo_path: "b78.png",
    domain: "IT & Networking",
    origin: "Taiwan",
    specialty: "Enterprise rackmount NAS appliances, 10GbE managed switches, and centralized backup storage.",
  },
  {
    id: "b79",
    name: "Supermicro",
    logo_path: "b79.png",
    domain: "IT & Networking",
    origin: "USA",
    specialty: "Rackmount enterprise compute servers, AI/GPU workstations, and high-density JBOD storage chassis.",
  },
  {
    id: "b80",
    name: "HID Global",
    logo_path: "b80.png",
    domain: "IT & Networking",
    origin: "USA",
    specialty: "iCLASS SE & Signo mobile-ready RFID door access readers, controllers, and proximity credentials.",
  },
  {
    id: "b81",
    name: "Hanwha Vision",
    logo_path: "b81.png",
    domain: "IT & Networking",
    origin: "South Korea",
    specialty: "Wisenet commercial AI IP surveillance cameras, stainless industrial housings, and NVR servers.",
  },
  {
    id: "b82",
    name: "Bosch Security",
    logo_path: "b82.png",
    domain: "IT & Networking",
    origin: "Germany",
    specialty: "Enterprise IP cameras, public address/voice evacuation systems (PA/BGM), and access controllers.",
  },
  {
    id: "b83",
    name: "Western Digital",
    logo_path: "b83.png",
    domain: "IT & Networking",
    origin: "USA",
    specialty: "Ultrastar data-center enterprise drives, NVMe SSDs, and WD Purple 24/7 NVR surveillance disks.",
  },
  {
    id: "b84",
    name: "Seagate",
    logo_path: "b84.png",
    domain: "IT & Networking",
    origin: "USA / Ireland",
    specialty: "Exos enterprise SAS/SATA server drives and SkyHawk AI surveillance storage solutions.",
  },
  {
    id: "b85",
    name: "Fenner",
    logo_path: "b85.svg",
    domain: "Motion & Shading",
    origin: "UK / India",
    specialty: "Industrial V-belts, timing belts, taper-lock pulleys, couplings, and power transmission drives.",
  },
  {
    id: "b86",
    name: "HIWIN",
    logo_path: "b86.svg",
    domain: "Motion & Shading",
    origin: "Taiwan",
    specialty: "Precision linear guideways, ball screws, linear actuators, and industrial motion systems.",
  },
  {
    id: "b87",
    name: "FAG",
    logo_path: "b87.svg",
    domain: "Motion & Shading",
    origin: "Germany",
    specialty: "Precision ball bearings, spherical roller bearings, and tapered roller bearings.",
  },
  {
    id: "b88",
    name: "SKF",
    logo_path: "b88.svg",
    domain: "Motion & Shading",
    origin: "Sweden",
    specialty: "Industrial deep-groove ball bearings, spherical roller bearings, pillow blocks, and seals.",
  },
  {
    id: "b89",
    name: "NTN",
    logo_path: "b89.svg",
    domain: "Motion & Shading",
    origin: "Japan",
    specialty: "Precision ball, cylindrical, needle, and tapered roller bearings plus mounted bearing units.",
  },
  {
    id: "b90",
    name: "Dunlop",
    logo_path: "b90.svg",
    domain: "Motion & Shading",
    origin: "UK",
    specialty: "Industrial transmission belts, bearings, roller chains, couplings, and conveyor components.",
  },
  {
    id: "b91",
    name: "TECO",
    logo_path: "b91.svg",
    domain: "Motion & Shading",
    origin: "Taiwan",
    specialty: "Three-phase AC induction motors, VFDs, industrial drives, and power control equipment.",
  },
  {
    id: "b92",
    name: "WEG",
    logo_path: "b92.svg",
    domain: "Motion & Shading",
    origin: "Brazil",
    specialty: "Industrial AC electric motors, frequency drives, soft starters, and automation controls.",
  },
  {
    id: "b93",
    name: "VEMAT",
    logo_path: "b93.svg",
    domain: "Motion & Shading",
    origin: "Germany",
    specialty: "European IE2/IE3/IE4 AC induction motors, foot/flange motors, and industrial drives.",
  },
  {
    id: "b94",
    name: "GVS",
    logo_path: "b94.svg",
    domain: "KNX & Smart Building",
    origin: "China",
    specialty: "KNX smart touch panels, push-button sensors, DIN-rail actuators, and building controls.",
  },
  {
    id: "b95",
    name: "HDL",
    logo_path: "b95.svg",
    domain: "KNX & Smart Building",
    origin: "China",
    specialty: "KNX and Buspro building automation, hospitality GRMS controllers, dimming, and keypads.",
  },
  {
    id: "b96",
    name: "Autonics",
    logo_path: "b96.svg",
    domain: "Industrial & BMS",
    origin: "South Korea",
    specialty: "Industrial photoelectric/proximity sensors, temperature controllers, PID meters, and timers.",
  },
  {
    id: "b97",
    name: "DSE",
    logo_path: "b97.svg",
    domain: "Industrial & BMS",
    origin: "UK",
    specialty: "Deep Sea Electronics generator controllers, AMF modules, battery chargers, and control systems.",
  },
];

export const STATIC_BRANDS = RAW_STATIC_BRANDS.map((b) => ({
  ...b,
  slug: slugify(b.name),
  relationship_type: "supplier",
}));

export function resolveBrandBySlug(slugOrName) {
  const clean = String(slugOrName || "").trim().toLowerCase();
  return STATIC_BRANDS.find(
    (b) => b.slug === clean || b.name.toLowerCase() === clean || String(b.id) === clean
  ) || null;
}

export function resolveProductByIdOrSlug(list, idOrSlug) {
  const clean = String(idOrSlug || "").trim().toLowerCase();
  return (list || STATIC_PRODUCTS).find(
    (p) =>
      String(p.static_id || "").toLowerCase() === clean ||
      String(p.id || "").toLowerCase() === clean ||
      String(p.slug || "").toLowerCase() === clean
  ) || null;
}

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
    brands: ["JUNG", "Zennio", "Gira", "MDT Technologies", "Somfy"],
    industryPath: "/industries/residential-automation",
    cards: [
      {
        imagePath: "touch_screen.jpg",
        tagKey: "sectors.resCard1Tag",
        titleKey: "sectors.resCard1Title",
        descKey: "sectors.resCard1Desc",
        linkKey: "sectors.resCard1Link",
        to: "/categories/knx-automation",
      },
      {
        imagePath: "curtain_motors.jpg",
        tagKey: "sectors.resCard2Tag",
        titleKey: "sectors.resCard2Title",
        descKey: "sectors.resCard2Desc",
        linkKey: "sectors.resCard2Link",
        to: "/categories/curtain-motors",
      },
    ],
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
    brands: ["STEINEL", "ESYLUX", "B.E.G. Luxomat", "Weinzierl", "Schneider Electric"],
    industryPath: "/industries/commercial-buildings",
    cards: [
      {
        imagePath: "grms_keypad.jpg",
        tagKey: "sectors.comCard1Tag",
        titleKey: "sectors.comCard1Title",
        descKey: "sectors.comCard1Desc",
        linkKey: "sectors.comCard1Link",
        to: "/categories/grms",
      },
      {
        imagePath: "presence_thermostat.jpg",
        tagKey: "sectors.comCard2Tag",
        titleKey: "sectors.comCard2Title",
        descKey: "sectors.comCard2Desc",
        linkKey: "sectors.comCard2Link",
        to: "/categories/lighting-control",
      },
    ],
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
    industryPath: "/industries/industrial-infrastructure",
    cards: [
      {
        imagePath: "knx_din_modules.jpg",
        tagKey: "sectors.dinTag",
        titleKey: "sectors.dinTitle",
        descKey: "sectors.dinDesc",
        linkKey: "sectors.dinLink",
        to: "/categories/industrial-plc",
      },
      {
        imagePath: "industrial_switchgear.jpg",
        tagKey: "sectors.swTag",
        titleKey: "sectors.swTitle",
        descKey: "sectors.swDesc",
        linkKey: "sectors.swLink",
        to: "/categories/switchgear",
      },
    ],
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

export function withBaseUrl(relPath) {
  const base =
    (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.BASE_URL) || "/";
  if (!relPath) return base;
  if (/^https?:\/\//i.test(relPath)) return relPath;
  const cleanBase = base.endsWith("/") ? base : `${base}/`;
  const cleanRel = String(relPath).replace(/^\/+/, "");
  return `${cleanBase}${cleanRel}`;
}

export function resolveProductImg(imagePath) {
  if (!imagePath) return withBaseUrl("prd/controllers.jpg");
  if (imagePath.startsWith("http")) return imagePath;
  if (imagePath.startsWith("/")) return withBaseUrl(imagePath);
  return withBaseUrl(imagePath.includes("/") ? imagePath : `prd/${imagePath}`);
}

export function resolveBrandLogo(logoPath) {
  if (!logoPath) return null;
  if (logoPath.startsWith("http")) return logoPath;
  if (logoPath.startsWith("/")) return withBaseUrl(logoPath);
  return withBaseUrl(logoPath.includes("/") ? logoPath : `bnd/${logoPath}`);
}

const isStaticOnlyHost =
  (typeof window !== "undefined" && /\.github\.io$/i.test(window.location.hostname || "")) ||
  (typeof import.meta !== "undefined" && Boolean(import.meta.env?.VITE_STATIC_ONLY === "1"));

let phpApiStatus = isStaticOnlyHost ? false : null; // null = unknown, true = active PHP/MySQL, false = static build host

function isJsonResponse(res) {
  return Boolean(res && (res.headers.get("content-type") || "").toLowerCase().includes("application/json"));
}

export async function fetchProducts() {
  if (phpApiStatus === false) {
    return STATIC_PRODUCTS;
  }
  try {
    const unifiedRes = await fetch("/api/catalog.php?type=products", {
      headers: { Accept: "application/json" },
    }).catch(() => null);

    if (unifiedRes && unifiedRes.ok && isJsonResponse(unifiedRes)) {
      phpApiStatus = true;
      const payload = await unifiedRes.json();
      if (payload && Array.isArray(payload.products)) {
        return payload.products.map(enrichProduct);
      }
    }

    if (unifiedRes && !isJsonResponse(unifiedRes)) {
      phpApiStatus = false;
      return STATIC_PRODUCTS;
    }

    const res = await fetch("/api/products.php", {
      headers: { Accept: "application/json" },
    });
    if (!res.ok || !isJsonResponse(res)) {
      phpApiStatus = false;
      return STATIC_PRODUCTS;
    }
    phpApiStatus = true;
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      return STATIC_PRODUCTS;
    }
    const merged = [...data];
    for (const sp of STATIC_PRODUCTS) {
      const exists = merged.some(
        (m) =>
          (m.static_id && m.static_id === sp.static_id) ||
          String(m.name || "").toLowerCase() === sp.name.toLowerCase()
      );
      if (!exists) merged.push(sp);
    }
    return merged.map(enrichProduct);
  } catch {
    return STATIC_PRODUCTS;
  }
}

export async function fetchProductById(idOrSlug) {
  const cleanId = String(idOrSlug || "").trim();
  if (!cleanId) return null;

  if (phpApiStatus !== false) {
    try {
      const unifiedRes = await fetch(
        `/api/catalog.php?type=product&id=${encodeURIComponent(cleanId)}`,
        { headers: { Accept: "application/json" } }
      ).catch(() => null);
      if (unifiedRes && isJsonResponse(unifiedRes)) {
        phpApiStatus = true;
        if (unifiedRes.status === 404 || unifiedRes.status === 410) {
          return null;
        }
        if (unifiedRes.ok) {
          const data = await unifiedRes.json();
          if (data && data.product && data.product.name) {
            return enrichProduct(data.product, 0);
          }
        }
      } else if (unifiedRes && !isJsonResponse(unifiedRes)) {
        phpApiStatus = false;
      }
    } catch {
      // Fall back gracefully when offline / static preview
    }

    if (phpApiStatus !== false && /^\d+$/.test(cleanId)) {
      try {
        const res = await fetch(`/api/products.php?id=${encodeURIComponent(cleanId)}`, {
          headers: { Accept: "application/json" },
        });
        if (res.ok && isJsonResponse(res)) {
          phpApiStatus = true;
          const data = await res.json();
          if (data && !data.error && data.name) {
            return enrichProduct(data, 0);
          }
        }
      } catch {
        // Fall back to static list
      }
    }
  }

  return resolveProductByIdOrSlug(STATIC_PRODUCTS, cleanId);
}

export async function fetchBrands() {
  if (phpApiStatus === false) {
    return STATIC_BRANDS;
  }
  try {
    const unifiedRes = await fetch("/api/catalog.php?type=brands", {
      headers: { Accept: "application/json" },
    }).catch(() => null);
    if (unifiedRes && unifiedRes.ok && isJsonResponse(unifiedRes)) {
      phpApiStatus = true;
      const payload = await unifiedRes.json();
      if (payload && Array.isArray(payload.brands)) {
        return payload.brands.map((b) => ({
          ...b,
          slug: b.slug || slugify(b.name),
          relationship_type: b.relationship_type || "supplier",
        }));
      }
    }

    if (unifiedRes && !isJsonResponse(unifiedRes)) {
      phpApiStatus = false;
      return STATIC_BRANDS;
    }

    const res = await fetch("/api/brands.php", {
      headers: { Accept: "application/json" },
    });
    if (!res.ok || !isJsonResponse(res)) {
      phpApiStatus = false;
      return STATIC_BRANDS;
    }
    phpApiStatus = true;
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
        slug: b.slug || known?.slug || slugify(b.name),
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
