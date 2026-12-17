export const CATEGORY_TAXONOMY = [
  {
    slug: "knx-automation",
    strictKeywordMatch: true,
    name: "KNX Building Automation",
    arName: "أنظمة أتمتة المباني KNX",
    dbCategories: ["Automation", "Control", "Motion", "Lighting"],
    matchKeywords: ["knx", "i-bus", "instabus", "baos", "spacelogic", "ets"],
    protocols: ["KNX", "KNX Secure", "KNX IP", "ETS"],
    image: "/prd/knx_din_modules.jpg",
    title: "KNX Building Automation Supplier in Dubai & UAE | Plums & Pearls",
    arTitle: "مورد أنظمة أتمتة المباني KNX في دبي والإمارات | Plums & Pearls",
    description:
      "Source genuine KNX actuators, IP routers, glass keypads, sensors, and bus power supplies from Dubai for UAE and GCC smart villas, towers, and hospitality projects.",
    arDescription:
      "توريد أجهزة KNX الأصلية من دبي للفلل والأبراج والفنادق في الإمارات والخليج: مشغلات، واجهات، مستشعرات، ومزودات طاقة.",
    overview:
      "KNX (ISO/IEC 14543-3) is the open global standard for interoperable smart home and commercial building control. Plums and Pearls FZE LLC supplies component-level KNX hardware across keypads, touch panels, actuators, sensors, interfaces, and choked bus power supplies from Dubai.",
    arOverview:
      "تُعد تقنية KNX المعيار العالمي المفتوح لأتمتة المباني والمنازل الذكية. توفر شركة Plums and Pearls من دبي مكونات KNX الأصلية للمقاولين ومكاملِي الأنظمة.",
    guidance: [
      "Verify bus current draw (typically 10mA–12mA per standard device) when sizing 320mA, 640mA, or 1280mA KNX choked power supplies.",
      "Choose KNX IP Secure routers or interfaces when backbone traffic bridges commercial floors over building LAN VLANs.",
      "Confirm UK BS, Euro 60mm, or deep flush cavity boxes (such as KAISER deep boxes) before finalizing wall keypad orders.",
    ],
    faqs: [
      {
        q: "Does Plums and Pearls configure or install KNX hardware?",
        a: "No. Plums and Pearls operates as an engineering hardware supplier and sourcing desk in Dubai, supplying genuine OEM components to qualified MEP contractors and system integrators.",
      },
      {
        q: "Are products from multiple KNX brands compatible on one bus?",
        a: "Yes. KNX-certified hardware programmed via ETS shares common group addressing across brands like ABB, JUNG, Zennio, Gira, MDT, Weinzierl, Theben, and Siemens.",
      },
    ],
  },
  {
    slug: "industrial-plc",
    strictKeywordMatch: true,
    name: "Industrial PLCs & Remote I/O",
    arName: "وحدات التحكم المنطقي PLC الصناعية",
    dbCategories: ["Control"],
    matchKeywords: ["plc", "s7-", "pfc", "twincat", "ethercat", "profinet", "plcnext", "cp2e", "logo!", "ac500"],
    protocols: ["PROFINET", "EtherCAT", "Modbus TCP", "CODESYS", "IEC 61131-3"],
    image: "/prd/plc_knx_bus.jpg",
    title: "Industrial PLC & Remote I/O Supplier UAE | Plums & Pearls Dubai",
    arTitle: "مورد وحدات التحكم الصناعية PLC في الإمارات | Plums & Pearls",
    description:
      "Industrial programmable logic controllers, EtherCAT bus couplers, and remote I/O modules from Siemens, WAGO, Beckhoff, Phoenix Contact, ABB, and Omron supplied in UAE.",
    arDescription:
      "توريد وحدات PLC الصناعية ومحطات الإدخال والإخراج من سيمنز وواغو وبيكهوف وفينيكس وأومرون من دبي.",
    overview:
      "Industrial PLCs and distributed I/O systems control pump skids, chillers, wastewater plants, HVAC plant rooms, and manufacturing lines. Our Dubai desk quotes standard CPUs, I/O slices, communication cards, and replacement automation modules.",
    arOverview:
      "تُستخدم وحدات PLC الصناعية في التحكم بمحطات المضخات والتبريد وخطوط الإنتاج والمصانع مع توفر طلبات عروض الأسعار السريعة.",
    guidance: [
      "Confirm exact manufacturer part numbers, supply voltage (24V DC vs 230V AC), and digital/analog I/O counts.",
      "Check fieldbus protocol compatibility (PROFINET, Modbus TCP/RTU, EtherCAT, or BACnet/IP) against existing SCADA systems.",
    ],
    faqs: [
      {
        q: "Can unlisted Siemens, Beckhoff, or Omron PLC part numbers be quoted?",
        a: "Yes. Submit any OEM order code through our Products on Request or BOQ form for sourcing availability and lead time.",
      },
    ],
  },
  {
    slug: "building-automation",
    strictKeywordMatch: true,
    name: "Building Automation & BMS Gateways",
    arName: "أتمتة المباني وبوابات BMS",
    dbCategories: ["Control", "Automation"],
    matchKeywords: ["gateway", "router", "bacnet", "modbus", "m-bus", "thermostat", "weather", "loxone"],
    protocols: ["BACnet/IP", "KNX IP", "Modbus RTU", "M-Bus", "MQTT"],
    image: "/prd/controllers.jpg",
    title: "Building Automation & BMS Components Dubai | Plums & Pearls",
    arTitle: "مكونات أتمتة المباني وبوابات BMS في دبي | Plums & Pearls",
    description:
      "Protocol gateways, KNX IP interfaces, M-Bus metering bridges, room thermostats, and weather stations supplied in Dubai and GCC for commercial BMS integration.",
    arDescription:
      "بوابات الربط الصناعية وأجهزة استشعار المناخ ومحطات الطقس لأتمتة المباني التجارية في دبي والخليج.",
    overview:
      "Modern commercial developments link HVAC plant controllers, sub-metering, lighting panels, and shading subsystems into supervisory BMS platforms via BACnet, KNX, Modbus, and M-Bus.",
    arOverview:
      "ربط أنظمة التكييف والإنارة والعدادات عبر بوابات BACnet وKNX وModbus لمشاريع المباني التجارية.",
    guidance: [
      "Size datapoint licenses accurately (e.g., 250 to 2,000 objects) before ordering KNX-to-BACnet or M-Bus gateways.",
      "Include surge arresters on rooftop weather stations or external RS485 bus runs.",
    ],
    faqs: [
      {
        q: "Do BMS gateways work with district cooling and VRF fan-coil units?",
        a: "Yes, protocol bridges supporting Modbus RTU/TCP, BACnet, and 0-10V outputs enable integration with common HVAC and FCU controllers.",
      },
    ],
  },
  {
    slug: "switchgear",
    name: "Modular Switchgear & Circuit Protection",
    arName: "القواطع الكهربائية ولوحات الحماية",
    dbCategories: ["Switchgear"],
    matchKeywords: ["mcb", "rcbo", "rccb", "contactor", "surge", "spd", "relay", "timer", "breaker"],
    protocols: ["IEC 60898", "IEC 60947", "Type 1+2 SPD", "6kA-15kA"],
    image: "/prd/industrial_switchgear.jpg",
    title: "Modular Switchgear & Protection Supplier Dubai, UAE | Plums & Pearls",
    arTitle: "مورد القواطع الكهربائية وأجهزة الحماية من الصواعق في دبي",
    description:
      "MCBs, RCBOs, RCCBs, contactors, DIN-rail surge protection devices, interface relays, and astronomical time switches supplied from Dubai for UAE panel builders.",
    arDescription:
      "قواطع MCB وRCBO وSPD والكونتاكتورات والمرحلات الصناعية لمصنعي اللوحات والمشاريع في الإمارات.",
    overview:
      "Reliable LV circuit protection safeguards commercial SMDBs, villa distribution boards, and PLC control cabinets. We supply modular DIN-rail protection, contactors, and surge suppression lines from European industrial OEMs.",
    arOverview:
      "حماية الدوائر الكهربائية ولوحات التوزيع باستخدام قواطع وحماية من الارتفاع المفاجئ في الجهد وفق المعايير الدولية.",
    guidance: [
      "Specify tripping curve (B, C, or D), breaking capacity (6kA, 10kA, 15kA), pole configuration, and residual sensitivity (30mA/100mA Type-A/B).",
      "Deploy Type 1+2 SPD at main incoming distribution boards and dedicated Type 2 / data-line SPDs near sensitive KNX/IT loads.",
    ],
    faqs: [
      {
        q: "Do you handle project tender BOQs for panel builders?",
        a: "Yes. Share your schedule or Excel/PDF summary through our Contact & RFQ desk for consolidated UAE trade pricing.",
      },
    ],
  },
  {
    slug: "presence-sensors",
    name: "Presence, Occupancy & Environmental Sensors",
    arName: "مستشعرات الحركة والحضور والمناخ",
    dbCategories: ["Security"],
    matchKeywords: ["presence", "sensor", "occupancy", "detector", "proximity", "photoelectric", "weather", "co2"],
    protocols: ["KNX", "DALI-2", "230V PIR/HF", "IO-Link", "24V DC"],
    image: "/prd/presence_thermostat.jpg",
    title: "KNX & DALI-2 Presence & Occupancy Sensors UAE | Plums & Pearls",
    arTitle: "مستشعرات الحركة والحضور لأنظمة KNX وDALI-2 في الإمارات",
    description:
      "True-Presence ceiling sensors, high-bay PIR detectors, dual-zone DALI-2 daylight controllers, CO2 indoor climate probes, and industrial proximity sensors in Dubai.",
    arDescription:
      "مستشعرات الحضور الدقيقة والسقفية ومجسات جودة الهواء والمجسات الصناعية المتوفرة عبر الطلب من دبي.",
    overview:
      "Precision occupancy and environmental sensing reduces energy waste in offices, corridors, car parks, hotels, and automated production environments.",
    arOverview:
      "تقليل استهلاك الطاقة عبر مستشعرات الحضور والإضاءة الثابتة ومجسات جودة الهواء والطقس.",
    guidance: [
      "Check mounting height limits (2.8m office ceilings vs 14m warehouse high-bay coverage) and tangential vs radial detection zones.",
      "Use IP54/IP65 enclosures for parking decks, humid plant areas, and outdoor facades.",
    ],
    faqs: [
      {
        q: "What is the benefit of high-frequency True Presence vs standard PIR?",
        a: "High-frequency sensors detect micro-movements such as seated office breathing without false switch-offs while stationary.",
      },
    ],
  },
  {
    slug: "din-rail-power-supplies",
    name: "DIN-Rail Power Supplies & Energy Meters",
    arName: "مزودات الطاقة DIN وعدادات الطاقة",
    dbCategories: ["Power"],
    matchKeywords: ["power supply", "psu", "640ma", "1280ma", "24v", "meter", "kwh", "mid"],
    protocols: ["KNX 30V DC Choked", "24V/48V DC", "MID Billing", "Modbus RTU"],
    image: "/prd/power_supplies.jpg",
    title: "DIN-Rail 24V DC & KNX Power Supplies Dubai | Plums & Pearls",
    arTitle: "مزودات طاقة DIN وعدادات الطاقة الذكية في دبي",
    description:
      "Choked KNX bus power supplies (320mA to 1280mA), industrial 24V/48V DIN-rail PSUs, and MID-certified smart energy meters supplied in Dubai and GCC.",
    arDescription:
      "مزودات الطاقة الصناعية 24V ومزودات KNX مع عدادات الطاقة المعتمدة من دبي.",
    overview:
      "Clean, redundant DC power is critical for PLC reliability, KNX telegram integrity, and energy sub-metering in LEED/green commercial buildings.",
    arOverview:
      "تغذية كهربائية مستقرة لأنظمة الأتمتة ولوحات التحكم مع حلول قياس الطاقة المعتمدة.",
    guidance: [
      "Remember KNX power supplies require an integrated choke between the supply and the KNX twisted-pair line.",
      "Account for ambient panel temperatures in UAE plant rooms when derating industrial 24V DC power supplies.",
    ],
    faqs: [
      {
        q: "Do you supply both Mean Well industrial PSUs and European OEM KNX PSUs?",
        a: "Yes, we quote Mean Well, Phoenix Contact, WAGO, Siemens, and ABB DIN-rail power lines.",
      },
    ],
  },
  {
    slug: "knx-actuators",
    name: "KNX Switching, Dimming & Blind Actuators",
    arName: "مشغلات الإضاءة والتعتيم والستائر KNX",
    dbCategories: ["Motion"],
    matchKeywords: ["actuator", "dimmer", "blind", "shutter", "switching actuator", "heating actuator"],
    protocols: ["KNX", "16A/20A C-Load", "DALI-2", "Phase-Cut"],
    image: "/prd/knx_din_modules.jpg",
    title: "KNX Switching, Dimming & Blind Actuators UAE | Plums & Pearls",
    arTitle: "مشغلات التبديل والتعتيم والستائر KNX في الإمارات",
    description:
      "High-inrush C-load switching actuators, trailing/leading-edge dimmers, thermal valve drives, and blind/shutter controllers supplied from Dubai.",
    arDescription:
      "مشغلات الإضاءة والمحركات الكهربائية للستائر والتكييف بنظام KNX للتوزيع التجاري والسكني.",
    overview:
      "DIN-rail output actuators execute switching, dimming, shading, and valve control commands across lighting and HVAC distribution boards.",
    arOverview:
      "وحدات DIN للتحكم الموثوق بالأحمال الكهربائية، التعتيم، والستائر ضمن لوحات التوزيع.",
    guidance: [
      "Verify high-inrush LED driver C-load ratings (such as 16A/200uF) to prevent welded relay contacts on commercial lighting circuits.",
      "Match dimmer output curve (leading/trailing edge, 0-10V, or DALI gateway) with luminaire driver datasheets.",
    ],
    faqs: [],
  },
  {
    slug: "lighting-control",
    name: "DALI-2 & Architectural Lighting Control",
    arName: "التحكم بالإضاءة DALI-2 والإنارة المعمارية",
    dbCategories: ["Lighting"],
    matchKeywords: ["dali", "lighting", "driver", "hcl", "tunable white", "led"],
    protocols: ["DALI-2", "DT8 Tunable White", "KNX-DALI", "0-10V"],
    image: "/prd/controllers.jpg",
    title: "DALI-2 Lighting Control Supplier Dubai & UAE | Plums & Pearls",
    arTitle: "مورد أنظمة التحكم بالإضاءة DALI-2 في دبي والإمارات",
    description:
      "DALI-2 gateways, human-centric tunable-white controllers, KNX/DALI drivers, and automated emergency lighting test interfaces supplied from Dubai.",
    arDescription:
      "بوابات DALI-2 ومحركات الإضاءة الذكية القابلة للتعتيم للمكاتب والفنادق والمستشفيات.",
    overview:
      "DALI-2 lighting hardware delivers addressable dimming, circadian color-temperature shifting (DT8), and automated emergency fixture monitoring in commercial buildings.",
    arOverview:
      "حلول إضاءة احترافية تدعم التعتيم الدقيق والاختبار التلقائي لإضاءة الطوارئ.",
    guidance: [
      "Track ECG count (max 64 per DALI line) and reserve spare addresses for tenant fit-out modifications.",
      "Separate DALI bus power supplies or use gateways with integrated bus power.",
    ],
    faqs: [],
  },
  {
    slug: "grms",
    strictKeywordMatch: true,
    name: "Hospitality GRMS Keypads & Card Holders",
    arName: "أنظمة إدارة الغرف الفندقية GRMS",
    dbCategories: ["Automation"],
    matchKeywords: ["grms", "hospitality", "card", "rfid", "hotel", "corridor", "bedside"],
    protocols: ["KNX", "RFID 13.56MHz", "Dry Contact"],
    image: "/prd/grms_keypad.jpg",
    title: "Hotel GRMS Keypads & RFID Room Hardware UAE | Plums & Pearls",
    arTitle: "لوحات غرف الفنادق وأنظمة GRMS في الإمارات",
    description:
      "Glass capacitive GRMS keypads, Do Not Disturb / Make Up Room corridor readers, and RFID keycard energy-saving switches supplied for UAE hotels & resorts.",
    arDescription:
      "مفاتيح زجاجية أنيقة وقارئات RFID ولوحات طلب الخدمة للغرف الفندقية في الخليج.",
    overview:
      "Guest Room Management System (GRMS) hardware unifies bedside scene switches, curtain controls, thermostat feedback, RFID keycard presence, and housekeeping status indicators.",
    arOverview:
      "تكامل الإضاءة والتكييف وحالة الغرفة الفندقية عبر لوحات لمسية مخصصة ومفاتيح ذكية.",
    guidance: [
      "Specify custom icon engraving lists, language scripts (English/Arabic), glass finish colors, and RFID frequency (Mifare 13.56MHz) early in submittals.",
    ],
    faqs: [],
  },
  {
    slug: "industrial-control",
    name: "Industrial Control & Operator Consoles",
    arName: "التحكم الصناعي ولوحات التشغيل",
    dbCategories: ["Control", "Automation", "Switchgear"],
    matchKeywords: ["push-button", "contactor", "relay", "console", "operator"],
    protocols: ["24V DC", "230V AC", "IP65", "IEC 60947"],
    image: "/prd/push_buttons.jpg",
    title: "Industrial Push Buttons, Relays & Control Hardware UAE | Plums & Pearls",
    arTitle: "مكونات التحكم الصناعي والأزرار والمرحلات في الإمارات",
    description:
      "22mm industrial operators, E-stop stations, slim interface relays, and cabinet control accessories supplied in Dubai for panel builders and OEM factories.",
    arDescription:
      "مفاتيح التشغيل الصناعية ومرحلات الواجهة وملحقات لوحات التحكم الصناعي.",
    overview:
      "Control cabinet operators, slim interface relays, and time switches ensure safe machine start/stop interlocking and galvanic signal isolation.",
    arOverview:
      "عناصر أمان وتشغيل قياسية للوحات التحكم الصناعي ومصانع التصنيع.",
    guidance: [],
    faqs: [],
  },
  {
    slug: "curtain-motors",
    strictKeywordMatch: true,
    name: "Motorized Curtain & Blind Drives",
    arName: "محركات الستائر والواجهات الكهربائية",
    dbCategories: ["Motion"],
    matchKeywords: ["curtain", "roller", "blind", "somfy", "glydea", "sonesse"],
    protocols: ["KNX", "RS485", "Dry Contact", "230V AC"],
    image: "/prd/curtain_motors.jpg",
    title: "Motorized Curtain & Roller Blind Motors Dubai | Plums & Pearls",
    arTitle: "محركات الستائر الكهربائية والأنظمة الصامتة في دبي",
    description:
      "Whisper-quiet drapery tracks, tubular roller blind motors, and KNX/RS485 shading actuators supplied from Dubai for residential villas and hospitality towers.",
    arDescription:
      "محركات ستائر أصلية متوافقة مع أنظمة المنازل الذكية والواجهات المعمارية.",
    overview:
      "Automated shading drives protect interiors from intense GCC solar heat gain while integrating into morning/evening scenes and wind/sun facade automation.",
    arOverview:
      "تقليل الحرارة الشمسية والتحكم الهادئ بالستائر عبر الأنظمة الذكية.",
    guidance: [],
    faqs: [],
  },
  {
    slug: "cables-connectors",
    name: "KNX Bus Cables & DIN Terminal Blocks",
    arName: "كابلات KNX وموصلات الربط الطرفية",
    dbCategories: ["Accessories"],
    matchKeywords: ["cable", "connector", "terminal", "wago", "lszh", "bus"],
    protocols: ["KNX J-Y(St)Y", "LSZH", "Push-In", "CAGE CLAMP"],
    image: "/prd/cables_connectors.jpg",
    title: "KNX Bus Cables & WAGO Terminal Connectors Dubai | Plums & Pearls",
    arTitle: "كابلات KNX وموصلات WAGO الطرفية في دبي",
    description:
      "LSZH green EIB/KNX bus cables, shielded instrumentation cables, WAGO 221 lever connectors, and TOPJOB S rail terminal blocks supplied in UAE.",
    arDescription:
      "كابلات التوصيل المعتمدة وموصلات الربط السريع والكتل الطرفية للوحات التوزيع.",
    overview:
      "Certified LSZH bus cabling and spring-clamp terminal hardware prevent communication faults and speed up high-density panel marshalling.",
    arOverview:
      "موصلات وكابلات عالية الاعتمادية لضمان سلامة الإشارة وسرعة التجميع.",
    guidance: [],
    faqs: [],
  },
  {
    slug: "electrical-enclosures",
    name: "Flush Back Boxes & IP65 Electrical Enclosures",
    arName: "علب التأسيس والحاويات الكهربائية المقاومة",
    dbCategories: ["Enclosures"],
    matchKeywords: ["enclosure", "box", "kaiser", "volta", "orion", "cabinet", "fire-rated"],
    protocols: ["IP30-IP66", "EI90 Fire-Rated", "IK10"],
    image: "/prd/enclosures.jpg",
    title: "Flush Wall Boxes & Industrial Enclosures UAE | Plums & Pearls",
    arTitle: "علب الجدران وحاويات اللوحات الكهربائية في الإمارات",
    description:
      "Airtight hollow-wall boxes, poured concrete housings, fire-rated cavity boxes, flush DIN consumer units, and IP65 steel cabinets supplied from Dubai.",
    arDescription:
      "علب تأسيس معزولة وحاويات معدنية وبلاستيكية مقاومة للغبار والرطوبة من علامات ألمانية وأوروبية.",
    overview:
      "Correct enclosure depth and thermal dissipation protect expensive DIN actuators and capacitive wall touch screens in drywall, blockwork, and industrial slabs.",
    arOverview:
      "حماية ميكانيكية وحرارية مثالية لمعدات الأتمتة ولوحات التحكم.",
    guidance: [],
    faqs: [],
  },
  {
    slug: "switches-sockets",
    strictKeywordMatch: true,
    name: "Architectural Switches, Dimmers & Sockets",
    arName: "المفاتيح والمآخذ الكهربائية المعمارية",
    dbCategories: ["Automation"],
    matchKeywords: ["switch", "socket", "rocker", "usb-c", "bs1363", "schuko", "ls 990"],
    protocols: ["BS1363", "Schuko", "USB-C PD", "KNX Modular"],
    image: "/prd/switches_sockets.jpg",
    title: "Architectural Switches & BS/Schuko Sockets Dubai | Plums & Pearls",
    arTitle: "المفاتيح والأفياش الكهربائية الفاخرة في دبي",
    description:
      "European architectural rocker switches, BS1363 13A sockets, USB-C PD outlets, and metallic/glass finish frames supplied in Dubai for villas & commercial towers.",
    arDescription:
      "مجموعة متنوعة من المفاتيح والأفياش الكهربائية المعمارية بتصاميم عصرية للفلل والفنادق.",
    overview:
      "Architectural wiring accessories combine UAE BS1363 / Schuko compliance with brushed brass, matte black, stone, and glass finishes.",
    arOverview:
      "أفياش ومفاتيح مطابقة للمواصفات المعتمدة بألوان وخامات راقية.",
    guidance: [],
    faqs: [],
  },
  {
    slug: "hmi-touch-panels",
    strictKeywordMatch: true,
    name: "KNX Touch Screens & Visualization Panels",
    arName: "شاشات اللمس ولوحات العرض الذكية",
    dbCategories: ["Control"],
    matchKeywords: ["touch screen", "touch", "panel", "visualization", "z41", "z70", "z100", "g1", "smarttouch"],
    protocols: ["KNX IP", "SIP Video Intercom", "PoE", "MQTT"],
    image: "/prd/touch_screen.jpg",
    title: "KNX Touch Screens & Room Visualization Panels Dubai | Plums & Pearls",
    arTitle: "شاشات التحكم الذكية ولوحات العرض الجدارية في دبي",
    description:
      "Wall-mounted capacitive touch panels (3.5-inch to 10-inch), room controllers with VOC/humidity sensors, and PoE intercom clients supplied in UAE.",
    arDescription:
      "شاشات تحكم جدارية تفاعلية للتحكم بالإضاءة والتكييف والستائر والإنتركوم.",
    overview:
      "Capacitive room visualization panels consolidate multi-zone HVAC, scene selection, shading, energy readouts, and SIP door communication cleanly on the wall.",
    arOverview:
      "واجهة مستخدم موحدة وأنيقة لإدارة الغرف والمباني الذكية.",
    guidance: [],
    faqs: [],
  },
  {
    slug: "ac-motors-and-bearings",
    strictKeywordMatch: true,
    name: "AC Induction Motors & Industrial Bearings",
    arName: "محركات الحث المتردد والمحامل الصناعية",
    dbCategories: ["Motion"],
    matchKeywords: ["induction motor", "tefc", "bearing", "pillow block", "squirrel-cage", "teco", "weg", "vemat"],
    protocols: ["IE2 / IE3 / IE4", "B3 / B5 / B14", "UCP / UCF Housings", "50/60 Hz"],
    image: "/prd/generic_ac_induction_motor.jpg",
    title: "AC Induction Motors & Bearings Sourcing UAE | Plums & Pearls",
    arTitle: "توريد محركات الحث المتردد والمحامل في دبي | Plums & Pearls",
    description:
      "Source three-phase AC induction motors (TECO, WEG, VEMAT specs on RFQ) and industrial ball, roller, and pillow block bearings via our Dubai sourcing desk.",
    arDescription:
      "توريد محركات الحث الكهربائي ثلاثية الطور والمحامل الصناعية ووحدات التثبيت حسب الطلب من مكتبنا في دبي لقطاعات التكييف والمصانع في الإمارات والخليج.",
    overview:
      "Plums and Pearls sources unbranded multi-OEM three-phase AC induction motors and rotary bearings on project RFQ. Share motor kW rating, pole count, frame size, mounting (B3/B5/B14), or bearing ISO code for consolidated quotation.",
    arOverview:
      "نوفر محركات الحث المتردد الصناعية والمحامل الكروية والأسطوانية ووحدات الكراسي حسب مواصفات المشروع أو رقم القطعة عبر مكتب التوريد في دبي.",
    guidance: [
      "Include nameplate kW rating, RPM / poles (2P, 4P, 6P), voltage/frequency (380-415V 50Hz), IEC/NEMA frame size, and mounting code (B3 foot, B5 flange).",
      "For replacement bearings, specify exact suffix codes for seals (2RS/ZZ), internal radial clearance (C3/CN), and housing series (UCP/UCF).",
    ],
    faqs: [
      {
        q: "Are you an authorized distributor for TECO, WEG, or VEMAT motors?",
        a: "No. Plums and Pearls is not an authorized OEM distributor; we operate as an independent B2B sourcing desk quoting required motor specs or part references on project RFQ.",
      },
      {
        q: "Can we bundle AC motors, VFDs, switchgear, and bearings on one BOQ?",
        a: "Yes. Share your combined mechanical and electrical hardware list to receive one commercial quotation from our Deira, Dubai trade desk.",
      },
    ],
  },
];

export function getCategoryBySlug(slug) {
  return CATEGORY_TAXONOMY.find((c) => c.slug === slug) || null;
}

export function matchProductsToTaxonomy(products, taxItem) {
  if (!taxItem) return [];
  const cats = new Set(taxItem.dbCategories || []);
  const kws = (taxItem.matchKeywords || []).map((k) => k.toLowerCase());
  return products.filter((p) => {
    const hay = `${p.name || ""} ${p.category || ""} ${p.protocols || ""} ${p.description || ""}`.toLowerCase();
    const catMatch = cats.has(p.category);
    const kwMatch = kws.some((k) => hay.includes(k));
    if (taxItem.strictKeywordMatch) {
      return kwMatch;
    }
    return catMatch || kwMatch;
  });
}
