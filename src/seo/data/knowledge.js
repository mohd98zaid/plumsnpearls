export const KNOWLEDGE_ARTICLES = [
  {
    slug: "what-is-knx",
    title: "What Is KNX Building Automation? Architecture, Topology & Core Devices",
    arTitle: "ما هو نظام أتمتة المباني KNX؟ البنية والأجهزة الأساسية",
    description:
      "Technical overview of the open KNX ISO/IEC 14543-3 standard: twisted-pair bus topology, areas and lines, choked power supplies, actuators, sensors, and ETS commissioning.",
    arDescription:
      "شرح تقني لمعيار KNX المفتوح لأتمتة المباني: الطوبولوجيا، مزودات الطاقة، المشغلات، والمفاتيح الذكية.",
    categorySlug: "knx-automation",
    publishedAt: "2026-12-11",
    updatedAt: "2026-12-11",
    readMinutes: 5,
    directAnswer:
      "KNX is an international open building-automation standard (ISO/IEC 14543-3) that interconnects lighting, dimming, shading, HVAC fan-coils, metering, and security over a decentralized two-wire bus, IP network, or RF without vendor lock-in.",
    arDirectAnswer:
      "KNX هو معيار عالمي مفتوح لأتمتة المباني (ISO/IEC 14543-3) يربط الإضاءة والتكييف والستائر والعدادات عبر ناقل ثنائي الأسلاك أو IP دون احتكار من شركة مصنعة واحدة.",
    sections: [
      {
        heading: "How the KNX Topology Scales from Villas to Towers",
        body: "Every KNX twisted-pair segment (Line) supports up to 64 standard bus devices powered by a choked 30V DC supply and joined via green J-Y(St)Y 2x2x0.8mm cable. Line couplers connect up to 15 lines per Area, and Area couplers allow 15 areas plus backbone IP routers using KNXnet/IP Secure.",
      },
      {
        heading: "Essential Hardware Layers in Every KNX Bill of Materials",
        body: "A clean KNX panel consists of a choked bus PSU, IP interface/router for ETS commissioning, DIN-rail switching/dimming/blind actuators in the SMDB, wall keypads or touch screens in living zones, and deep flush wall boxes such as KAISER ECON cavities.",
      },
    ],
    comparisonTable: {
      headers: ["KNX Component Layer", "Purpose", "Representative OEM Lines"],
      rows: [
        ["Bus Power & Backbone", "Choked 30V DC supply + IP line coupling", "Weinzierl, Mean Well, Siemens, ABB"],
        ["Wall Keypads & HMIs", "Tactile scene control, GRMS & HVAC UI", "JUNG, Gira, Zennio, MDT, Busch-Jaeger"],
        ["DIN Output Actuators", "16A/20A switching, dimming & curtain outputs", "MDT, ABB, Theben, Hager, Schneider Electric"],
        ["Sensors & Weather", "Presence detection, CO2, lux, storm safety", "STEINEL, ESYLUX, B.E.G., Elsner"],
      ],
    },
    faqs: [
      {
        q: "Is a central server required for basic KNX operation?",
        a: "No. KNX intelligence is decentralized in actuators and wall keypads. If an optional visualization server restarts, physical wall switches still operate lights and shutters.",
      },
      {
        q: "How far can a single KNX twisted-pair cable run?",
        a: "A single KNX line allows up to 1,000 meters total cable length, up to 700 meters between two devices, and up to 350 meters from the power supply to the farthest device.",
      },
    ],
  },
  {
    slug: "knx-vs-bacnet-vs-modbus",
    title: "KNX vs BACnet vs Modbus: Protocol Comparison for UAE Projects",
    arTitle: "مقارنة بين KNX وBACnet وModbus في مشاريع المباني",
    description:
      "Practical engineering comparison of KNX, BACnet/IP, and Modbus RTU/TCP across room automation, HVAC chillers, metering, and supervisory BMS.",
    arDescription: "مقارنة هندسية بين بروتوكولات التحكم في الغرف والمباني والمصانع.",
    categorySlug: "building-automation",
    publishedAt: "2026-12-11",
    updatedAt: "2026-12-11",
    readMinutes: 5,
    directAnswer:
      "KNX excels at in-room lighting, keypads, shading, and FCU control; BACnet/IP serves supervisory BMS and chiller/AHU plant integration; Modbus RTU/TCP provides simple register polling for energy meters, VFDs, and VRF gateways.",
    arDirectAnswer:
      "يُستخدم KNX للغرف والإضاءة والستائر، بينما يتولى BACnet ربط محطات التبريد وأنظمة المباني المركزية، ويُستعمل Modbus لقراءة العدادات وأجهزة التحكم الميدانية.",
    sections: [
      {
        heading: "Where Each Protocol Fits on the Same Building Site",
        body: "Commercial towers in Dubai rarely pick only one protocol. Architectural lighting and room switches run on KNX and DALI-2, energy sub-meters report over Modbus RTU or M-Bus, and a KNX/BACnet IP gateway brings statuses cleanly into the head-end BMS.",
      },
    ],
    comparisonTable: {
      headers: ["Dimension", "KNX / KNX IP", "BACnet/IP & MS/TP", "Modbus RTU / TCP"],
      rows: [
        ["Primary Domain", "Room automation, lighting, GRMS, shading", "AHUs, chillers, plantroom BMS", "Energy meters, VFDs, VRF HVAC gateways"],
        ["Commissioning Tool", "Unified ETS software across OEMs", "Vendor BMS tools + object discovery", "Register maps / Coil addresses"],
        ["Bridge Hardware", "Native bus; IP Secure routers", "BACnet/KNX gateways (e.g. Weinzierl)", "Modbus/KNX bridges & PLC couplers"],
      ],
    },
    faqs: [],
  },
  {
    slug: "how-to-choose-knx-power-supply",
    title: "How to Choose a KNX Bus Power Supply (320mA vs 640mA vs 1280mA)",
    arTitle: "كيف تختار مزود الطاقة المناسب لنظام KNX",
    description:
      "Sizing KNX bus current, choke requirements, unchoked 30V auxiliary outputs, and PSU spacing rules for residential and commercial panels.",
    arDescription: "حساب التيار المطلوب واختيار مزود طاقة KNX المناسب للوحة التوزيع.",
    categorySlug: "din-rail-power-supplies",
    publishedAt: "2026-12-11",
    updatedAt: "2026-12-11",
    readMinutes: 4,
    directAnswer:
      "Multiply connected bus devices by their datasheet mA draw (typically 10mA–15mA average, higher for touch screens with backlit displays), apply a 25%–30% headroom margin, and ensure an integrated KNX choke separates DC power from data telegrams.",
    arDirectAnswer:
      "اجمع استهلاك الأجهزة على الخط بالميلي أمبير وأضف هامش أمان 30% مع التأكد من وجود خانق (Choke) مدمج لمنع ضياع الإشارات.",
    sections: [
      {
        heading: "Why Standard 24V Industrial PSUs Cannot Directly Power KNX Bus",
        body: "Standard 24V DC DIN power supplies lack the KNX 30V DC level and integrated inductive choke. Without the choke, the power supply capacitors short-circuit high-frequency KNX telegrams across the twisted pair.",
      },
    ],
    comparisonTable: {
      headers: ["Capacity", "Typical Application", "Notes"],
      rows: [
        ["320 mA", "Small apartment or isolated zone line (<= ~20 devices)", "Compact 3TE DIN width"],
        ["640 mA", "Standard villa floor or commercial distribution sub-line", "Industry default for up to ~50 devices"],
        ["1280 mA", "Dense hotel floors, multiple touch screens, or high load lines", "Verify line max current split / diagnostics"],
      ],
    },
    faqs: [],
  },
  {
    slug: "what-is-knx-switching-actuator",
    title: "What Is a KNX Switching Actuator? C-Load Relays, Manual Override & Channels",
    arTitle: "ما هو مشغل التبديل KNX وكيف تختار السعة المناسبة",
    description:
      "Understanding 16A/20A C-load inrush current ratings, magnetic latching relays, per-channel energy measurement, and manual switches on DIN-rail actuators.",
    arDescription: "فهم تيارات البدء في مصابيح LED واختيار مشغلات التبديل ذات التصنيف C-Load.",
    categorySlug: "knx-actuators",
    publishedAt: "2026-12-11",
    updatedAt: "2026-12-11",
    readMinutes: 4,
    directAnswer:
      "A KNX switching actuator is a DIN-rail bank of latching relays (commonly 4 to 24 outputs) that closes or opens 230V AC lighting, socket, or fan loads upon receiving KNX bus telegrams.",
    arDirectAnswer:
      "مشغل التبديل KNX هو وحدة تركيب DIN تضم مجموعة مرحلات (من 4 إلى 24 قناة) لتشغيل وفصل أحمال الإنارة والمآخذ بأوامر الشبكة.",
    sections: [
      {
        heading: "Avoiding Relay Welding on Commercial LED Drivers",
        body: "Modern LED electronic drivers draw brief capacitive inrush spikes far above steady-state amperage. Always verify C-load capacitive inrush specs (for example 140uF or 200uF) rather than sizing by steady watts alone.",
      },
    ],
    comparisonTable: null,
    faqs: [],
  },
  {
    slug: "industrial-plc-selection-guide",
    title: "How to Select an Industrial PLC & Remote I/O System",
    arTitle: "دليل اختيار وحدة التحكم المنطقي الصناعية PLC",
    description:
      "Checklist for industrial engineers specifying Siemens S7/LOGO!, WAGO PFC, Beckhoff EtherCAT, Phoenix Contact PLCnext, ABB AC500, and Omron CP2E controllers.",
    arDescription: "معايير اختيار وحدات PLC الصناعية ومحطات الإدخال والإخراج للمشاريع.",
    categorySlug: "industrial-plc",
    publishedAt: "2026-12-11",
    updatedAt: "2026-12-11",
    readMinutes: 5,
    directAnswer:
      "Select an industrial PLC by totaling required DI/DO/AI/AO channels plus 20% spares, verifying industrial protocol support (PROFINET, Modbus TCP, EtherCAT), ambient cabinet rating, and cycle-time determinism.",
    arDirectAnswer:
      "اختر وحدة PLC بناءً على عدد نقاط الإدخال والإخراج المطلوبة، البروتوكول الصناعي المدعوم، وجهد التغذية.",
    sections: [
      {
        heading: "Matching Controller Tier to Machine vs Utility Complexity",
        body: "Compact logic relays such as LOGO! serve small booster pump panels or lighting sequences; modular controllers such as SIMATIC S7-1200, WAGO PFC200, or Beckhoff CX9020 handle PID loops, HMI visualization, and multi-rack remote I/O.",
      },
    ],
    comparisonTable: null,
    faqs: [],
  },
  {
    slug: "knx-ip-router-vs-ip-interface",
    title: "KNX IP Router vs KNX IP Interface: Key Differences",
    arTitle: "الفرق بين موجه KNX IP Router وواجهة KNX IP Interface",
    description:
      "When an ETS commissioning tunnel suffices vs when multicast KNX IP routing must couple commercial building floors over Ethernet.",
    arDescription: "متى تحتاج إلى واجهة برمجة فقط ومتى يلزم استخدام موجه KNX IP.",
    categorySlug: "building-automation",
    publishedAt: "2026-12-11",
    updatedAt: "2026-12-11",
    readMinutes: 4,
    directAnswer:
      "A KNX IP Interface connects ETS PCs or visualization apps to one local KNX line using unicast tunneling. A KNX IP Router performs everything an interface does AND acts as a line/area coupler forwarding group telegrams across IP backbones via multicast.",
    arDirectAnswer:
      "واجهة IP Interface للبرمجة والربط على خط واحد، أما IP Router فيعمل كموجّه يربط خطوطاً وطوابق متعددة عبر شبكة Ethernet.",
    sections: [
      {
        heading: "IGMP Snooping & KNX IP Secure Considerations",
        body: "Multi-floor routing relies on UDP multicast (224.0.23.12) across managed building switches or encrypted KNX IP Secure tunnels/routing frames to prevent unauthorized bus access.",
      },
    ],
    comparisonTable: {
      headers: ["Feature", "KNX IP Interface", "KNX IP Router"],
      rows: [
        ["Couples Multiple KNX Lines over LAN", "No", "Yes (acts as Line / Area Coupler)"],
        ["ETS Tunneling Connections", "Yes (typically 4–8 tunnels)", "Yes (typically 4–8 tunnels)"],
        ["Multicast Line Backbone", "No", "Yes (KNXnet/IP Routing)"],
      ],
    },
    faqs: [],
  },
  {
    slug: "what-is-dali-2-lighting-control",
    title: "What Is DALI-2 Lighting Control & Why Specify DT8 Tunable White?",
    arTitle: "ما هو نظام الإضاءة DALI-2 ومزايا التحكم اللوني DT8",
    description:
      "Understanding DALI-2 digital lighting buses, 64 addresses per line, emergency lighting self-testing, and circadian DT8 color temperature control.",
    arDescription: "تعرف على معيار الإضاءة الرقمي DALI-2 وإدارة التعتيم وطوارئ المباني.",
    categorySlug: "lighting-control",
    publishedAt: "2026-12-11",
    updatedAt: "2026-12-11",
    readMinutes: 4,
    directAnswer:
      "DALI-2 (IEC 62386) is a bi-directional digital lighting control protocol allowing up to 64 addressable LED drivers and 64 input devices per bus with strict cross-brand certification.",
    arDirectAnswer:
      "DALI-2 هو معيار إضاءة رقمي ثنائي الاتجاه يدعم حتى 64 وحدة إضاءة لكل خط مع مراقبة الأعطال والتعتيم الدقيق.",
    sections: [
      {
        heading: "Bi-Directional Fault Reporting & Tunable White (DT8)",
        body: "Unlike 0-10V analog dimming, DALI-2 reports failed lamps/drivers and automates emergency battery testing while DT8 commands shift color temperature (e.g. 2700K to 6500K) from a single DALI address.",
      },
    ],
    comparisonTable: null,
    faqs: [],
  },
  {
    slug: "what-is-grms-hotel-room-automation",
    title: "What Is GRMS in Hotels? Hardware Architecture & Guestroom Experience",
    arTitle: "ما هو نظام إدارة غرف الفنادق GRMS؟",
    description:
      "Core hardware inside hotel Guest Room Management Systems: bedside glass switches, RFID keycard readers, corridor DND/MUR signs, and multi-function actuators.",
    arDescription: "المكونات الأساسية لأنظمة الغرف الفندقية الذكية لرفع الكفاءة والرفاهية.",
    categorySlug: "grms",
    publishedAt: "2026-12-11",
    updatedAt: "2026-12-11",
    readMinutes: 4,
    directAnswer:
      "A Guest Room Management System (GRMS) integrates bedside lighting/curtain keypads, room FCU thermostats, RFID card holders, and corridor Do Not Disturb / Make Up Room displays into one coordinated room controller.",
    arDirectAnswer:
      "نظام GRMS يدير الإضاءة والتكييف والستائر وحالة الإشغال في الغرفة الفندقية وتنبيهات الخدمة على الممر.",
    sections: [
      {
        heading: "Energy Savings & Architectural Clarity",
        body: "Combining occupancy sensors with door contacts reduces HVAC cooling wasted on empty rooms in GCC summer climates while giving guests intuitive scene labels.",
      },
    ],
    comparisonTable: null,
    faqs: [],
  },
  {
    slug: "how-to-choose-presence-detector",
    title: "How to Choose Between PIR, Ultrasonic & High-Frequency True-Presence Sensors",
    arTitle: "كيف تختار مستشعر الحركة والحضور المناسب للمبنى",
    description:
      "Comparing passive infrared (PIR), ultrasonic, and high-frequency micro-motion sensors across offices, hotel corridors, restrooms, and high-bay warehouses.",
    arDescription: "مقارنة تقنيات استشعار الحركة للمكاتب والممرات والمستودعات.",
    categorySlug: "presence-sensors",
    publishedAt: "2026-12-11",
    updatedAt: "2026-12-11",
    readMinutes: 4,
    directAnswer:
      "Use multi-zone PIR for standard open offices and high-bay aisles, ultrasonic for partitioned washrooms around stalls, and high-frequency (HF) micro-motion sensors where seated staff stay nearly stationary.",
    arDirectAnswer:
      "تُناسب حساسات PIR المكاتب والمستودعات، بينما تكشف الحساسات عالية التردد أدق حركات الجلوس الثابت دون إطفاء خاطئ.",
    sections: [
      {
        heading: "Understanding Radial vs Tangential Detection Zones",
        body: "PIR sensors detect walking across beams (tangential) at longer range than walking directly toward the lens (radial). Check mounting height (e.g. 2.8m vs 12m) on manufacturer polar diagrams before finalizing counts.",
      },
    ],
    comparisonTable: null,
    faqs: [],
  },
  {
    slug: "din-rail-power-supply-selection-guide",
    title: "DIN-Rail 24V DC Power Supply Selection Guide for UAE Control Panels",
    arTitle: "دليل اختيار مزودات الطاقة 24V للوحات التحكم في الإمارات",
    description:
      "Evaluating temperature derating in Gulf ambient conditions, SFB breaker-tripping reserve, active PFC, and redundant diode modules for 24V DC panels.",
    arDescription: "مراعاة درجات الحرارة العالية وتيار البدء عند اختيار مزودات الطاقة الصناعية.",
    categorySlug: "din-rail-power-supplies",
    publishedAt: "2026-12-11",
    updatedAt: "2026-12-11",
    readMinutes: 4,
    directAnswer:
      "In GCC plant rooms and outdoor feeder pillars, size DIN-rail 24V DC supplies after applying high-temperature derating curves above 50C and allow magnetic circuit breaker tripping reserve when feeding multiple PLC branch circuits.",
    arDirectAnswer:
      "في أجواء الخليج الحارة يجب تطبيق معامل خفض القدرة الحراري فوق 50 درجة مئوية لضمان استقرار لوحة التحكم.",
    sections: [
      {
        heading: "Clearance & Convective Cooling in Enclosures",
        body: "Mount vertical DIN PSUs with required top/bottom airflow clearance and avoid stacking heat-dissipating dimmers directly below PSU vents.",
      },
    ],
    comparisonTable: null,
    faqs: [],
  },
  {
    slug: "industrial-switchgear-procurement-guide",
    title: "Industrial Switchgear & Surge Protection BOQ Procurement Checklist",
    arTitle: "دليل تجهيز طلبات القواطع الكهربائية والحماية من الصواعق",
    description:
      "Details MEP and panel builders should include in switchgear RFQs: breaking capacity (kA), tripping curves B/C/D, Type-A vs Type-B RCBOs, and SPD classes.",
    arDescription: "البيانات الهندسية الواجب إرفاقها عند طلب تسعير القواطع وموانع الصواعق.",
    categorySlug: "switchgear",
    publishedAt: "2026-12-11",
    updatedAt: "2026-12-11",
    readMinutes: 4,
    directAnswer:
      "To receive rapid, error-free switchgear quotes, specify pole count, rated current (In), tripping curve (B/C/D), short-circuit kA rating (6kA/10kA/15kA), RCD sensitivity (30mA/100mA Type-A/B), and coil voltages on contactors.",
    arDirectAnswer:
      "حدد عدد الأقطاب، التيار المقنن، منحنى الفصل، سعة القطع (kA)، وحساسية التسريب الأرضي لتسريع تسعير القواطع.",
    sections: [
      {
        heading: "Coordinating Lightning & Data-Line Surge Arresters",
        body: "Pair AC incoming Type 1+2 SPDs with dedicated KNX/Ethernet data surge arresters whenever exterior cables feed gate controls, facade luminaires, or rooftop weather stations.",
      },
    ],
    comparisonTable: null,
    faqs: [],
  },
  {
    slug: "boq-procurement-guide",
    title: "How to Prepare a Clean Automation & IT BOQ for Fast Dubai Quotations",
    arTitle: "كيف تعد جدول الكميات BOQ للحصول على تسعير سريع من دبي",
    description:
      "Formatting part numbers, OEM equivalents, delivery emirate/country, and auxiliary IT hardware lines to shorten RFQ turnaround.",
    arDescription: "تنظيم أرقام القطع والبدائل وموقع التسليم لتقليل زمن التسعير التجاري.",
    categorySlug: "knx-automation",
    publishedAt: "2026-12-11",
    updatedAt: "2026-12-11",
    readMinutes: 3,
    directAnswer:
      "A clear BOQ listing OEM name, exact order code (if known) or functional spec, unit quantity, required voltage/finish, and destination city lets the Plums and Pearls Dubai desk confirm pricing and lead time immediately.",
    arDirectAnswer:
      "تضمين اسم الشركة المصنعة ورقم الموديل والكمية ومدينة التسليم في جدول BOQ يختصر وقت إعداد العرض التجاري.",
    sections: [
      {
        heading: "Allowing Verified OEM Equivalents When Schedules Are Tight",
        body: "Flagging whether specific lines are fixed-brand consultant submittals or open to functional OEM equivalents helps avoid single-factory lead-time bottlenecks.",
      },
    ],
    comparisonTable: null,
    faqs: [],
  },
  {
    slug: "legacy-automation-sourcing-guide",
    title: "How to Source Legacy & Unlisted Industrial Automation Components",
    arTitle: "كيفية طلب القطع الصناعية القديمة أو غير المدرجة",
    description:
      "Providing nameplate codes, firmware revisions, and terminal compatibility details when replacing discontinued PLC or BMS modules.",
    arDescription: "البيانات المطلوبة من لوحة الجهاز لتأمين القطع المتوقفة أو بدائلها المعتمدة.",
    categorySlug: "industrial-plc",
    publishedAt: "2026-12-11",
    updatedAt: "2026-12-11",
    readMinutes: 3,
    directAnswer:
      "Photograph the side/front OEM label showing full order number, hardware revision, supply voltage, and I/O rating, then submit via the Products on Request form or WhatsApp desk for sourcing checks.",
    arDirectAnswer:
      "تصوير ملصق البيانات الكامل للجهاز مع الجهد ورقم القطعة يتيح لفريق التوريد التحقق من التوافر أو المرجع البديل.",
    sections: [
      {
        heading: "Checking OEM Successor Series Safely",
        body: "Where factories discontinue older PLC or actuator generations, confirm with your automation engineer whether ETS database files or TIA Portal projects require minor hardware-catalog migration.",
      },
    ],
    comparisonTable: null,
    faqs: [],
  },
  {
    slug: "how-to-identify-manufacturer-part-numbers",
    title: "How to Read OEM Part Numbers & Catalog Codes Correctly",
    arTitle: "كيف تميز بين أرقام القطع الأصلية للمصنع والأكواد الداخلية",
    description:
      "Understanding why OEM order codes differ across Siemens MLFB, ABB order codes, WAGO 750/221 codes, and distributor internal SKU references.",
    arDescription: "الفرق بين الرقم المرجعي الأصلي من المصنع ورمز الكتالوج الداخلي للمورد.",
    categorySlug: "cables-connectors",
    publishedAt: "2026-12-11",
    updatedAt: "2026-12-11",
    readMinutes: 3,
    directAnswer:
      "Always quote the OEM order code printed on the manufacturer datasheet or housing (such as `6ES7214-1AG40-0XB0` or `221-413`) when ordering exact replacements, whereas catalog line references (such as `PNP-...`) identify product families on our portal.",
    arDirectAnswer:
      "اعتمد دائماً رقم الطلب المطبوع على جسم القطعة أو ورقة المواصفات من المصنع لضمان المطابقة التامة عند التسعير.",
    sections: [
      {
        heading: "Avoiding Suffix Errors (Coil Voltage & Finish Codes)",
        body: "Many electrical components share one base model name but vary by coil voltage (`24DC` vs `230AC`), pole rating, or keypad glass frame color suffix.",
      },
    ],
    comparisonTable: null,
    faqs: [],
  },
];

export function getArticleBySlug(slug) {
  return KNOWLEDGE_ARTICLES.find((a) => a.slug === slug) || null;
}
