import { useCallback, useEffect, useState, type CSSProperties, type KeyboardEvent } from "react";
import { LOGO_RIBBONS, LOGO_SIZE } from "./logoShapes";
import ROUTES from "./routes.json";
import InsightArticle, { type InsightDoc } from "./InsightArticle";

/* Where the site is served from ("/" on its own domain) and whether this is the mock-up or the production build. */
const BASE = import.meta.env.BASE_URL;
const IS_MOCKUP = import.meta.env.VITE_SITE_MODE !== "production";
/* Page addresses that name a file (/team.html). Set for hosts that will not open /team/index.html. */
const FILE_ADDRESSES = import.meta.env.VITE_PAGE_ADDRESSES === "files";
/* Insight documents as pages on the site: mock-up only for now. The text is loaded when a page is
   opened, and the production build leaves it out altogether. */
const loadInsightDocs: null | (() => Promise<Record<string, InsightDoc>>) = IS_MOCKUP
  ? () => import("./insightContent.json").then((m) => m.default as unknown as Record<string, InsightDoc>)
  : null;
/* Version 2 of the mock-up uses the more open page layouts. */
const OPEN_LAYOUT = import.meta.env.VITE_LAYOUT === "open";

/* Version 2 ("open") scales type and spacing on every page. In Version 1 these return the value unchanged. */
const isPhoneWidth = () => typeof window !== "undefined" && window.matchMedia("(max-width: 760px)").matches;
function scalePx(value: string, factor: number): string {
  return value.replace(/(\d+(?:\.\d+)?)px/g, (_, n) => `${Math.round(parseFloat(n) * factor * 10) / 10}px`);
}
function fs(value: string): string {
  if (!OPEN_LAYOUT) return value;
  const size = parseFloat(value);
  if (isPhoneWidth()) return scalePx(value, size >= 22 ? 1.1 : 1.06);
  return scalePx(value, size >= 24 ? 1.32 : size >= 17 ? 1.2 : size >= 12.5 ? 1.14 : 1.08);
}
function sp(value: string): string {
  return OPEN_LAYOUT ? scalePx(value, isPhoneWidth() ? 1.12 : 1.4) : value;
}
function mw(value: string): string {
  return OPEN_LAYOUT ? scalePx(value, 1.15) : value;
}


type PageId = "home" | "services" | "partnerships" | "team" | "insights" | "contact" | "privacy" | "terms";
type ViewportMode = "desktop" | "mobile";

/* ---- Page addresses: every page, and every advisory service, has its own address ---- */
const PAGE_ROUTES = ROUTES.pages as Record<PageId, { path: string; title: string; description: string }>;
const SERVICE_ROUTES = ROUTES.services as Record<string, { slug: string; title: string; description: string }>;

function pathFor(page: PageId, serviceId?: string, articleSlug?: string): string {
  const pagePath = PAGE_ROUTES[page].path;
  if (page === "insights" && articleSlug) return `${BASE}${pagePath}/${articleSlug}${FILE_ADDRESSES ? ".html" : "/"}`;
  const servicePath = page === "services" && serviceId && SERVICE_ROUTES[serviceId] ? `/${SERVICE_ROUTES[serviceId].slug}` : "";
  if (!pagePath) return BASE;
  // Some hosts (Wix static hosting) serve files only by their exact name and do not open a folder's
  // index.html, so those builds use addresses that name the file: /team.html, not /team/
  return BASE + pagePath + servicePath + (FILE_ADDRESSES ? ".html" : "/");
}

function readLocation(): { page: PageId; serviceId?: string; articleSlug?: string } {
  const path = window.location.pathname;
  const rest = (path.startsWith(BASE) ? path.slice(BASE.length) : path.replace(/^\//, ""))
    .replace(/\/+$/, "")
    .replace(/(^|\/)index\.html$/, "")
    .replace(/\.html$/, "");
  const [first = "", second] = rest.split("/");
  const page = (Object.keys(PAGE_ROUTES) as PageId[]).find((id) => PAGE_ROUTES[id].path === first) ?? "home";
  const serviceId =
    page === "services" && second
      ? Object.keys(SERVICE_ROUTES).find((id) => SERVICE_ROUTES[id].slug === second)
      : undefined;
  const articleSlug = IS_MOCKUP && page === "insights" && second ? second : undefined;
  return { page, serviceId, articleSlug };
}
type PillarKey = "data" | "processes" | "technology" | "people" | "providers";
type InsightCategory = "All" | "White Papers" | "Use Cases";

/** Makes a clickable card reachable and operable from the keyboard. */
const pressable = (action: () => void) => ({
  role: "button" as const,
  tabIndex: 0,
  onKeyDown: (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      action();
    }
  },
});

const BRAND = {
  navy: "#0F1F3D",
  navyDeep: "#0B162C",
  navyMuted: "#1A325C",
  navySoft: "#233F70",
  blue: "#1D63B8",
  blueMid: "#3B82D6",
  blueLight: "#93C5FD",
  blueSoft: "#EBF3FC",
  amber: "#F59E0B",
  amberLight: "#FDE68A",
  white: "#FFFFFF",
  grayBg: "#F6F8FB",
  grayMid: "#E8EDF5",
  border: "#E2E8F0",
  borderStrong: "#CBD5E1",
  ink: "#1E293B",
  muted: "#56647A",
  successBg: "#ECFDF5",
  successBorder: "#A7F3D0",
  successInk: "#065F46",
};

const SERIF = '"Source Serif 4", Georgia, "Times New Roman", Times, serif';
const SANS = 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const LINKEDIN_URL = "https://www.linkedin.com/company/continuum-alternative-services-llc";
const EMAIL_ADDRESS = "info@continuumaltservices.com";
/* Contact form delivery (Web3Forms). The access key is a public identifier meant to sit in page code;
   messages go to the email address the key was registered with. */
const FORM_ENDPOINT = "https://api.web3forms.com/submit";
const FORM_ACCESS_KEY = "503b067f-97cc-4bed-8f2e-2c8968f51501";

interface ServiceCapability {
  title: string;
  desc?: string;
  bullets: string[];
}

interface Service {
  id: string;
  num: string;
  title: string;
  fullTitle?: string;
  headline: string;
  intro: string[];
  benefits?: [string, string][];
  capsHeading: string;
  caps: ServiceCapability[];
  processHeading?: string;
  process?: [string, string][];
  value?: string[];
  /** Capability cards with a navy title band, to vary the look between services. */
  banded?: boolean;
  /** Insights documents that show this service in practice. */
  related?: string[];
}

/* The seven advisory services on continuumaltservices.com, transcribed from its service pages. */
const SERVICES: Service[] = [
  {
    "id": "ai-automation",
    "related": ["wp-ai-private-credit", "wp-ai-not-a-bubble"],
    "num": "01",
    "title": "AI Modernization",
    "headline": "Transforming Operations. Strengthening Controls. Enabling Scale.",
    "intro": [
      "We help private equity, private credit, and alternative investment managers identify, prioritize, and implement practical AI and automation solutions across their operating platforms.",
      "Our approach combines deep industry expertise with technology, data, and AI capabilities to reduce manual effort, strengthen governance, and enable more scalable, efficient, and institutional-grade operations."
    ],
    "capsHeading": "Our AI Advisory Services",
    "caps": [
      {
        "title": "AI Readiness & Opportunity Assessment",
        "desc": "Evaluate your operating model, data readiness, and technology environment to identify and prioritize high-value AI use cases with a clear roadmap.",
        "bullets": [
          "Current-state process and data assessment",
          "High-value use case identification",
          "Business impact and ROI analysis",
          "Prioritized implementation roadmap"
        ]
      },
      {
        "title": "Intelligent Automation & Exception Management",
        "desc": "Design and implement AI-enabled workflows to automate manual processes, reduce breaks, and enable exception-based oversight across key operating functions.",
        "bullets": [
          "NAV and accounting exception processing",
          "Reconciliation and data validation",
          "Treasury and cash workflows",
          "Investment and loan lifecycle events",
          "Investor reporting automation"
        ]
      },
      {
        "title": "Data Governance & AI Infrastructure",
        "desc": "Assess and strengthen data quality, integration architecture, and governance to support reliable and scalable AI solutions across the enterprise.",
        "bullets": [
          "Data quality and lineage assessment",
          "Integration architecture (APIs, systems, custodians, banks)",
          "Reference data and security master governance",
          "Data warehouse and analytics design"
        ]
      },
      {
        "title": "AI Governance, Risk & Controls",
        "desc": "Establish frameworks, controls, and oversight to ensure auditability, regulatory alignment, and responsible use of AI in private markets environments.",
        "bullets": [
          "Use case risk assessment",
          "Control framework and approval processes",
          "Model validation and audit trails",
          "Human-in-the-loop oversight",
          "Regulatory and LP considerations"
        ]
      },
      {
        "title": "Implementation & Integration Oversight",
        "desc": "Support solution selection, implementation planning, and integration to ensure successful adoption and measurable outcomes.",
        "bullets": [
          "Vendor and solution evaluation",
          "Implementation planning and project management",
          "System integration and testing",
          "Change management and adoption",
          "Ongoing optimization and support"
        ]
      }
    ]
  },
  {
    "id": "fund-admin",
    "related": ["uc-fund-administration-platform", "uc-fund-admin-transitions"],
    "num": "02",
    "title": "Fund Administration",
    "headline": "Accurate Data. Reliable Reporting. Institutional Confidence.",
    "intro": [
      "We help private equity and private credit firms strengthen fund administration operations to deliver accurate NAVs, timely reporting, and investor-ready information across complex fund structures."
    ],
    "benefits": [
      [
        "Stronger Controls",
        "Reduce risk and improve accuracy."
      ],
      [
        "Timely Reporting",
        "Meeting investor expectations."
      ],
      [
        "Institutional Readiness",
        "Built for LPs, auditors and investment committees (ICs)."
      ],
      [
        "Operational Efficiency",
        "Streamlined workflows and technology."
      ]
    ],
    "capsHeading": "Core Capabilities",
    "caps": [
      {
        "title": "NAV & Valuation Oversight",
        "bullets": [
          "NAV cycle redesign and close optimization",
          "Valuation governance and price validation",
          "Model sourcing and signoff workflows",
          "Complex fund structure support"
        ]
      },
      {
        "title": "Fund Accounting & Close Management",
        "bullets": [
          "Close calendar engineering",
          "Workpaper standardization",
          "Fee and waterfall validation",
          "Multi-entity and multi-strategy structures",
          "Audit readiness and support"
        ]
      },
      {
        "title": "Reporting & Disclosures",
        "bullets": [
          "Investor reporting and capital activity statements",
          "Regulatory and LP disclosures",
          "Data quality and control frameworks",
          "Timely, accurate and consistent deliverables"
        ]
      },
      {
        "title": "Reconciliation & Data Integrity",
        "bullets": [
          "Reconciliation architecture design",
          "Exception management workflows",
          "Break analysis and resolution",
          "Data governance and integrity checks"
        ]
      },
      {
        "title": "Administrator & Vendor Oversight",
        "bullets": [
          "RFP and vendor selection support",
          "SLA design and performance monitoring",
          "Operational risk assessment",
          "Transition and onboarding management"
        ]
      }
    ]
  },
  {
    "id": "treasury",
    "banded": true,
    "num": "03",
    "title": "Treasury",
    "headline": "Strategic Treasury. Optimized Liquidity.",
    "intro": [
      "We help private equity and private credit firms build treasury operations that improve visibility, strengthen controls, and maximize liquidity across complex multi-entity structures.",
      "From cash forecasting and bank architecture to facility management and covenant monitoring, we bring deep expertise and proven systems to help you deploy capital with confidence."
    ],
    "capsHeading": "Core Capabilities",
    "caps": [
      {
        "title": "Cash Forecasting & Liquidity Planning",
        "bullets": [
          "Build accurate cash flow models and liquidity scenarios",
          "Support capital deployment and investor obligations",
          "Stress test liquidity under multiple scenarios"
        ]
      },
      {
        "title": "Bank Architecture & Account Structure",
        "bullets": [
          "Design optimal banking structures with strong controls",
          "Segregation, entitlement and governance",
          "Multi-entity and multi-currency management"
        ]
      },
      {
        "title": "Credit Facility Management",
        "bullets": [
          "Oversee sub/NAV facilities, borrowing base calculations",
          "Covenant monitoring and compliance",
          "Lender reporting and relationship management"
        ]
      },
      {
        "title": "Treasury Operations & Controls",
        "bullets": [
          "Strengthen day-to-day operations and cash controls",
          "Payments, approvals and segregation of duties (SoD)",
          "Exception management and audit readiness"
        ]
      },
      {
        "title": "Liquidity & Covenant Monitoring",
        "bullets": [
          "Monitor leverage, covenants and liquidity metrics",
          "Design reporting frameworks",
          "Early warning indicators and scenario analysis"
        ]
      },
      {
        "title": "Systems & Technology Enablement",
        "bullets": [
          "Evaluate and implement treasury systems (Hazeltree, Kyriba, GTreasury, Trovata)",
          "Integration and automation",
          "Data quality and governance"
        ]
      }
    ]
  },
  {
    "id": "fund-accounting",
    "related": ["uc-service-platform-assessment", "uc-private-credit-operating-model"],
    "num": "04",
    "title": "Fund Accounting & NAV",
    "headline": "Operational Excellence. Accurate Records. Confident Decisions.",
    "intro": [
      "We partner with private markets firms to modernize accounting and operations from end to end, delivering accurate NAVs, timely reporting, and scalable processes across complex fund structures.",
      "By combining deep domain expertise with technology and AI-enabled automation, we help you strengthen controls, improve efficiency, and drive institutional confidence at every step of the lifecycle."
    ],
    "capsHeading": "Core Capabilities",
    "caps": [
      {
        "title": "Fund Accounting & NAV Oversight",
        "desc": "Accurate NAVs across PE, credit, hedge, GP and BDC structures, with robust close calendars and controls.",
        "bullets": []
      },
      {
        "title": "End-to-End Operations",
        "desc": "Full lifecycle support from trade capture to treasury, accounting and investor reporting, with scalable processes.",
        "bullets": []
      },
      {
        "title": "Financial Reporting & Disclosures",
        "desc": "Timely, accurate financial statements and investor reporting, regulatory filings and due diligence questionnaires (DDQs).",
        "bullets": []
      },
      {
        "title": "Valuation & Pricing Oversight",
        "desc": "Strengthen valuation governance and price validation with model oversight and independent challenge.",
        "bullets": []
      },
      {
        "title": "Reconciliation & Data Integrity",
        "desc": "Design robust reconciliation frameworks, exception management, and data quality and integrity controls.",
        "bullets": []
      },
      {
        "title": "Process Automation & AI Enablement",
        "desc": "Leverage automation and AI to eliminate manual work, integrate systems (e.g., Hazeltree, Kyriba, GTreasury) and improve data quality.",
        "bullets": []
      }
    ],
    "processHeading": "Our Process: Disciplined. Data-Driven. Results-Focused.",
    "process": [
      ["Discover", "Evaluate current state across people, process, data, and technology."],
      ["Analyze", "Identify gaps, risks, and inefficiencies impacting accuracy and scalability."],
      ["Design", "Develop future-state operating model, controls, and close calendar optimization."],
      ["Implement", "Execute solutions, automate workflows, and integrate systems with precision and control."],
      ["Monitor", "Track KPIs, data quality, and process performance with real-time dashboards and alerts."],
      ["Deliver Value", "Stronger controls, faster close, investor confidence, and scalable growth."]
    ],
    "value": [
      "Accurate NAVs and financial statements",
      "Faster close and reporting cycles",
      "Stronger controls and audit readiness",
      "Improved data quality and transparency",
      "Operational efficiency and cost savings",
      "Greater confidence from LPs and boards"
    ]
  },
  {
    "id": "technology-data",
    "related": ["uc-fintech-platform-advisory"],
    "num": "05",
    "title": "Technology",
    "headline": "Technology Thinks Ahead. Insight That Drives Value.",
    "intro": [
      "We design intelligent, integrated technology ecosystems that streamline operations, strengthen controls, and unlock the power of data and AI to drive smarter decisions and better outcomes.",
      "From system strategy and integration to automation and analytics, we help private markets firms modernize technology to support scale, efficiency, and long-term value."
    ],
    "capsHeading": "Core Capabilities",
    "caps": [
      {
        "title": "AI-Driven Intelligence",
        "bullets": [
          "Transform data into actionable insights with predictive analytics and AI.",
          "Enhance decision-making across investment and operational workflows."
        ]
      },
      {
        "title": "Seamless Integration",
        "bullets": [
          "Connect systems across operations, treasury, accounting, and reporting.",
          "Design scalable integrations with data accuracy and security."
        ]
      },
      {
        "title": "Data Excellence",
        "bullets": [
          "Establish a trusted, governed data foundation for better decisions.",
          "Improve data quality, lineage, and access across platforms and entities."
        ]
      },
      {
        "title": "Automation That Delivers",
        "bullets": [
          "Eliminate manual work, reduce errors, and increase operational speed.",
          "Automate core processes with standard controls and auditability."
        ]
      },
      {
        "title": "Platforms Built to Scale",
        "bullets": [
          "Deploy flexible, modern technology that adapts as you grow.",
          "Support multi-entity, multi-asset, and global operations."
        ]
      }
    ],
    "processHeading": "Our Process: From Strategy to Impact",
    "process": [
      [
        "Discover",
        "Assess current state, business objectives, and technology priorities."
      ],
      [
        "Design",
        "Develop a tailored technology strategy and operating model."
      ],
      [
        "Build",
        "Implement and integrate systems, data, and automation with precision."
      ],
      [
        "Enable",
        "Optimize workflows, controls, and user adoption."
      ],
      [
        "Monitor",
        "Track performance, data quality, and operational impact."
      ],
      [
        "Deliver Value",
        "Drive efficiency, better decisions, and scalable growth."
      ]
    ],
    "value": [
      "Smarter, data-driven decision-making",
      "End-to-end system integration",
      "Greater operational efficiency and cost savings",
      "Stronger controls and data governance",
      "Improved data quality and transparency",
      "Scalable technology that grows with you",
      "Increased confidence and long-term value"
    ]
  },
  {
    "id": "operating-model",
    "banded": true,
    "related": ["uc-private-credit-operating-model", "uc-global-asset-manager-coo"],
    "num": "06",
    "title": "Operating Model Transformation",
    "headline": "Building Institutional Infrastructure. Enabling Scalable Growth.",
    "intro": [
      "We design and optimize middle and back office operating models that bring structure, control, and scalability to private markets platforms.",
      "Our work strengthens governance, streamlines workflows, enhances data and reporting, and prepares organizations for institutional growth, investor scrutiny, and operational complexity."
    ],
    "capsHeading": "Our Framework Is Built on Six Core Pillars",
    "caps": [
      {
        "title": "Operating Model Design",
        "bullets": [
          "Design future state workflows across middle and back office functions aligned to strategy and scale.",
          "Define operating model, processes, and success metrics."
        ]
      },
      {
        "title": "Governance & Controls",
        "bullets": [
          "Build robust control frameworks, approval matrices, segregation of duties (SoD) models, and exception management processes.",
          "Enhance compliance and audit readiness."
        ]
      },
      {
        "title": "Data & Reporting",
        "bullets": [
          "Enhance data architecture, reporting, and KPIs to improve visibility, accuracy, and decision-making.",
          "Implement data standardization and governance."
        ]
      },
      {
        "title": "Organizational Readiness",
        "bullets": [
          "Assess team structure, roles, and capabilities to support growth and institutional expectations.",
          "Define talent, operating procedures, and change management plans."
        ]
      },
      {
        "title": "Scalability & Efficiency",
        "bullets": [
          "Optimize processes, eliminate friction, and implement automation to drive efficiency and scalability.",
          "Leverage technology to support multi-entity and multi-asset growth."
        ]
      },
      {
        "title": "Institutional Readiness",
        "bullets": [
          "Prepare for audits, LP due diligence, and regulatory expectations.",
          "Strengthen documentation, controls, and consistency across the platform."
        ]
      }
    ],
    "processHeading": "Our Process: From Design to Institutional Excellence",
    "process": [
      [
        "Assess",
        "Evaluate current state across people, processes, systems, data, and controls."
      ],
      [
        "Define",
        "Define future state operating model, governance structure, and success metrics."
      ],
      [
        "Design",
        "Develop workflows, control frameworks, reporting structures, and role accountabilities."
      ],
      [
        "Implement",
        "Execute in phases with clear change management and stakeholder alignment."
      ],
      [
        "Measure",
        "Track KPIs, monitor control effectiveness, and drive continuous improvement."
      ],
      [
        "Sustain",
        "Embed best practices, reinforce governance, and evolve with your platform as you scale."
      ]
    ],
    "value": [
      "Institutional-grade operating models",
      "Stronger governance and controls",
      "Improved scalability and efficiency",
      "Enhanced data and reporting",
      "Readiness for growth and scrutiny",
      "Greater operational consistency and confidence"
    ]
  },
  {
    "id": "investment-diligence",
    "related": ["uc-credit-technology-diligence", "uc-service-platform-assessment"],
    "num": "07",
    "title": "Investment & Operating Diligence",
    "headline": "Clarity. Confidence. Control.",
    "intro": [
      "Our Investment & Operating Diligence gives private equity sponsors, investors, and deal teams a clear, independent view of operational quality, scalability, and risk across the full investment lifecycle.",
      "We combine deep practitioner expertise with a structured, repeatable framework to evaluate operating models, technology, people, controls, treasury, and financial infrastructure, so you can make smarter, de-risked investment decisions."
    ],
    "capsHeading": "Our Diligence Covers Eight Critical Dimensions",
    "caps": [
      {
        "title": "Operating Model",
        "desc": "Evaluate structure, governance, workflow efficiency, and operating scalability.",
        "bullets": []
      },
      {
        "title": "Fund Accounting & NAV",
        "desc": "Assess NAV processes, controls, valuation oversight, and financial reporting quality.",
        "bullets": []
      },
      {
        "title": "Treasury & Liquidity",
        "desc": "Review cash management, forecasting, bank architecture, and liquidity governance.",
        "bullets": []
      },
      {
        "title": "Credit Facility Management",
        "desc": "Evaluate facility structures, covenants, borrowing base processes, and compliance.",
        "bullets": []
      },
      {
        "title": "Technology & Data",
        "desc": "Assess systems, integrations, data quality, and technology roadmap and risk.",
        "bullets": []
      },
      {
        "title": "Risk & Controls",
        "desc": "Assess control environment, segregation of duties (SoD), access, exception management, and risk.",
        "bullets": []
      },
      {
        "title": "People & Organization",
        "desc": "Evaluate team structure, capabilities, and scalability for future growth.",
        "bullets": []
      },
      {
        "title": "Admin & Third Parties",
        "desc": "Review administration vendor performance, SLAs, and reconciliation integrity.",
        "bullets": []
      }
    ],
    "processHeading": "Our Diligence Process: Structured. Thorough. Actionable.",
    "process": [
      [
        "Kickoff & Scope",
        "Align on objectives, investment thesis, and key diligence focus areas."
      ],
      [
        "Data Request",
        "Provide targeted diligence requests tailored to the opportunity and platform."
      ],
      [
        "Analyze & Evaluate",
        "Deep-dive analysis across eight dimensions using proven frameworks and benchmarks."
      ],
      [
        "Risk & Opportunity",
        "Identify key risks, control gaps, and operational opportunities."
      ],
      [
        "Insights & Report",
        "Deliver clear findings, prioritized recommendations, and risk ratings."
      ],
      [
        "Support Decision",
        "Provide Q&A, investment committee-ready narratives, and ongoing diligence support."
      ]
    ],
    "value": [
      "Independent, practitioner-led insight",
      "Reduced operational and execution risk",
      "Stronger negotiation leverage",
      "Actionable recommendations",
      "Confidence to move forward"
    ]
  }
];

/* The six core capabilities on the current homepage; each links to the matching service. */
const HOME_CAPABILITIES: { id: string; num: string; title: string; summary: string }[] = [
  {
    "id": "operating-model",
    "num": "01",
    "title": "Operating Model Transformation",
    "summary": "Design and implement scalable target operating models across accounting, investment operations, treasury, technology and data. Align workflows, governance, organizational responsibilities and third-party providers."
  },
  {
    "id": "fund-accounting",
    "num": "02",
    "title": "Fund Accounting & NAV",
    "summary": "Optimize NAV close, financial reporting and accounting workflows. Strengthen administrator oversight, reconciliations, valuation controls, fee and waterfall validation, and exception management."
  },
  {
    "id": "treasury",
    "num": "03",
    "title": "Treasury & Liquidity",
    "summary": "Modernize cash forecasting, liquidity management and banking infrastructure. Design credit-facility workflows, borrowing-base and covenant monitoring, bank entitlements and cash controls."
  },
  {
    "id": "technology-data",
    "num": "04",
    "title": "Technology & Data",
    "summary": "Assess and modernize the technology architecture supporting the investment platform. Evaluate platforms, integrations, data flows, reporting environments and enterprise data strategy."
  },
  {
    "id": "fund-admin",
    "num": "05",
    "title": "Fund Administration & Oversight",
    "summary": "Support administrator selection, transition and governance. Establish SLAs, operating controls, oversight frameworks, performance metrics and scalable service-provider models."
  },
  {
    "id": "ai-automation",
    "num": "06",
    "title": "Automation & AI",
    "summary": "Identify opportunities to automate data ingestion, reconciliations, validation and exception management while integrating AI into controlled private-markets operating processes."
  }
];

const FOUR_PILLARS: Record<
  PillarKey,
  { label: string; headline: string; detail: string; caption?: string }
> = {
  data: {
    label: "Data",
    headline: "Governance & Infrastructure",
    detail:
      "Data quality and lineage, integration architecture, and reference data and security master governance.",
  },
  processes: {
    label: "Processes",
    headline: "Workflows & Controls",
    detail:
      "Future state workflows, control frameworks, and exception management across middle and back office functions.",
  },
  technology: {
    label: "Technology",
    headline: "Integration & Automation",
    detail:
      "Connected systems across operations, treasury, accounting, and reporting, with core processes automated.",
  },
  people: {
    label: "People",
    headline: "Organizational Readiness",
    detail:
      "Team structure, roles, and capabilities to support growth and institutional expectations.",
  },
  providers: {
    label: "Service Providers",
    caption: "3rd Party Service Providers",
    headline: "Out-source & Co-Source",
    detail:
      "New provider selection and ongoing mark-to-market of current providers: services, technology, coverage model, fees and contract terms.",
  },
};

const PLATFORM_STAGES = [
  { step: "01", label: "Investments" },
  { step: "02", label: "Operations" },
  { step: "03", label: "Treasury" },
  { step: "04", label: "Accounting & NAV" },
  { step: "05", label: "Data & Technology" },
  { step: "06", label: "Reporting & Oversight" },
];

/**
 * LinkedIn mark beside a team member's name, linking to their own profile.
 * In the mock-up, people without a profile link yet get the same mark as a
 * non-clickable placeholder; the production build shows the mark only where a link exists.
 */
function LinkedInLink({ member, size }: { member: { name: string; linkedinUrl?: string }; size: number }) {
  if (!member.linkedinUrl && !IS_MOCKUP) return null;
  const badge: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: `${size}px`,
    height: `${size}px`,
    marginLeft: "12px",
    borderRadius: "50%",
    backgroundColor: BRAND.blueSoft,
    verticalAlign: "middle",
    flexShrink: 0,
  };
  const mark = (
    <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#0A66C2"
        d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"
      />
    </svg>
  );
  if (!member.linkedinUrl) {
    return (
      <span aria-hidden="true" data-linkedin-placeholder style={badge}>
        {mark}
      </span>
    );
  }
  return (
    <a
      href={member.linkedinUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${member.name} on LinkedIn (opens in a new tab)`}
      title={`${member.name} on LinkedIn`}
      style={badge}
    >
      {mark}
    </a>
  );
}

interface TeamMember {
  name: string;
  /** Professional designations; shown in the detail view only so the name lists stay consistent. */
  credentials?: string;
  role: string;
  focus: string;
  initials: string;
  accent: string;
  photoUrl: string;
  /** Personal LinkedIn profile; the icon is shown only for people who have supplied one. */
  linkedinUrl?: string;
  /** Full biography as published on the current site, one entry per paragraph. */
  bio: string[];
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    name: "Jim Wilk",
    linkedinUrl: "https://www.linkedin.com/in/jim-wilk/",
    role: "Founder",
    focus: "Private Markets Operations, Accounting, Treasury & Technology",
    initials: "JW",
    accent: "#1D63B8",
    photoUrl:
      BASE + "team/jim-wilk.jpg",
    bio: [
      "Jim Wilk is the Founder of Continuum Alternative Services, where he advises private equity sponsors, private credit funds, and alternative investment managers on operating model transformation, NAV process acceleration, treasury and liquidity optimization, administrator oversight, and technology and data modernization.",
      "Jim brings more than 20 years of experience in private markets operations and treasury, designing and leading institutional-grade operating platforms for private equity, private credit, and other alternative investment strategies. He works with firm leadership and investors to drive scale, control risk, and deliver investor-ready insights.",
      "Throughout his career, Jim has advised funds and service providers on complex operational and technology initiatives, including treasury and liquidity management, cash forecasting, NAV and fund accounting process acceleration, administrator oversight, and the implementation of scalable technology and data solutions.",
      "Prior to founding Continuum, Jim held senior leadership roles at leading alternative investment firms and operated as an independent advisor to private equity sponsors and fund managers. His experience spans front-, middle-, and back-office operations, with deep expertise across fund accounting, treasury, cash management, data integration, and the design and implementation of technology-enabled operating models.",
      "Jim is particularly effective at translating strategic objectives into practical, scalable solutions. He works closely with CFOs, COOs, and investment teams to align business, operational, and technology initiatives, improve controls and governance, and strengthen financial and operational infrastructure.",
      "At Continuum, Jim partners with clients to optimize fund operations, modernize technology, enhance data and reporting capabilities, and implement best-in-class processes that support long-term growth, institutional readiness, and investor confidence."
    ],
  },
  {
    name: "Brian Murphy",
    linkedinUrl: "https://www.linkedin.com/in/brian-murphy-7879187/",
    role: "Founding Principal",
    focus: "Private Markets Business Development & Strategic Partnerships",
    initials: "BM",
    accent: "#1F66C1",
    photoUrl: BASE + "team/brian-murphy.jpg",
    bio: [
      "Brian Murphy is a Founding Principal of Continuum Alternative Services, leading client origination, strategic partnerships, and business development across private equity, private credit, and alternative investment markets.",
      "With more than 30 years of industry experience, he has held senior leadership roles at SEI, Citco, Citi, Lehman Brothers, Goldman Sachs, Morgan Stanley, and J.P. Morgan, building long-standing relationships with many of the industry's leading asset managers.",
      "Most recently, Brian led private markets business development for SEI Fund Administration, originating and onboarding mandates for many of the industry's largest sponsors while managing a client pipeline exceeding $200 billion in assets.",
      "His deep market relationships and practical understanding of fund administration, financing, operations, and technology make him a trusted advisor to private markets firms seeking scalable growth and institutional solutions.",
    ],
  },
  {
    name: "Kelly Adams",
    linkedinUrl: "https://www.linkedin.com/in/kelly-adams-17539b1/",
    role: "Senior Advisor",
    focus: "Data Governance & Technology",
    initials: "KA",
    accent: "#2563EB",
    photoUrl:
      BASE + "team/kelly-adams.jpg",
    bio: [
      "Kelly Adams is a Senior Advisor at Continuum Alternative Services, where he focuses on data governance, technology strategy, platform transformation, and AI-enabled solutions across private markets and alternative investment platforms.",
      "Kelly brings more than 40 years of experience across asset management, financial technology, software development, and data architecture. Throughout his career, he has held senior technology and data leadership roles at Aflac Global Investments, AIG, FX Concepts, Indus Valley Partners, Deutsche Bank, and Morgan Stanley.",
      "Most recently, Kelly served as Director and Global Head of Data Governance at Aflac Global Investments, where he rebuilt the firm's data governance organization and helped develop its strategic roadmap for public and private asset data. His work included advancing a centralized data warehouse strategy, implementing data governance and reference-data platforms, and integrating private credit technology across investment management and accounting systems.",
      "Previously, Kelly held senior technology leadership roles at AIG, where he oversaw global investment technology supporting a $350 billion asset portfolio and led major initiatives involving cloud-based data warehouses, data governance, front-office analytics, cybersecurity, and the migration of enterprise data infrastructure to Snowflake.",
      "Kelly combines deep technical expertise with extensive investment-industry experience across private credit, fixed income, equities, derivatives, structured products, and real estate. He is particularly skilled at translating complex technology and data challenges into practical operating solutions that connect investment, operations, accounting, risk, and reporting requirements.",
      "At Continuum, Kelly works with clients to modernize their data and technology environments, strengthen data governance, evaluate and integrate investment platforms, develop scalable data architectures, and identify opportunities to leverage AI across the private markets operating model."
    ],
  },
  {
    name: "Eric Konigsberg",
    credentials: "FRM, PRM, CPM",
    linkedinUrl: "https://www.linkedin.com/in/eric-konigsberg",
    role: "Senior Advisor",
    focus: "Alternative Investments & Operating Strategy",
    initials: "EK",
    accent: "#1D63B8",
    photoUrl:
      BASE + "team/eric-konigsberg.jpg",
    bio: [
      "Eric Konigsberg is a Senior Advisor at Continuum Alternative Services, where he focuses on alternative investments, operating-model transformation, investment and operational diligence, and the development of scalable private markets and investment-management platforms.",
      "Eric brings more than 20 years of experience across asset management, alternative investments, investment risk, product development, and business transformation. Throughout his career, he has worked across hedge funds, private equity, private credit, family office, and institutional investment platforms, combining investment expertise with deep experience building the infrastructure, governance, and operating capabilities required to support growth.",
      "Most recently, Eric served as Managing Director and Chief Operating Officer of Rockefeller Asset Management, Rockefeller Capital Management's $16 billion-plus asset management division. He held leadership responsibilities across trading, operations, risk management, sales, and product development and played a central role in expanding and institutionalizing the firm's investment platform. His work included launching alternative and traditional strategies, enhancing front-to-back infrastructure, supporting geographic expansion, executing manager acquisitions, and developing new investment vehicles for family office and institutional clients.",
      "Previously, Eric held senior investment and risk leadership roles at Fiera Capital and Larch Lane Advisors, including Deputy Chief Investment Officer, Head of Investment Risk, and Partner and Chief Risk Officer. His experience included manager selection and due diligence, hedge fund seeding and acquisitions, investment risk oversight, fund launches, platform integrations, and the transformation of front-to-back investment workflows.",
      "Eric combines investment judgment with hands-on operating experience and a strong risk-management foundation. He is particularly skilled at evaluating investment and operational platforms, designing and launching funds, SPVs, and co-investment vehicles, strengthening governance and controls, and connecting investment, risk, operations, product, and technology requirements.",
      "At Continuum, Eric works with clients to evaluate and strengthen alternative investment platforms, assess investment and operational capabilities, design scalable fund and governance structures, and modernize the processes, technology, and organizational infrastructure required to support growth and institutional readiness."
    ],
  },
  {
    name: "Stuart Thomson",
    linkedinUrl: "https://www.linkedin.com/in/stuartdthomson/",
    role: "Senior Advisor",
    focus: "Investment Technology & Operations",
    initials: "ST",
    accent: "#233F70",
    photoUrl:
      BASE + "team/stuart-thomson.jpg",
    bio: [
      "Stuart Thomson is a Senior Advisor at Continuum Alternative Services, where he focuses on investment technology, operating-model transformation, platform implementation, and operations across private markets and the broader investment-management industry.",
      "Stuart brings more than 30 years of investment-management technology and operations experience across consulting firms, asset managers, and software vendors. Throughout his career, he has worked across front-, middle-, and back-office functions, with deep expertise in portfolio accounting, performance measurement, data integration, enterprise technology platforms, and program leadership.",
      "Most recently, Stuart spent five years with SimCorp, where he held senior project leadership roles on multi-year SimCorp Dimension implementations for global insurance investment organizations. These programs replaced legacy portfolio accounting, regulatory reporting, and data environments as part of broader investment-operations transformations, involving complex integrations and large international teams.",
      "Previously, Stuart held project and transformation leadership roles at OppenheimerFunds, EY, and Sapient Global Markets. At OppenheimerFunds, he led enterprise initiatives supporting trading, investment performance, compliance, and new product launches. At EY and Sapient, he advised financial-services organizations on technology and operating-model transformation, data governance, regulatory change, and the implementation of scalable process and technology solutions.",
      "Earlier in his career, Stuart spent more than a decade consulting to investment managers, private banks, hedge funds, private credit firms, and fund administrators. His work included implementations of Advent Axys, Moxy, and Geneva, along with platform selection, data warehouse design, system integration, and operational transformation.",
      "Stuart combines broad investment-industry knowledge with hands-on technology experience and disciplined program leadership. He is particularly effective at translating business and operational requirements into practical implementation strategies across systems, data, processes, controls, and organizational change.",
      "At Continuum, Stuart works with clients to modernize their investment operating environments, evaluate and implement technology platforms, improve operational processes and data flows, and lead complex transformation initiatives from strategy through implementation."
    ],
  },
  {
    name: "Michael F. James",
    linkedinUrl: "https://www.linkedin.com/in/michael-james-mba-nd/",
    credentials: "MBA",
    role: "Senior Advisor",
    focus: "Fund Accounting & Financial Operations",
    initials: "MJ",
    accent: "#1D63B8",
    photoUrl:
      BASE + "team/michael-james.jpg",
    bio: [
      "Michael F. James is a Senior Advisor at Continuum Alternative Services, where he focuses on fund accounting, financial reporting, operational transformation, and technology-enabled solutions for private markets and the broader investment-management industry.",
      "Michael brings more than 20 years of experience within asset management and capital markets, with deep expertise in fund accounting, financial reporting, and the implementation of technology solutions. Throughout his career, he has led multiple work streams for operational functions and technology initiatives at many of the most complex and prestigious firms in the alternative investment industry, partnering with CFOs, COOs, and CTOs to deliver practical solutions to critical business needs.",
      "Most recently, Michael founded Winstone Advisory, an independent consultancy serving asset management and capital markets clients with technology and operational processes. His work includes representing fund accounting groups on technology initiatives, developing automation solutions, and creating audit trail and data management processes.",
      "Previously, Michael served as Director and Head of Financial Reporting at Cerberus Capital Management, where he led financial reporting and performance oversight across a $65 billion alternative investment platform spanning private credit, corporate credit, lending, non-performing loans, private equity, real estate, hedge funds, and structured credit strategies. He led a team overseeing reporting for approximately 110 funds and more than 200 portfolio companies and direct investment dashboards. He also partnered with private credit investment teams on portfolio monitoring, valuations, credit exposure, and investment performance, while leading automation initiatives involving Anaplan, Power BI, and SSRS.",
      "Michael spent more than 10 years at FIS Global (formerly SunGard), where he served as Principal and Head of Financial Reporting for Private Equity. He was a key member of the FIS Private Capital Suite (Investran) senior leadership team, responsible for business development, client relationship management, product ownership and enhancements, and delivery of implementation projects for a global client base including Bain Capital, Goldman Sachs, JPMorgan, Citi, Apollo, KKR, Blackstone, Carlyle, TPG, and many others. He architected Investran's standard financial reporting package, led SEC and ILPA reporting initiatives, and was recognized as a thought leader in fund accounting, SSRS technology, waterfall models, management fee and NAV calculations, and complex fund structures.",
      "Earlier in his career, Michael held advisory and consulting roles at Ernst & Young and KPMG, where he led internal audit, process and controls, and operational improvement engagements for leading asset managers, banks, and capital markets firms.",
      "Michael brings a unique ability to bridge finance, operations, and technology, translating complex business requirements into practical, technology-enabled solutions. His experience spans operating model design, process improvement, platform implementation, and enterprise-wide transformation.",
      "At Continuum, Michael works with clients to optimize fund accounting and financial reporting processes, implement and enhance technology platforms, improve operational controls, and support transformation initiatives that strengthen scale, efficiency, and institutional readiness.",
    ],
  },
];

const PARTNER_CATEGORIES = [
  {
    "short": "Liquidity & Treasury",
    "title": "Liquidity, Treasury & Financing Platforms"
  },
  {
    "short": "Margin & Collateral",
    "title": "Margin, Collateral & Capital Efficiency"
  },
  {
    "short": "Investor Analytics",
    "title": "Fund/Investor Data & Analytics Providers"
  },
  {
    "short": "Credit & Collateral",
    "title": "Credit, Collateral & Portfolio Monitoring"
  },
  {
    "short": "Accounting & Loan GL",
    "title": "Accounting, General Ledger (G/L), Partnership Accounting & Loan Management Systems"
  },
  {
    "short": "Data & Intelligence",
    "title": "Data Aggregation & Intelligence Layer"
  },
  {
    "short": "Operating Advisors",
    "title": "Specialist Operating Advisors"
  }
];

const PARTNER_BENEFITS: [string, string][] = [
  [
    "Specialized Expertise",
    "Access to leading capabilities across key functional areas."
  ],
  [
    "Faster Solutions",
    "Leverage proven partners to accelerate execution."
  ],
  [
    "Increased Value",
    "Deliver broader solutions that create lasting impact."
  ],
  [
    "Mutual Growth",
    "Strengthen outcomes for clients and partners alike."
  ]
];

const PARTNER_VALUES: [string, string][] = [
  [
    "Expanded Capabilities",
    "Access specialized technology, data, and operational solutions through our partner ecosystem."
  ],
  [
    "Trusted Relationships",
    "Collaborate with vetted partners who share our commitment to excellence."
  ],
  [
    "Client-Centric Solutions",
    "Design solutions tailored to client needs, powered by the right partner expertise."
  ],
  [
    "Scalable Impact",
    "Scale solutions efficiently with partners that grow alongside our clients."
  ],
  [
    "Stronger Together",
    "Aligned goals. Shared values. Better decisions. Lasting value."
  ]
];

interface InsightArticle {
  id: string;
  category: Exclude<InsightCategory, "All">;
  title: string;
  date: string;
  /** Direct link to the PDF when hosted here; otherwise the folder on the current site. */
  url: string;
  hosted: boolean;
  summary: string;
  points: string[];
}

const INSIGHTS_BASE = BASE + "insights/";

/* PDFs from the Insights library on continuumaltservices.com, hosted in public/insights.
   Titles are each document's own heading; summaries are written from the document text;
   dates are each file's "last updated" month on the current site. */
const INSIGHTS: InsightArticle[] = [
  {
    id: "wp-ai-private-credit",
    category: "White Papers",
    title: "AI and the Future of Private Credit Operating Models",
    date: "October 2026",
    url: INSIGHTS_BASE + "ai-and-the-future-of-private-credit-operating-models.pdf",
    hosted: true,
    summary:
      "Argues that private credit has outgrown linear, headcount-driven operations, and that AI pays off only when embedded in a governed operating platform, not deployed as a standalone assistant.",
    points: [
      "AI suits reading credit agreements, notices and borrower packages and proposing structured events; rules engines should still do the calculations and authorized people should still approve.",
      "Works through operating scenarios including delayed-draw loans, revolvers, amendments, borrowing-base and NAV facilities, NAV close and investor reporting.",
      "Sets out an illustrative, testable business case and the conditions under which conventional process redesign should take precedence over AI.",
    ],
  },
  {
    id: "uc-private-credit-operating-model",
    category: "Use Cases",
    title: "Private Credit Operating Model Transformation",
    date: "October 2026",
    url: INSIGHTS_BASE + "private-credit-operating-model-transformation.pdf",
    hosted: true,
    summary:
      "A six-week discovery assessment of a private credit manager's middle and back office, aimed at accelerating quarterly NAV and investor reporting across more than 20 funds and vehicles.",
    points: [
      "The manager was finalizing quarterly NAV around day 60 and wanted NAV by day 30 and investor reporting by day 45.",
      "Continuum reviewed NAV close, investment operations, treasury and financing, data and technology architecture, investor reporting, and AI opportunities.",
      "Outputs included a gap and risk register, target-state architecture alternatives, an AI opportunity and control framework, and a phased roadmap. The document notes that benefits are prospective.",
    ],
  },
  {
    id: "uc-fund-administration-platform",
    category: "Use Cases",
    title: "Institutional Fund Administration Platform Transformation",
    date: "October 2026",
    url: INSIGHTS_BASE + "fund-administration-platform-transformation.pdf",
    hosted: true,
    summary:
      "Advisory to a global professional services organization building an institutional fund administration platform for private credit, private equity and real estate managers.",
    points: [
      "Workstreams covered platform architecture, technology vendor RFPs, a daily private credit pricing and NAV operating model, and complex client onboarding.",
      "A central finding: platform design has to come before technology selection, and daily NAV is an operating model challenge, not only an accounting speed problem.",
      "Continuum recommended a phased, architecture-led strategy. The document notes it does not represent completed implementation outcomes.",
    ],
  },
  {
    id: "wp-ai-not-a-bubble",
    category: "White Papers",
    title: "The AI Value Gap Is Not a Bubble: It's an Execution Problem",
    date: "January 2026",
    url: INSIGHTS_BASE + "ai-value-gap-is-not-a-bubble.pdf",
    hosted: true,
    summary:
      "Makes the case that the gap between AI investment and realized returns reflects weak execution, not weak technology.",
    points: [
      "Three root causes: AI initiatives disconnected from operating models, unclear governance and accountability, and AI treated as a technology program.",
      "Proposes an execution framework built on operating context, human capability and governance, and outcome-driven deployment.",
      "Describes three engagement models, from a readiness diagnostic to post-close value creation support.",
    ],
  },
  {
    id: "wp-boutique-advisory",
    category: "White Papers",
    title: "The Case for Boutique, Specialist Advisory",
    date: "January 2026",
    url: INSIGHTS_BASE + "case-for-boutique-specialist-advisory.pdf",
    hosted: true,
    summary:
      "Explains why private equity and credit platforms are moving from large, generalist consulting firms to senior-led specialist boutiques.",
    points: [
      "Traditional consulting relies on large layered teams, long discovery phases and deliverables built for breadth, not action.",
      "Specialist boutiques concentrate experience: senior practitioners lead and execute the work on narrowly defined operating problems.",
      "A boutique partner fits best when a platform is scaling faster than its infrastructure or when credit facility, treasury and LP scrutiny are rising.",
    ],
  },
  {
    id: "wp-senior-led-advisory",
    category: "White Papers",
    title: "Senior-Led Advisory in Private Markets",
    date: "January 2026",
    url: INSIGHTS_BASE + "senior-led-advisory-in-private-markets.pdf",
    hosted: true,
    summary:
      "A short paper on the structural shift from traditional consulting models toward senior-led, specialist advisory focused on execution and accountability.",
    points: [
      "Scale, leverage complexity, regulatory scrutiny and LP expectations have raised the bar for operational excellence.",
      "Traditional engagements often fall short on senior involvement, execution accountability and depth in treasury, fund finance and administrator operations.",
      "Key focus areas include treasury governance, liquidity visibility, subscription line and NAV facility administration, vendor oversight and data integrity.",
    ],
  },
  {
    id: "wp-why-continuum",
    category: "White Papers",
    title: "Why Continuum Can Transform Modern Private Markets",
    date: "January 2026",
    url: INSIGHTS_BASE + "why-continuum-can-transform-modern-private-markets.pdf",
    hosted: true,
    summary:
      "Sets out why private markets need a new operating paradigm and how Continuum modernizes treasury, credit facility workflows, accounting infrastructure and technology integration.",
    points: [
      "Market context: scale and speed have outpaced infrastructure, credit facilities are now central to liquidity, and technology and data remain the weakest link.",
      "High-impact advisory areas: treasury modernization, credit facility operating architecture, institutional readiness, and fintech and service provider advisory.",
      "Differentiators include practitioner-led delivery and vendor-neutral recommendations.",
    ],
  },
  {
    id: "uc-fund-admin-transitions",
    category: "Use Cases",
    title: "Fund Administrator Onboarding, Transitions & Consolidation",
    date: "January 2026",
    url: INSIGHTS_BASE + "fund-administrator-onboarding-transitions-consolidation.pdf",
    hosted: true,
    summary:
      "How Continuum acts as the independent execution lead when a manager onboards, changes or consolidates fund administrators.",
    points: [
      "These projects tend to break down when ownership is fragmented, historical data is migrated without rigorous reconciliation, and parallel runs lack control frameworks.",
      "Continuum's approach spans transition governance, operating model and control design, data migration and reconciliation, treasury and credit facility continuity, and administrator oversight.",
      "Typical engagements include first-time onboarding, administrator transitions, multi-administrator consolidations and outsourcing transformations.",
    ],
  },
  {
    id: "uc-global-asset-manager-coo",
    category: "Use Cases",
    title: "Global Asset Manager: COO & Strategic Operations Consulting",
    date: "January 2026",
    url: INSIGHTS_BASE + "global-asset-manager-coo-strategic-operations.pdf",
    hosted: true,
    summary:
      "COO-level operational leadership and strategic consulting for a tier-one global asset manager's alternatives platform, spanning hedge funds and private and liquid credit.",
    points: [
      "The mandate combined hands-on oversight of all non-investment functions with a front-to-back redesign of the operating model.",
      "Work included a profitability and scale analysis, vendor RFPs, administrator consolidation and the launch of new investment vehicles.",
      "Key insight: operational complexity and fragmented vendor models, more than asset scale, drove cost and control burden.",
    ],
  },
  {
    id: "uc-service-platform-assessment",
    category: "Use Cases",
    title: "Independent Operational & Accounting Assessment of a Private Equity Service Platform",
    date: "January 2026",
    url: INSIGHTS_BASE + "private-equity-service-platform-assessment.pdf",
    hosted: true,
    summary:
      "An end-to-end operational and accounting assessment of an outsourced, technology-enabled service provider supporting a large institutional private credit program.",
    points: [
      "The review covered front-to-back workflows, from security master and trade capture through reconciliations, accruals, NAV close and financial reporting support.",
      "Recurring breaks came mainly from delayed or incomplete information from external dependencies, not from asset scale.",
      "Deliverables included a reconciliation and exception analysis, operating-model recommendations, and an automation and control roadmap.",
    ],
  },
  {
    id: "uc-credit-technology-diligence",
    category: "Use Cases",
    title: "Commercial & Operating Diligence of Credit-Technology Platforms",
    date: "January 2026",
    url: INSIGHTS_BASE + "credit-technology-platform-diligence.pdf",
    hosted: true,
    summary:
      "Independent commercial, product and operating-model diligence for a global private equity sponsor on two technology-enabled service providers in the private credit ecosystem.",
    points: [
      "Continuum decomposed end-to-end workflows, including facility onboarding, servicing, covenant testing, valuation and reporting.",
      "The assessment compared pure software and hybrid service models, cost-to-serve, revenue durability and competitive defensibility.",
      "Key insight: operational complexity, not asset volume, drives defensibility in private credit infrastructure.",
    ],
  },
  {
    id: "uc-fintech-platform-advisory",
    category: "Use Cases",
    title: "Advisory to a Start-Up Fintech Outsourced Investment Operations Platform",
    date: "January 2026",
    url: INSIGHTS_BASE + "fintech-outsourced-operations-platform-advisory.pdf",
    hosted: true,
    summary:
      "Advisory support for the design, launch and positioning of a start-up fintech and outsourcing platform serving institutional alternative investment clients.",
    points: [
      "Scope covered the target operating model, the service offering, system architecture and data strategy, dashboards and client portal design, and an AI roadmap.",
      "Key insight: scalability challenges are driven more by data fragmentation and process design than by asset scale.",
      "Deliverables included a service catalog, an architecture and data integration blueprint, and a phased launch timeline.",
    ],
  },
];

/* The document shown in the wide "Featured" card at the top of the Insights page (mock-up only).
   Change this id to feature a different document. */
const FEATURED_INSIGHT_ID = "wp-ai-private-credit";

/** The page address of an insight document: its PDF's file name without ".pdf" */
const insightSlug = (article: InsightArticle) => article.url.split("/").pop()!.replace(/\.pdf$/, "");

/* Homepage engagement cards: real use cases from the Insights library (ids match INSIGHTS). */
const CASE_VIGNETTES = [
  {
    tag: "Private Credit Manager",
    insightId: "uc-private-credit-operating-model",
    title: "Private Credit Operating Model Transformation",
    detail:
      "A six-week discovery assessment of the middle and back office, aimed at accelerating quarterly NAV and investor reporting across more than 20 funds and vehicles.",
  },
  {
    tag: "Global Professional Services Firm",
    insightId: "uc-fund-administration-platform",
    title: "Institutional Fund Administration Platform Transformation",
    detail:
      "Platform architecture, technology vendor RFPs, a daily private credit NAV operating model and complex client onboarding for a new fund administration business.",
  },
  {
    tag: "Global Asset Manager",
    insightId: "uc-global-asset-manager-coo",
    title: "COO & Strategic Operations Consulting",
    detail:
      "Hands-on oversight of all non-investment functions, a front-to-back operating model redesign, administrator consolidation and new fund launches.",
  },
];

/* ==================== REBUILT ORIGINAL CONTINUUM VISUALS ==================== */

/* The Continuum logo, supplied by the Founder. Replace public/logo.png to update it everywhere. */
const LOGO_URL = BASE + "logo.png";
/* The same logo without the word in its centre, for small placements beside the firm name. */
const LOGO_ICON_URL = BASE + "logo-icon.png";

function ContinuumEmblem({ size = 34, inverted = false }: { size?: number; inverted?: boolean }) {
  if (inverted) {
    /* On dark bands: the same hexagon and arrows drawn in white, with the folds dimmer to keep some depth */
    const opacity: Record<string, number> = { band: 1, arrow: 0.92, fold: 0.55 };
    return (
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${LOGO_SIZE} ${LOGO_SIZE}`}
        role="img"
        aria-label="Continuum logo"
        style={{ display: "block", flexShrink: 0 }}
      >
        {LOGO_RIBBONS.flat().map((shape, i) => (
          <path key={i} d={shape.d} fill="#fff" fillOpacity={opacity[shape.kind] ?? 1} />
        ))}
      </svg>
    );
  }
  return (
    <img
      src={LOGO_ICON_URL}
      alt="Continuum logo"
      width={size}
      height={size}
      style={{ display: "block", flexShrink: 0 }}
    />
  );
}

/** Full-bleed Continuum Logo Intro Band over a light backdrop */
function ContinuumIntroOverlay({
  isMobile,
  onComplete,
}: {
  isMobile: boolean;
  onComplete: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 5000);
    // Any click, key press or scroll ends the intro straight away.
    const dismiss = () => onComplete();
    const events = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
    events.forEach((name) => window.addEventListener(name, dismiss, { passive: true }));
    return () => {
      clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, dismiss));
    };
  }, [onComplete]);

  return (
    <div
      className="cas-intro-overlay"
      role="status"
      aria-label="Continuum Alternative Services intro animation"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        /* Solid white, edge to edge: the logo file has a white background, so it shows no edge */
        backgroundColor: BRAND.white,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        paddingLeft: isMobile ? 0 : "clamp(24px, 4vw, 64px)",
        paddingRight: isMobile ? 0 : "clamp(24px, 4vw, 64px)",
        boxSizing: "border-box",
        cursor: "pointer",
      }}
    >
      <style>{`
        /* A redrawn copy of the logo: its three ribbons spiral in and interlock, the arrowheads shoot into place,
           a sheen runs once around the hexagon, then the original artwork fades in over the drawing. */
        @keyframes casIntroRibbon {
          0% { opacity: 0; transform: rotate(var(--spin)) scale(2.3); }
          18% { opacity: 1; }
          72% { opacity: 1; transform: rotate(7deg) scale(0.96); }
          100% { opacity: 1; transform: rotate(0deg) scale(1); }
        }
        @keyframes casIntroArrow {
          0% { opacity: 0; transform: translate(var(--ax), var(--ay)); }
          60% { opacity: 1; transform: translate(calc(var(--ax) * -0.12), calc(var(--ay) * -0.12)); }
          100% { opacity: 1; transform: translate(0, 0); }
        }
        @keyframes casIntroSheen {
          0% { opacity: 0; transform: rotate(-20deg); }
          12% { opacity: 1; }
          88% { opacity: 1; }
          100% { opacity: 0; transform: rotate(350deg); }
        }
        @keyframes casIntroFull {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes casIntroVectorOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
        @keyframes casIntroWordmark {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes casIntroRule {
          from { transform: scaleX(0); opacity: 0; }
          to { transform: scaleX(1); opacity: 1; }
        }
        /* Two-stage exit: the logo panel fades first, then the plain background, so the logo never overlaps page text. */
        @keyframes casIntroBandExit {
          0%, 82% { opacity: 1; }
          93%, 100% { opacity: 0; }
        }
        /* The whole intro fades away over about a second, so the homepage comes up through it */
        @keyframes casIntroExit {
          0%, 82% { opacity: 1; }
          100% { opacity: 0; }
        }
        .cas-intro-overlay { animation: casIntroExit 5s ease-in-out forwards; }
        .cas-intro-band { animation: casIntroBandExit 5s ease-in-out forwards; }
        .cas-intro-mark { position: relative; }
        .cas-intro-vector { position: absolute; inset: 0; overflow: visible; animation: casIntroVectorOut 0.45s ease-in 3.0s forwards; }
        .cas-intro-ribbon {
          opacity: 0; transform-origin: 82px 82px;
          animation: casIntroRibbon 1.9s cubic-bezier(0.22, 0.9, 0.3, 1) forwards;
        }
        .cas-intro-ribbon-1 { --spin: -200deg; animation-delay: 0.1s; }
        .cas-intro-ribbon-2 { --spin: -160deg; animation-delay: 0.4s; }
        .cas-intro-ribbon-3 { --spin: -230deg; animation-delay: 0.7s; }
        .cas-intro-arrow { opacity: 0; animation: casIntroArrow 0.7s cubic-bezier(0.2, 0.9, 0.3, 1) forwards; }
        .cas-intro-ribbon-2 .cas-intro-arrow { --ax: 0px; --ay: -34px; animation-delay: 1.85s; }
        .cas-intro-ribbon-3 .cas-intro-arrow { --ax: 34px; --ay: 18px; animation-delay: 2.1s; }
        .cas-intro-sheen { opacity: 0; transform-origin: 82px 82px; animation: casIntroSheen 0.95s ease-in-out 2.4s forwards; }
        /* The original artwork fades in over the drawing, which brings in the name and the gloss */
        .cas-intro-logo { position: relative; opacity: 0; animation: casIntroFull 0.6s ease-out 2.85s forwards; }
        .cas-intro-rule { transform-origin: center; animation: casIntroRule 0.5s ease-out 3.0s both; }
        .cas-intro-sub { opacity: 0; animation: casIntroWordmark 0.55s ease-out 3.15s forwards; }
        @media (prefers-reduced-motion: reduce) {
          .cas-intro-mark, .cas-intro-rule, .cas-intro-sub {
            animation: none;
            opacity: 1;
          }
          .cas-intro-logo { animation: none; opacity: 1; }
          .cas-intro-vector { display: none; }
        }
      `}</style>

      <div
        className="cas-intro-band"
        style={{
          width: "100%",
          /* Match the page content column (innerStyle), not the full screen */
          maxWidth: isMobile ? "none" : "calc(1320px - 2 * clamp(24px, 4vw, 64px))",
          padding: isMobile ? "44px 20px" : "64px clamp(24px, 4vw, 64px)",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          className="cas-intro-mark"
          style={{
            width: isMobile ? 176 : 216,
            height: isMobile ? 176 : 216,
            marginBottom: "14px",
          }}
        >
          <img
            className="cas-intro-logo"
            src={LOGO_URL}
            alt=""
            width={isMobile ? 176 : 216}
            height={isMobile ? 176 : 216}
            style={{ display: "block" }}
          />
          <svg
            className="cas-intro-vector"
            viewBox={`0 0 ${LOGO_SIZE} ${LOGO_SIZE}`}
            width="100%"
            height="100%"
            aria-hidden="true"
          >
            <defs>
              {LOGO_RIBBONS.flat().map((shape, i) => (
                <linearGradient
                  key={i}
                  id={`cas-logo-grad-${i}`}
                  gradientUnits="userSpaceOnUse"
                  x1={shape.x1}
                  y1={shape.y1}
                  x2={shape.x2}
                  y2={shape.y2}
                >
                  {shape.stops.map(([offset, colour]) => (
                    <stop key={offset} offset={offset} stopColor={colour} />
                  ))}
                </linearGradient>
              ))}
              <clipPath id="cas-logo-clip">
                {LOGO_RIBBONS.flat().map((shape, i) => (
                  <path key={i} d={shape.d} />
                ))}
              </clipPath>
              <linearGradient id="cas-logo-sheen" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>
            {LOGO_RIBBONS.map((ribbon, r) => {
              const before = LOGO_RIBBONS.slice(0, r).reduce((n, shapes) => n + shapes.length, 0);
              return (
                <g key={r} className={`cas-intro-ribbon cas-intro-ribbon-${r + 1}`}>
                  {ribbon.map((shape, i) => (
                    <path
                      key={i}
                      className={shape.kind === "arrow" && r > 0 ? "cas-intro-arrow" : undefined}
                      d={shape.d}
                      fill={`url(#cas-logo-grad-${before + i})`}
                    />
                  ))}
                </g>
              );
            })}
            <g clipPath="url(#cas-logo-clip)">
              <path className="cas-intro-sheen" d="M82 82 L66 -40 L98 -40 Z" fill="url(#cas-logo-sheen)" />
            </g>
          </svg>
        </div>

        <div
          className="cas-intro-rule"
          style={{
            width: "96px",
            height: "1.5px",
            backgroundColor: BRAND.blue,
            margin: "12px 0",
          }}
        />

        <div
          className="cas-intro-sub"
          style={{
            fontSize: isMobile ? "14px" : "17px",
            fontWeight: 600,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            color: BRAND.navy,
            textAlign: "center",
          }}
        >
          Alternative Services
        </div>
      </div>
    </div>
  );
}

/** Real cropped headshot with automatic fallback to crisp monogram portrait frame */
function PrincipalAvatar({ member, size = 56 }: { member: TeamMember; size?: number }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed || !member.photoUrl) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        role="img"
        aria-label={`Portrait fallback for ${member.name}`}
        style={{ borderRadius: "5px", flexShrink: 0, display: "block" }}
      >
        <rect width="64" height="64" fill={BRAND.navy} />
        <rect x="0" y="0" width="64" height="6" fill={member.accent} />
        <text
          x="32"
          y="39"
          textAnchor="middle"
          fill={BRAND.white}
          fontSize="18"
          fontFamily={SERIF}
          fontWeight="700"
        >
          {member.initials}
        </text>
      </svg>
    );
  }

  return (
    <img
      src={member.photoUrl}
      alt={member.name}
      onError={() => setImgFailed(true)}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        objectFit: "cover",
        objectPosition: "center top",
        borderRadius: "5px",
        border: `1px solid ${BRAND.borderStrong}`,
        backgroundColor: BRAND.navy,
        display: "block",
        flexShrink: 0,
      }}
    />
  );
}

/** Interactive Four-Pillar Diagram — Exclusively on the Home Hero */
function FourPillarsVisual({
  activePillar,
  onSelectPillar,
}: {
  activePillar: PillarKey;
  onSelectPillar: (p: PillarKey) => void;
}) {
  const nodes: { key: PillarKey; cx: number; cy: number; lines: string[] }[] = [
    { key: "data", cx: 210, cy: 62, lines: ["DATA"] },
    { key: "processes", cx: 351, cy: 164, lines: ["PROCESSES"] },
    { key: "technology", cx: 297, cy: 330, lines: ["TECHNOLOGY"] },
    { key: "providers", cx: 123, cy: 330, lines: ["SERVICE", "PROVIDERS"] },
    { key: "people", cx: 69, cy: 164, lines: ["PEOPLE"] },
  ];

  const activeData = FOUR_PILLARS[activePillar];

  return (
    <div
      style={{
        backgroundColor: "transparent",
        border: "none",
        borderRadius: "6px",
        padding: 0,
      }}
    >
      <div
        style={{
          fontSize: OPEN_LAYOUT ? "13px" : "11.5px",
          color: BRAND.muted,
          textAlign: OPEN_LAYOUT ? "center" : "left",
          marginBottom: "6px",
        }}
      >
        Click nodes to inspect
      </div>
      <svg
        viewBox="0 0 420 424"
        role="img"
        aria-label="Interactive diagram: Data, Processes, Technology, Service Providers and People around a connected operating hub"
        style={{ width: "100%", maxWidth: "350px", height: "auto", display: "block", margin: "0 auto" }}
      >
        <circle
          cx="210"
          cy="210"
          r="150"
          fill="none"
          stroke={BRAND.blueMid}
          strokeWidth="1.2"
          strokeDasharray="5 4"
          opacity="0.7"
        />
        {[
          [298, 89],
          [353, 256],
          [210, 360],
          [67, 256],
          [122, 89],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="5.5" fill={BRAND.blue} />
        ))}
        <circle
          cx="210"
          cy="210"
          r="128"
          fill="none"
          stroke="#475569"
          strokeWidth="5"
          opacity="0.75"
        />
        <circle cx="210" cy="210" r="88" fill={BRAND.navyDeep} stroke={BRAND.white} strokeWidth="5" />
        <g stroke={BRAND.blueMid} strokeWidth="1" opacity="0.55">
          <line x1="150" y1="196" x2="188" y2="168" />
          <line x1="188" y1="168" x2="236" y2="164" />
          <line x1="236" y1="164" x2="270" y2="198" />
          <line x1="150" y1="196" x2="210" y2="214" />
          <line x1="188" y1="168" x2="210" y2="214" />
          <line x1="236" y1="164" x2="210" y2="214" />
          <line x1="270" y1="198" x2="210" y2="214" />
          <line x1="164" y1="242" x2="210" y2="214" />
          <line x1="254" y1="246" x2="210" y2="214" />
          <line x1="164" y1="242" x2="208" y2="264" />
          <line x1="208" y1="264" x2="254" y2="246" />
          <line x1="150" y1="196" x2="164" y2="242" />
          <line x1="270" y1="198" x2="254" y2="246" />
        </g>
        <g stroke={BRAND.amber} strokeWidth="1.2" opacity="0.85">
          <line x1="188" y1="168" x2="210" y2="214" />
          <line x1="210" y1="214" x2="254" y2="246" />
          <line x1="210" y1="214" x2="236" y2="164" />
        </g>
        {[
          [150, 196, BRAND.blueLight, 3],
          [188, 168, BRAND.amberLight, 3.5],
          [236, 164, BRAND.amberLight, 3.5],
          [270, 198, BRAND.blueLight, 3],
          [164, 242, BRAND.blueLight, 3],
          [208, 264, BRAND.blueLight, 3],
          [254, 246, BRAND.amberLight, 3.5],
        ].map(([cx, cy, fill, r], i) => (
          <circle key={i} cx={Number(cx)} cy={Number(cy)} r={Number(r)} fill={String(fill)} />
        ))}
        <circle cx="210" cy="214" r="10" fill={BRAND.amber} opacity="0.3" />
        <circle
          cx="210"
          cy="214"
          r="5.5"
          fill={BRAND.amberLight}
          stroke={BRAND.amber}
          strokeWidth="1.5"
        />
        <text
          x="210"
          y="148"
          textAnchor="middle"
          fill={BRAND.blueLight}
          fontSize="8.5"
          fontFamily={SANS}
          fontWeight="700"
          letterSpacing="1.4"
        >
          OPERATING HUB
        </text>

        {nodes.map((node) => {
          const isSelected = activePillar === node.key;
          return (
            <g
              key={node.key}
              onClick={() => onSelectPillar(node.key)}
              {...pressable(() => onSelectPillar(node.key))}
              aria-label={`Show ${FOUR_PILLARS[node.key].label}`}
              style={{ cursor: "pointer" }}
            >
              <circle
                cx={node.cx}
                cy={node.cy}
                r="52"
                fill={isSelected ? BRAND.navy : BRAND.white}
                stroke={isSelected ? BRAND.navy : BRAND.blueMid}
                strokeWidth={isSelected ? "2.4" : "1.5"}
              />
              <g
                transform={`translate(${node.cx - 12}, ${node.cy - (node.lines.length > 1 ? 34 : 28)})`}
                fill="none"
                stroke={isSelected ? BRAND.blueLight : BRAND.navy}
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {node.key === "data" && (
                  <>
                    <ellipse cx="12" cy="5.5" rx="7" ry="2.8" />
                    <path d="M5 5.5v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-6" />
                    <path d="M5 11.5v5.5c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-5.5" />
                  </>
                )}
                {node.key === "processes" && (
                  <>
                    <circle cx="12" cy="12" r="3.4" />
                    <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" />
                  </>
                )}
                {node.key === "technology" && (
                  <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.2 1.4 1.3 2.4h5c.1-1 .6-1.8 1.3-2.4A6 6 0 0 0 12 3z" />
                )}
                {node.key === "providers" && (
                  <>
                    <rect x="3.5" y="8" width="17" height="11.5" rx="1.8" />
                    <path d="M9 8V6.2c0-.9.7-1.7 1.7-1.7h2.6c1 0 1.7.8 1.7 1.7V8M3.5 13h17M12 12v2.2" />
                  </>
                )}
                {node.key === "people" && (
                  <>
                    <circle cx="12" cy="8" r="3" />
                    <path d="M6.5 18.5c.4-2.8 2.6-4.5 5.5-4.5s5.1 1.7 5.5 4.5" />
                    <circle cx="5.5" cy="10.5" r="2" />
                    <circle cx="18.5" cy="10.5" r="2" />
                  </>
                )}
              </g>
              {node.lines.map((line, k) => (
                <text
                  key={line}
                  x={node.cx}
                  y={node.cy + (node.lines.length > 1 ? 6 : 14) + k * 12.5}
                  textAnchor="middle"
                  fill={isSelected ? BRAND.white : BRAND.navy}
                  fontSize={node.lines.length > 1 ? "9.5" : "10.5"}
                  fontFamily={SANS}
                  fontWeight="700"
                  letterSpacing="0.8"
                >
                  {line}
                </text>
              ))}
              <rect
                x={node.cx - 14}
                y={node.cy + (node.lines.length > 1 ? 26 : 22)}
                width="28"
                height="2.5"
                rx="1"
                fill={isSelected ? BRAND.blueLight : BRAND.blue}
              />
            </g>
          );
        })}
      </svg>

      <div
        style={{
          marginTop: "12px",
          backgroundColor: BRAND.white,
          border: `1px solid ${BRAND.border}`,
          borderLeft: `3px solid ${BRAND.blue}`,
          borderRadius: OPEN_LAYOUT ? "12px" : "4px",
          padding: OPEN_LAYOUT ? "16px 20px" : "12px 14px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "8px",
            marginBottom: "4px",
          }}
        >
          <span
            style={{
              fontSize: "11px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: BRAND.blue,
            }}
          >
            {activeData.caption ?? `${activeData.label} Pillar`} · {activeData.headline}
          </span>
        </div>
        <p style={{ fontSize: OPEN_LAYOUT ? "15px" : "12.5px", lineHeight: 1.55, color: BRAND.ink, margin: 0 }}>
          {activeData.detail}
        </p>
      </div>
    </div>
  );
}

/** Dedicated Governed AI & Automation Workflow Schematic for Advisory Services -> Automation & AI */
/* The technology cycle as text, for small screens where the diagram is too small to read. */
const TECH_CYCLE: [string, string][] = [
  ["DECIDE", "Smarter decisions with AI insights"],
  ["INTEGRATE", "Unify systems and data"],
  ["ACT", "Automate and execute with confidence"],
  ["MEASURE", "Monitor, learn, and continuously improve"],
];

function TechLoopVisual() {
  const steps = [
    { x: 260, y: 40, title: "DECIDE", sub: ["Smarter decisions", "with AI insights"] },
    { x: 436, y: 126, title: "ACT", sub: ["Automate & execute", "with confidence"] },
    { x: 260, y: 212, title: "MEASURE", sub: ["Monitor, learn, and", "continuously improve"] },
    { x: 84, y: 126, title: "INTEGRATE", sub: ["Unify systems", "and data"] },
  ];
  return (
    <div
      style={{
        backgroundColor: BRAND.white,
        border: `1px solid ${BRAND.border}`,
        borderRadius: "6px",
        padding: "16px",
        marginBottom: "20px",
      }}
    >
      <div
        style={{
          fontSize: "10.5px",
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: BRAND.blue,
          marginBottom: "8px",
        }}
      >
        Connected Technology Cycle
      </div>
      <svg
        viewBox="0 0 520 252"
        role="img"
        aria-label="Technology intelligence loop: Integrate, Decide, Act, Measure"
        style={{ width: "100%", height: "auto", display: "block" }}
      >
        <ellipse
          cx="260"
          cy="126"
          rx="145"
          ry="80"
          fill="none"
          stroke={BRAND.blueMid}
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <circle cx="260" cy="126" r="36" fill={BRAND.navy} />
        <circle cx="260" cy="126" r="30" fill="none" stroke={BRAND.blueLight} strokeWidth="1.2" />
        <text
          x="260"
          y="123"
          textAnchor="middle"
          fill={BRAND.white}
          fontSize="11"
          fontFamily={SERIF}
          fontWeight="700"
        >
          DATA &amp;
        </text>
        <text
          x="260"
          y="138"
          textAnchor="middle"
          fill={BRAND.blueLight}
          fontSize="11"
          fontFamily={SANS}
          fontWeight="700"
        >
          AI CORE
        </text>
        {steps.map((s) => (
          <g key={s.title} transform={`translate(${s.x}, ${s.y})`}>
            <rect
              x="-78"
              y="-31"
              width="156"
              height="62"
              rx="4"
              fill={BRAND.grayBg}
              stroke={BRAND.navy}
              strokeWidth="1.2"
            />
            <text
              x="0"
              y="-11"
              textAnchor="middle"
              fill={BRAND.navy}
              fontSize="11"
              fontFamily={SANS}
              fontWeight="700"
              letterSpacing="0.8"
            >
              {s.title}
            </text>
            {s.sub.map((line, idx) => (
              <text
                key={line}
                x="0"
                y={6 + idx * 13}
                textAnchor="middle"
                fill={BRAND.muted}
                fontSize="9.5"
                fontFamily={SANS}
              >
                {line}
              </text>
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}

function CapabilityIcon({ id }: { id: string }) {
  const stroke = BRAND.blue;
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.6">
      {id === "operating-model" && (
        <>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="8.5" y="14" width="7" height="7" rx="1" />
          <path d="M6.5 10v2h11v-2M12 12v2" />
        </>
      )}
      {id === "fund-accounting" && (
        <>
          <rect x="4" y="3" width="16" height="18" rx="1.5" />
          <line x1="8" y1="8" x2="16" y2="8" />
          <line x1="8" y1="12" x2="16" y2="12" />
          <line x1="8" y1="16" x2="12" y2="16" />
        </>
      )}
      {id === "treasury" && (
        <path d="M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M3 18h18M12 3l9 5H3l9-5z" />
      )}
      {id === "technology-data" && (
        <>
          <ellipse cx="12" cy="6" rx="7" ry="2.8" />
          <path d="M5 6v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6" />
          <path d="M5 12v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-6" />
        </>
      )}
      {id === "fund-admin" && (
        <>
          <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
          <path d="M9 12l2 2 4-4" />
        </>
      )}
      {id === "ai-automation" && (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
        </>
      )}
      {id === "investment-diligence" && (
        <>
          <circle cx="11" cy="11" r="6" />
          <path d="M20 20l-4.2-4.2M9 11l1.5 1.5L13.5 9.5" />
        </>
      )}
      {id === "specialty-finance" && (
        <>
          <rect x="3" y="5" width="18" height="14" rx="1.5" />
          <path d="M3 10h18M7 15h4M15 15h2" />
        </>
      )}
    </svg>
  );
}

function PartnerEcosystemVisual() {
  /* Modelled on the graphic on the current site's Strategic Partners page:
     the Continuum logo at the centre, the seven partner categories around it. */
  const nodes: { lines: string[]; dark: boolean; icon: string }[] = [
    { lines: ["Liquidity,", "Treasury &", "Financing Platforms"], dark: true, icon: "db" },
    { lines: ["Margin, Collateral", "& Capital", "Efficiency"], dark: false, icon: "chart" },
    { lines: ["Fund/Investor", "Data & Analytics", "Providers"], dark: true, icon: "panel" },
    { lines: ["Credit, Collateral &", "Portfolio", "Monitoring"], dark: false, icon: "shield" },
    { lines: ["Accounting, G/L,", "Partnership Accounting", "& Loan Management", "Systems"], dark: false, icon: "ledger" },
    { lines: ["Data Aggregation", "& Intelligence", "Layer"], dark: true, icon: "nodes" },
    { lines: ["Specialist", "Operating", "Advisors"], dark: false, icon: "person" },
  ];
  const CX = 372;
  const CY = 366;
  const RING = 262;
  const R = 82;
  const HUB = 112;
  const pale = "#EAF2FC";

  const icon = (kind: string, stroke: string) => {
    const p = { fill: "none", stroke, strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
    switch (kind) {
      case "db":
        return (
          <g {...p}>
            <ellipse cx="0" cy="-8" rx="11" ry="4.5" />
            <path d="M-11 -8v16c0 2.5 4.9 4.5 11 4.5s11-2 11-4.5v-16" />
            <path d="M-11 -2.5c0 2.5 4.9 4.5 11 4.5s11-2 11-4.5M-11 3c0 2.5 4.9 4.5 11 4.5s11-2 11-4.5" />
          </g>
        );
      case "chart":
        return (
          <g {...p}>
            <path d="M-11 12v-7M-3.5 12v-11M4 12v-9M11.5 12v-15" strokeWidth="3.4" />
            <path d="M-12 -4l7-6 6 4 10-8M6 -14h5v5" />
          </g>
        );
      case "panel":
        return (
          <g {...p}>
            <rect x="-12" y="-11" width="24" height="22" rx="2" />
            <path d="M-12 -5h24M-6 6v-4M0 6v-7M6 6v-5" />
          </g>
        );
      case "shield":
        return (
          <g {...p}>
            <path d="M0 -13l11 4v8c0 7-4.6 11.5-11 14-6.4-2.5-11-7-11-14v-8z" />
            <path d="M-4.5 0l3.5 3.5 6-7" />
          </g>
        );
      case "ledger":
        return (
          <g {...p}>
            <rect x="-13" y="-11" width="26" height="22" rx="2" />
            <path d="M-13 -4h26M-13 3.5h26M0 -11v22M-8.5 -7.5h4M-8.5 0h4M-8.5 7h4M4.5 -7.5h4M4.5 0h4M4.5 7h4" />
          </g>
        );
      case "nodes":
        return (
          <g {...p}>
            <circle cx="0" cy="-9" r="3.6" />
            <circle cx="-10" cy="8" r="3.6" />
            <circle cx="10" cy="8" r="3.6" />
            <path d="M0 -5.4v6M0 0.6l-7.6 5M0 0.6l7.6 5" />
          </g>
        );
      default:
        return (
          <g {...p}>
            <circle cx="0" cy="-6" r="6" />
            <path d="M-12 12c0-6.5 5.4-10 12-10s12 3.5 12 10z" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 744 724"
      role="img"
      aria-label="The Continuum logo at the centre of seven partner categories: liquidity, treasury and financing platforms; margin, collateral and capital efficiency; fund and investor data and analytics providers; credit, collateral and portfolio monitoring; accounting, general ledger, partnership accounting and loan management systems; data aggregation and intelligence layer; and specialist operating advisors."
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      {/* hub */}
      <circle cx={CX} cy={CY} r={HUB + 16} fill="#F3F8FE" stroke="#D5E5F8" strokeWidth="1" />
      <circle cx={CX} cy={CY} r={HUB + 6} fill="none" stroke="#5B9BE6" strokeWidth="1.6" />
      <circle cx={CX} cy={CY} r={HUB} fill={BRAND.white} />
      <image href={LOGO_URL} x={CX - 92} y={CY - 92} width="184" height="184" />
      {/* connectors: a line from the hub to each category, with a dot where it meets the circle */}
      {nodes.map((n, i) => {
        const a = (-90 + (i * 360) / nodes.length) * (Math.PI / 180);
        const x1 = CX + Math.cos(a) * (HUB + 16);
        const y1 = CY + Math.sin(a) * (HUB + 16);
        const x2 = CX + Math.cos(a) * (RING - R - 5);
        const y2 = CY + Math.sin(a) * (RING - R - 5);
        const xd = CX + Math.cos(a) * (RING - R - 16);
        const yd = CY + Math.sin(a) * (RING - R - 16);
        return (
          <g key={n.lines.join(" ")}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#5B9BE6" strokeWidth="2" />
            <circle cx={xd} cy={yd} r="4.5" fill="#2F7BDD" stroke={BRAND.white} strokeWidth="1.5" />
          </g>
        );
      })}
      {/* categories */}
      {nodes.map((n, i) => {
        const a = (-90 + (i * 360) / nodes.length) * (Math.PI / 180);
        const x = CX + Math.cos(a) * RING;
        const y = CY + Math.sin(a) * RING;
        const ink = n.dark ? BRAND.white : BRAND.navy;
        const first = n.lines.length === 4 ? -6 : 4;
        return (
          <g key={n.lines.join(" ")} transform={`translate(${x}, ${y})`}>
            <circle r={R + 5} fill={n.dark ? "#DCE8F8" : "#F3F8FE"} />
            <circle r={R} fill={n.dark ? BRAND.navy : pale} stroke={n.dark ? BRAND.navy : "#D5E5F8"} strokeWidth="1" />
            <g transform={`translate(0, ${n.lines.length === 4 ? -44 : -36})`}>{icon(n.icon, n.dark ? BRAND.white : BRAND.blue)}</g>
            {n.lines.map((line, k) => (
              <text
                key={line}
                x="0"
                y={first + k * 16.5}
                textAnchor="middle"
                fill={ink}
                fontSize="13.5"
                fontFamily={SERIF}
                fontWeight="500"
              >
                {line}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/* Privacy Policy and Terms of Use, written to match what this site actually does. Update LEGAL_REVISED whenever either changes. */
const LEGAL_REVISED = "December 17, 2026";
interface LegalSection {
  heading: string;
  paragraphs: string[];
}

const LEGAL_PAGES: Record<"privacy" | "terms", { title: string; intro: string; sections: LegalSection[] }> = {
  privacy: {
    title: "Privacy Policy",
    intro: "How Continuum Alternative Services LLC handles information collected through this website.",
    sections: [
  {
    "heading": "Who we are",
    "paragraphs": [
      "This website is operated by Continuum Alternative Services LLC (\"Continuum\", \"we\", \"us\"), based in New York, NY. This policy explains what information we collect through this website, how we use it, and the choices you have.",
      "If you have a question about this policy or about your information, email us at info@continuumaltservices.com."
    ]
  },
  {
    "heading": "Information we collect",
    "paragraphs": [
      "Information you send us. When you use the contact form or email us, we receive the details you provide: your name, email address, firm, the topic you select and the content of your message. Contact form messages are delivered to us by a form service, Web3Forms.",
      "Information collected automatically. Like most websites, the company that hosts this site keeps standard server logs. These can include your IP address, browser type, the pages requested and the date and time of each request.",
      "Analytics. This site is hosted on Wix, and we use Wix's built-in visitor analytics to understand how the site is used. It records information such as the pages viewed, the website that referred you, your approximate location (country or city, derived from your IP address), your device and browser type, and the date and length of your visit. We see this information as statistics and do not use it to identify individual visitors.",
      "Fonts. This site loads its typefaces from Google Fonts. To deliver them, your browser contacts Google's servers, and Google receives your IP address.",
      "Cookies. Wix places cookies on your device to keep the site secure and to make it work properly. Cookies that measure visits for the analytics described above are set only if you accept them. This site does not use advertising cookies and does not track you across other websites.",
      "Your cookie choices. When you first visit, a consent banner asks whether you accept non-essential cookies. You can accept or decline, and you can change your choice at any time. The banner is provided by Usercentrics, which records your choice so that we can honour it. You can also block or delete cookies in your browser settings; the site will still work, although some features may not."
    ]
  },
  {
    "heading": "How we use information",
    "paragraphs": [
      "We use the information described above to respond to your enquiry, to assess whether and how we can help, to operate and secure the website, and to meet our legal and regulatory obligations.",
      "We do not sell personal information, and we do not share it with third parties for their advertising."
    ]
  },
  {
    "heading": "How we share information",
    "paragraphs": [
      "We share information only where needed: with service providers that host the website and provide its analytics (Wix), that manage cookie consent (Usercentrics), that deliver contact form messages (Web3Forms) and that provide our email and business systems; with our professional advisers; where the law requires it or to protect our rights; and with a successor if our business is reorganised or sold.",
      "Service providers may use the information only to provide their services to us."
    ]
  },
  {
    "heading": "How long we keep it",
    "paragraphs": [
      "We keep enquiry correspondence for as long as needed to respond and to maintain appropriate business records, and for any longer period the law requires. We then delete it or make it anonymous."
    ]
  },
  {
    "heading": "Security",
    "paragraphs": [
      "We take reasonable steps to protect the information we hold. No method of sending or storing information is completely secure, so please do not send confidential, proprietary or material non-public information through this website or by unencrypted email."
    ]
  },
  {
    "heading": "Your choices",
    "paragraphs": [
      "You can ask us for a copy of the personal information we hold about you, ask us to correct it, or ask us to delete it, by emailing info@continuumaltservices.com. We may need to confirm your identity before acting on a request.",
      "Depending on where you live, you may have additional rights under local privacy law. We will respond to requests as that law requires."
    ]
  },
  {
    "heading": "Children",
    "paragraphs": [
      "This website is intended for business and professional audiences. It is not directed to children, and we do not knowingly collect personal information from anyone under 18."
    ]
  },
  {
    "heading": "Links to other websites",
    "paragraphs": [
      "This website links to other sites, such as LinkedIn. We are not responsible for the content or privacy practices of websites we do not operate."
    ]
  },
  {
    "heading": "Visitors from outside the United States",
    "paragraphs": [
      "We operate from the United States. If you use this website from another country, your information will be processed in the United States, where data protection laws may differ from those where you live."
    ]
  },
  {
    "heading": "Changes to this policy",
    "paragraphs": [
      "We may update this policy from time to time. The date at the top of the page shows when it was last revised."
    ]
  },
  {
    "heading": "Contact",
    "paragraphs": [
      "Questions or requests about this policy can be sent to info@continuumaltservices.com."
    ]
  }
],
  },
  terms: {
    title: "Terms of Use",
    intro: "The terms that apply when you use this website.",
    sections: [
  {
    "heading": "Agreement to these terms",
    "paragraphs": [
      "These terms govern your use of this website, which is operated by Continuum Alternative Services LLC (\"Continuum\", \"we\", \"us\"). By using the website you agree to them. If you do not agree, please do not use the website."
    ]
  },
  {
    "heading": "What this website is for",
    "paragraphs": [
      "This website provides general information about Continuum and the advisory services we offer to private markets firms. Its content may change without notice and may not be complete or current."
    ]
  },
  {
    "heading": "No advice and no offer",
    "paragraphs": [
      "Nothing on this website is investment, legal, tax, accounting or other professional advice, and you should not rely on it as such.",
      "Nothing on this website is an offer to sell, or a solicitation of an offer to buy, any security, fund interest or other financial product.",
      "Using this website, or sending us an enquiry through it, does not create a client, advisory or other professional relationship with Continuum. Any engagement is governed only by a separate written agreement signed by Continuum."
    ]
  },
  {
    "heading": "White papers and use cases",
    "paragraphs": [
      "The white papers and use cases in the Insights section are provided for general information. Use cases describe representative engagements in general terms.",
      "Past results do not guarantee future outcomes. Every engagement depends on its own facts and circumstances."
    ]
  },
  {
    "heading": "Ownership of content",
    "paragraphs": [
      "The text, graphics, documents, logos and other content on this website belong to Continuum or its licensors and are protected by intellectual property laws.",
      "You may view, download and print content for your own internal, non-commercial reference. You may not republish, sell or modify it, or remove any notices from it, without our written permission."
    ]
  },
  {
    "heading": "Acceptable use",
    "paragraphs": [
      "You agree not to use this website unlawfully, to attempt to gain unauthorised access to it or to the systems that support it, to interfere with its operation, or to copy its content by automated means without our permission."
    ]
  },
  {
    "heading": "Information you send us",
    "paragraphs": [
      "Please do not send confidential, proprietary or material non-public information through this website. Unless we have agreed otherwise in writing, we are not obliged to treat information you send us through the website as confidential.",
      "Our Privacy Policy explains how we handle personal information."
    ]
  },
  {
    "heading": "Links to other websites",
    "paragraphs": [
      "This website may link to websites operated by others. We do not control those websites and are not responsible for their content or practices."
    ]
  },
  {
    "heading": "Disclaimers",
    "paragraphs": [
      "This website and its content are provided \"as is\" and \"as available\". To the fullest extent the law allows, Continuum makes no warranties of any kind, express or implied, about the website or its content, including warranties of accuracy, completeness, merchantability, fitness for a particular purpose and non-infringement."
    ]
  },
  {
    "heading": "Limitation of liability",
    "paragraphs": [
      "To the fullest extent the law allows, Continuum and its members, officers, employees and advisors will not be liable for any indirect, incidental, special, consequential or punitive damages, or for any loss of profits or data, arising from your use of, or inability to use, this website or its content."
    ]
  },
  {
    "heading": "Governing law",
    "paragraphs": [
      "These terms are governed by the laws of the State of New York, without regard to its conflict of law rules. Any dispute relating to this website will be brought in the state or federal courts located in New York County, New York."
    ]
  },
  {
    "heading": "Changes to these terms",
    "paragraphs": [
      "We may update these terms from time to time. The date at the top of the page shows when they were last revised. Continuing to use the website after a change means you accept the updated terms."
    ]
  },
  {
    "heading": "Contact",
    "paragraphs": [
      "Questions about these terms can be sent to info@continuumaltservices.com."
    ]
  }
],
  },
};

export default function ContinuumRedesignMockup() {
  const [page, setPage] = useState<PageId>(() => readLocation().page);
  // The insight document open as its own page ("" on the Insights list); mock-up only
  const [articleSlug, setArticleSlug] = useState<string>(() => readLocation().articleSlug ?? "");
  const [insightDocs, setInsightDocs] = useState<Record<string, InsightDoc> | null>(null);
  useEffect(() => {
    if (articleSlug && !insightDocs && loadInsightDocs) loadInsightDocs().then(setInsightDocs);
  }, [articleSlug, insightDocs]);
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    // Play the intro on each arrival at the site, but not when the page is simply reloaded.
    try {
      const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
      return entry?.type !== "reload";
    } catch {
      return true;
    }
  });
  const [introKey, setIntroKey] = useState<number>(0);
  const hideIntro = useCallback(() => setShowIntro(false), []);
  // Coming back with the browser's Back button can restore the page without reloading it; play the intro then too.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setIntroKey((k) => k + 1);
        setShowIntro(true);
      }
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    () => readLocation().serviceId ?? SERVICES[0].id,
  );
  const [selectedMemberIdx, setSelectedMemberIdx] = useState<number>(0);
  const [activePillar, setActivePillar] = useState<PillarKey>("data");
  const [insightFilter, setInsightFilter] = useState<InsightCategory>("All");
  const [selectedInsightId, setSelectedInsightId] = useState<string>(OPEN_LAYOUT ? "" : INSIGHTS[0].id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formFirm, setFormFirm] = useState("");
  const [formTopic, setFormTopic] = useState(SERVICES[0].title);
  const [formMessage, setFormMessage] = useState("");
  const [formTrap, setFormTrap] = useState("");
  const [formSending, setFormSending] = useState(false);
  const [formError, setFormError] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Small screens always get the mobile layout; the preview toggle is only for wider screens.
  const [narrowScreen, setNarrowScreen] = useState<boolean>(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 760px)").matches,
  );
  useEffect(() => {
    const query = window.matchMedia("(max-width: 760px)");
    const update = () => setNarrowScreen(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const isMobile = narrowScreen || viewport === "mobile";
  // The framed phone preview is only for viewing the phone layout on a wide screen
  const framedPreview = !narrowScreen && viewport === "mobile";

  // Tablets in portrait keep the desktop page layout but use the compact menu, because the full menu does not fit.
  const [mediumScreen, setMediumScreen] = useState<boolean>(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 1000px)").matches,
  );
  useEffect(() => {
    const query = window.matchMedia("(max-width: 1000px)");
    const update = () => setMediumScreen(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const compactNav = isMobile || mediumScreen;
  // Version 2 keeps the header in view; not inside the desktop phone-preview frame, which clips it
  const stickyHeader = OPEN_LAYOUT && !framedPreview;
  const headerHeight = isMobile ? 75 : 87;

  const navigate = (next: PageId, serviceId?: string) => {
    setPage(next);
    setArticleSlug("");
    if (serviceId) setSelectedServiceId(serviceId);
    setMobileMenuOpen(false);
    const target = pathFor(next, serviceId);
    if (target !== window.location.pathname) window.history.pushState(null, "", target);
    setAddressTick((n) => n + 1);
    // Start each page at the top, as a normal page change would
    window.scrollTo(0, 0);
  };

  // Opens an insight document as its own page (mock-up only)
  const openArticle = (slug: string) => {
    setPage("insights");
    setArticleSlug(slug);
    setMobileMenuOpen(false);
    const target = pathFor("insights", undefined, slug);
    if (target !== window.location.pathname) window.history.pushState(null, "", target);
    setAddressTick((n) => n + 1);
    window.scrollTo(0, 0);
  };

  // Counts address changes, so the tab title is refreshed even when the page and service stay the same
  const [addressTick, setAddressTick] = useState(0);

  // Choosing a service in the Advisory Services list changes the address without jumping to the top
  const selectService = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    const target = pathFor("services", serviceId);
    if (target !== window.location.pathname) window.history.pushState(null, "", target);
    setAddressTick((n) => n + 1);
  };

  // Back and Forward buttons, and links opened directly, show the page for the address
  useEffect(() => {
    const onPopState = () => {
      const here = readLocation();
      setPage(here.page);
      setArticleSlug(here.articleSlug ?? "");
      if (here.serviceId) setSelectedServiceId(here.serviceId);
      setMobileMenuOpen(false);
      setAddressTick((n) => n + 1);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Version 2 Insights is a grid: when arriving with a document selected, bring its card into view
  useEffect(() => {
    if (!OPEN_LAYOUT || page !== "insights" || !selectedInsightId) return;
    const timer = setTimeout(() => {
      document.getElementById(`cas-insight-${selectedInsightId}`)?.scrollIntoView({ block: "center" });
    }, 60);
    return () => clearTimeout(timer);
    // only when the page changes, not each time a card is opened
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  // The browser tab shows the current page's title (the mock-up keeps its own fixed title)
  useEffect(() => {
    if (IS_MOCKUP) return;
    const onServicePage = page === "services" && window.location.pathname !== pathFor("services");
    document.title = onServicePage
      ? `Continuum | ${SERVICE_ROUTES[selectedServiceId]?.title ?? "Advisory Services"}`
      : PAGE_ROUTES[page].title;
  }, [page, selectedServiceId, addressTick]);

  const replayIntro = () => {
    setPage("home");
    if (window.location.pathname !== pathFor("home")) window.history.pushState(null, "", pathFor("home"));
    setMobileMenuOpen(false);
    setIntroKey((k) => k + 1);
    setShowIntro(true);
  };

  const containerStyle: CSSProperties = {
    fontFamily: SANS,
    color: BRAND.ink,
    backgroundColor: framedPreview ? BRAND.grayMid : BRAND.white,
    minHeight: "100%",
    width: "100%",
    padding: framedPreview ? "16px" : 0,
    boxSizing: "border-box",
  };

  const frameStyle: CSSProperties = framedPreview
    ? {
        maxWidth: "410px",
        margin: "0 auto",
        backgroundColor: BRAND.white,
        border: `1px solid ${BRAND.borderStrong}`,
        borderRadius: "6px",
        overflow: "hidden",
        position: "relative",
        minHeight: "620px",
      }
    : {
        width: "100%",
        backgroundColor: BRAND.white,
        position: "relative",
        minHeight: "620px",
      };

  const innerStyle: CSSProperties = isMobile
    ? {
        width: "100%",
        paddingLeft: "20px",
        paddingRight: "20px",
        boxSizing: "border-box",
      }
    : {
        width: "100%",
        maxWidth: "1320px",
        margin: "0 auto",
        paddingLeft: "clamp(24px, 4vw, 64px)",
        paddingRight: "clamp(24px, 4vw, 64px)",
        boxSizing: "border-box",
      };

  // Version 2 centres the page headings on Team and Insights, to match its Advisory Services pages
  const openHead: CSSProperties = OPEN_LAYOUT ? { textAlign: "center", marginLeft: "auto", marginRight: "auto" } : {};
  const openRow: CSSProperties = OPEN_LAYOUT ? { justifyContent: "center" } : {};

  /* ---- Shared styles for the rebuilt Version 2 pages ---- */
  const v2Band = (background: string): CSSProperties => ({
    width: "100%",
    backgroundColor: background,
    paddingTop: isMobile ? "36px" : "64px",
    paddingBottom: isMobile ? "36px" : "64px",
    boxSizing: "border-box",
  });
  const v2H1: CSSProperties = {
    fontFamily: SERIF,
    fontSize: isMobile ? "30px" : "48px",
    lineHeight: 1.14,
    color: BRAND.navy,
    margin: "0 auto 18px auto",
    maxWidth: "940px",
  };
  const v2H2: CSSProperties = {
    fontFamily: SERIF,
    fontSize: isMobile ? "24px" : "36px",
    lineHeight: 1.2,
    color: BRAND.navy,
    textAlign: "center",
    margin: isMobile ? "0 0 22px 0" : "0 0 34px 0",
  };
  const v2H3: CSSProperties = {
    fontFamily: SERIF,
    fontSize: isMobile ? "19px" : "22px",
    lineHeight: 1.3,
    color: BRAND.navy,
    margin: "0 0 10px 0",
  };
  const v2Lead: CSSProperties = {
    fontSize: isMobile ? "17px" : "20px",
    lineHeight: 1.6,
    color: BRAND.muted,
  };
  const v2Body: CSSProperties = { fontSize: isMobile ? "15px" : "16px", lineHeight: 1.65, color: BRAND.muted };
  const v2Card: CSSProperties = {
    backgroundColor: BRAND.white,
    border: `1px solid ${BRAND.border}`,
    borderRadius: "14px",
    padding: isMobile ? "22px" : "30px",
    textAlign: "left",
  };
  const v2Number: CSSProperties = {
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    backgroundColor: BRAND.blue,
    color: BRAND.white,
    fontSize: "15px",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "16px",
  };
  const v2Tag: CSSProperties = {
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: BRAND.blue,
    marginBottom: "10px",
  };
  const v2Button = (primary: boolean): CSSProperties => ({
    display: "inline-block",
    padding: isMobile ? "13px 24px" : "15px 30px",
    borderRadius: "999px",
    border: `1px solid ${primary ? BRAND.navy : BRAND.borderStrong}`,
    backgroundColor: primary ? BRAND.navy : BRAND.white,
    color: primary ? BRAND.white : BRAND.navy,
    fontFamily: SANS,
    fontSize: isMobile ? "15px" : "16px",
    fontWeight: 600,
    cursor: "pointer",
  });
  const v2TextButton: CSSProperties = {
    background: "none",
    border: "none",
    padding: 0,
    color: BRAND.blue,
    fontFamily: SANS,
    fontSize: "15px",
    fontWeight: 600,
    cursor: "pointer",
    textAlign: "left",
  };
  const v2Grid = (columns: number): CSSProperties => ({
    display: "grid",
    gridTemplateColumns: isMobile ? "1fr" : `repeat(${columns}, 1fr)`,
    gap: isMobile ? "16px" : "24px",
  });

  const bandPad: CSSProperties = {
    width: "100%",
    paddingTop: isMobile ? sp("28px") : sp("48px"),
    paddingBottom: isMobile ? sp("28px") : sp("48px"),
    boxSizing: "border-box",
  };

  const eyebrowStyle: CSSProperties = {
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: BRAND.blue,
    marginBottom: "10px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  };

  const navItems: { id: PageId; label: string }[] = [
    { id: "home", label: "Home" },
    { id: "services", label: "Advisory/Consulting Services" },
    { id: "partnerships", label: "Strategic Partnerships" },
    { id: "team", label: "Team" },
    { id: "insights", label: "Insights" },
  ];

  const insightCategories: InsightCategory[] = ["All", "White Papers", "Use Cases"];

  const featuredInsight = IS_MOCKUP ? INSIGHTS.find((a) => a.id === FEATURED_INSIGHT_ID) : undefined;
  // The featured card shows above the list unless a filter excludes its type
  const showFeatured = !!featuredInsight && (insightFilter === "All" || featuredInsight.category === insightFilter);
  const filteredInsights = (
    insightFilter === "All" ? INSIGHTS : INSIGHTS.filter((a) => a.category === insightFilter)
  ).filter((a) => !(showFeatured && a.id === FEATURED_INSIGHT_ID));

  const activeInsight =
    filteredInsights.find((a) => a.id === selectedInsightId) || filteredInsights[0];

  const featuredCard = showFeatured && featuredInsight && (
    <article
      id={`cas-insight-${featuredInsight.id}`}
      aria-label="Featured insight"
      style={{
        backgroundColor: BRAND.white,
        border: `1px solid ${BRAND.border}`,
        borderTop: `4px solid ${BRAND.navy}`,
        borderRadius: OPEN_LAYOUT ? "14px" : "5px",
        padding: isMobile ? "22px" : OPEN_LAYOUT ? "36px 40px" : "28px 30px",
        marginBottom: isMobile ? "20px" : OPEN_LAYOUT ? "32px" : "24px",
        display: "grid",
        gridTemplateColumns: narrowScreen || isMobile ? "1fr" : "minmax(0, 1.25fr) minmax(0, 1fr)",
        gap: isMobile ? "18px" : "44px",
        alignItems: "start",
        textAlign: "left",
        scrollMarginTop: "24px",
      }}
    >
      <div>
        <div
          style={{
            fontSize: "12.5px",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: BRAND.blue,
            marginBottom: "12px",
          }}
        >
          Featured · {featuredInsight.category === "Use Cases" ? "Use Case" : "White Paper"} · {featuredInsight.date}
        </div>
        <h2
          style={{
            fontFamily: SERIF,
            fontSize: isMobile ? "23px" : OPEN_LAYOUT ? "32px" : "26px",
            lineHeight: 1.2,
            color: BRAND.navy,
            margin: "0 0 12px 0",
          }}
        >
          {featuredInsight.title}
        </h2>
        <p style={{ fontSize: isMobile ? "15px" : OPEN_LAYOUT ? "17px" : "15px", lineHeight: 1.65, color: BRAND.muted, margin: "0 0 20px 0" }}>
          {featuredInsight.summary}
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 18px", alignItems: "center" }}>
          <button
            onClick={() => openArticle(insightSlug(featuredInsight))}
            style={{
              padding: "11px 22px",
              borderRadius: OPEN_LAYOUT ? "999px" : "4px",
              border: "none",
              backgroundColor: BRAND.navy,
              color: BRAND.white,
              fontSize: "15px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Read online →
          </button>
          <a
            href={featuredInsight.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontSize: "15px", fontWeight: 600, color: BRAND.blue, textDecoration: "none" }}
          >
            PDF ↗
          </a>
        </div>
      </div>
      <div style={{ borderLeft: narrowScreen || isMobile ? "none" : `1px solid ${BRAND.border}`, paddingLeft: narrowScreen || isMobile ? 0 : "32px" }}>
        <div
          style={{
            fontSize: "12px",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: BRAND.navy,
            marginBottom: "10px",
          }}
        >
          Key Points
        </div>
        <ul style={{ margin: 0, paddingLeft: "18px", fontSize: isMobile ? "14.5px" : "15px", lineHeight: 1.6, color: BRAND.muted }}>
          {featuredInsight.points.map((point) => (
            <li key={point} style={{ marginBottom: "8px" }}>
              {point}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );


  const activeService = SERVICES.find((c) => c.id === selectedServiceId) || SERVICES[0];

  return (
    <div style={containerStyle}>
      {/* Mockup Preview Bar (left out of the production build) */}
      {IS_MOCKUP && (
      <div
        style={{
          width: "100%",
          maxWidth: framedPreview ? "410px" : "none",
          margin: framedPreview ? "0 auto 12px auto" : 0,
          backgroundColor: BRAND.navy,
          color: BRAND.white,
          borderRadius: framedPreview ? "6px" : 0,
          fontSize: "12px",
        }}
      >
        <div
          style={{
            ...innerStyle,
            paddingTop: "10px",
            paddingBottom: "10px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <span
              style={{
                fontWeight: 700,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: BRAND.blueLight,
              }}
            >
              Redesign Mock-Up
            </span>
            <span style={{ color: "#CBD5E1" }}>Continuum Alternative Services</span>
            {/* Switch between the two versions of the mock-up */}
            <span style={{ display: "inline-flex", gap: "4px", marginLeft: "4px" }}>
              {[
                { label: "Version 1", current: !OPEN_LAYOUT, href: OPEN_LAYOUT ? BASE.replace(/v2\/$/, "") : BASE },
                { label: "Version 2", current: OPEN_LAYOUT, href: OPEN_LAYOUT ? BASE : `${BASE}v2/` },
              ].map((version) => (
                <a
                  key={version.label}
                  href={version.href}
                  aria-current={version.current ? "page" : undefined}
                  style={{
                    padding: "3px 9px",
                    borderRadius: "999px",
                    fontSize: "11px",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                    textDecoration: "none",
                    border: `1px solid ${version.current ? BRAND.blueLight : "#334155"}`,
                    backgroundColor: version.current ? BRAND.blueLight : "transparent",
                    color: version.current ? BRAND.navy : BRAND.white,
                  }}
                >
                  {version.label}
                </a>
              ))}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
            <button
              onClick={replayIntro}
              style={{
                padding: "5px 10px",
                fontSize: "12px",
                fontWeight: 600,
                borderRadius: "4px",
                border: `1px solid ${BRAND.blueMid}`,
                backgroundColor: BRAND.navyMuted,
                color: BRAND.blueLight,
                cursor: "pointer",
              }}
            >
              Replay Intro
            </button>
            {!narrowScreen && (
              <>
              <button
                onClick={() => setViewport("desktop")}
                style={{
                  padding: "5px 10px",
                  fontSize: "12px",
                  fontWeight: 600,
                  borderRadius: "4px",
                  border: `1px solid ${viewport === "desktop" ? BRAND.blue : "#334155"}`,
                  backgroundColor: viewport === "desktop" ? BRAND.blue : "transparent",
                  color: BRAND.white,
                  cursor: "pointer",
                }}
              >
                Desktop
              </button>
              <button
                onClick={() => setViewport("mobile")}
                style={{
                  padding: "5px 10px",
                  fontSize: "12px",
                  fontWeight: 600,
                  borderRadius: "4px",
                  border: `1px solid ${viewport === "mobile" ? BRAND.blue : "#334155"}`,
                  backgroundColor: viewport === "mobile" ? BRAND.blue : "transparent",
                  color: BRAND.white,
                  cursor: "pointer",
                }}
              >
                Mobile (390px)
              </button>
              </>
            )}
          </div>
        </div>
      </div>
      )}

      {/* Website Frame */}
      <div style={frameStyle}>
        {showIntro && (
          <ContinuumIntroOverlay
            key={introKey}
            isMobile={isMobile}
            onComplete={hideIntro}
          />
        )}

        {/* Full-Bleed Sticky Institutional Header */}
        <header
          style={{
            width: "100%",
            borderBottom: `1px solid ${BRAND.border}`,
            backgroundColor: BRAND.white,
            /* Version 2: the menu stays in view on long pages */
            ...(stickyHeader ? { position: "sticky" as const, top: 0, zIndex: 20 } : {}),
          }}
        >
          <div
            style={{
              ...innerStyle,
              paddingTop: isMobile ? "14px" : OPEN_LAYOUT ? "20px" : "16px",
              paddingBottom: isMobile ? "14px" : OPEN_LAYOUT ? "20px" : "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
            }}
          >
            <button
              onClick={() => navigate("home")}
              style={{
                background: "none",
                border: "none",
                padding: 0,
                textAlign: "left",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                flexShrink: 0,
              }}
            >
              <ContinuumEmblem size={46} />
              <div>
                <div
                  style={{
                    fontFamily: SERIF,
                    fontWeight: 700,
                    fontSize: "15px",
                    color: BRAND.navy,
                    letterSpacing: "0.03em",
                    lineHeight: 1.1,
                  }}
                >
                  CONTINUUM
                </div>
                <div
                  style={{
                    fontSize: "10px",
                    fontWeight: 600,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: BRAND.muted,
                    marginTop: "2px",
                  }}
                >
                  Alternative Services
                </div>
              </div>
            </button>

            {!compactNav ? (
              <nav aria-label="Primary" style={{ display: "flex", alignItems: "center", gap: OPEN_LAYOUT ? "clamp(12px, 1.7vw, 26px)" : "18px" }}>
                {navItems.map((item) => {
                  const active = page === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => navigate(item.id)}
                      aria-current={active ? "page" : undefined}
                      style={{
                        background: "none",
                        border: "none",
                        borderBottom: active ? `2px solid ${BRAND.blue}` : "2px solid transparent",
                        padding: "6px 0",
                        fontSize: OPEN_LAYOUT ? "clamp(13px, 1.12vw, 15px)" : "13px",
                        whiteSpace: "nowrap",
                        fontWeight: active ? 700 : 500,
                        color: active ? BRAND.navy : BRAND.muted,
                        cursor: "pointer",
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
                <button
                  onClick={() => navigate("contact")}
                  style={{
                    backgroundColor: BRAND.navy,
                    color: BRAND.white,
                    border: "none",
                    borderRadius: OPEN_LAYOUT ? "999px" : "4px",
                    padding: OPEN_LAYOUT ? "12px clamp(14px, 1.5vw, 22px)" : "9px 14px",
                    fontSize: OPEN_LAYOUT ? "clamp(13px, 1.08vw, 14.5px)" : "12.5px",
                    whiteSpace: "nowrap",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Schedule a Consultation
                </button>
              </nav>
            ) : (
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-expanded={mobileMenuOpen}
                style={{
                  backgroundColor: BRAND.grayBg,
                  border: `1px solid ${BRAND.border}`,
                  borderRadius: OPEN_LAYOUT ? "999px" : "4px",
                  padding: OPEN_LAYOUT ? "9px 18px" : "6px 12px",
                  fontSize: OPEN_LAYOUT ? "14px" : "12px",
                  fontWeight: 600,
                  color: BRAND.navy,
                  cursor: "pointer",
                }}
              >
                {mobileMenuOpen ? "Close" : "Menu"}
              </button>
            )}
          </div>
        </header>

        {/* Mobile Drawer */}
        {compactNav && mobileMenuOpen && (
          <div
            style={{
              backgroundColor: BRAND.grayBg,
              borderBottom: `1px solid ${BRAND.border}`,
              ...(stickyHeader ? { position: "sticky" as const, top: `${headerHeight}px`, zIndex: 19 } : {}),
              padding: "12px 20px 18px 20px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                style={{
                  textAlign: "left",
                  background: "none",
                  border: "none",
                  padding: "8px 0",
                  fontSize: OPEN_LAYOUT ? "16px" : "14px",
                  fontWeight: page === item.id ? 700 : 500,
                  color: page === item.id ? BRAND.blue : BRAND.navy,
                  cursor: "pointer",
                }}
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => navigate("contact")}
              style={{
                marginTop: "6px",
                backgroundColor: BRAND.navy,
                color: BRAND.white,
                border: "none",
                borderRadius: OPEN_LAYOUT ? "999px" : "4px",
                padding: OPEN_LAYOUT ? "13px 18px" : "10px 14px",
                fontSize: OPEN_LAYOUT ? "15px" : "13px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Schedule a Consultation
            </button>
          </div>
        )}

        {/* ==================== HOME PAGE, VERSION 2 (open layout) ==================== */}
        {page === "home" && OPEN_LAYOUT && (
          <main>
            {/* Hero */}
            <section style={{ ...v2Band(BRAND.white), paddingBottom: isMobile ? "28px" : "48px", textAlign: "center" }}>
              <div style={innerStyle}>
                <div style={{ ...eyebrowStyle, justifyContent: "center", marginBottom: "18px" }}>
                  Private Markets Operating Model Transformation
                </div>
                <h1
                  style={{
                    fontFamily: SERIF,
                    fontSize: isMobile ? "34px" : "60px",
                    lineHeight: 1.1,
                    color: BRAND.navy,
                    margin: "0 auto 22px auto",
                    maxWidth: "980px",
                  }}
                >
                  Transforming the infrastructure behind private markets.
                </h1>
                <p style={{ ...v2Lead, maxWidth: "820px", margin: "0 auto 30px auto" }}>
                  Continuum Alternative Services is an advisory/consulting firm that helps private equity and private credit managers build
                  scalable, controlled and institutional operating platforms across fund accounting,
                  operations, treasury, technology, data and third-party service providers.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center" }}>
                  <button onClick={() => navigate("contact")} style={v2Button(true)}>
                    Schedule a Consultation
                  </button>
                  <button onClick={() => navigate("services")} style={v2Button(false)}>
                    Explore Advisory/Consulting Services →
                  </button>
                </div>
              </div>
            </section>

            {/* The operating platform diagram */}
            <section style={{ paddingBottom: isMobile ? "36px" : "72px" }}>
              <div style={{ ...innerStyle, maxWidth: "760px" }}>
                <FourPillarsVisual activePillar={activePillar} onSelectPillar={setActivePillar} />
              </div>
            </section>

            {/* Positioning statement */}
            <section style={{ ...v2Band(BRAND.navy), color: BRAND.white, textAlign: "center" }}>
              <div style={innerStyle}>
                <p
                  style={{
                    fontFamily: SERIF,
                    fontSize: isMobile ? "20px" : "30px",
                    lineHeight: 1.4,
                    margin: "0 auto",
                    maxWidth: "1000px",
                  }}
                >
                  Continuum looks across the operating platform, not individual functions in isolation,
                  to identify dependencies, eliminate friction and build infrastructure capable of
                  supporting growth, complexity and institutional requirements.
                </p>
              </div>
            </section>

            {/* Six core capabilities */}
            <section style={v2Band(BRAND.grayBg)}>
              <div style={innerStyle}>
                <div style={{ ...eyebrowStyle, justifyContent: "center" }}>Advisory Services</div>
                <h2 style={v2H2}>Six Core Capabilities</h2>
                {isMobile ? (
                  <div style={{ ...v2Card, padding: "6px 18px" }}>
                    {HOME_CAPABILITIES.map((cap, idx) => (
                      <button
                        key={cap.id}
                        onClick={() => navigate("services", cap.id)}
                        style={{
                          width: "100%",
                          display: "flex",
                          alignItems: "center",
                          gap: "14px",
                          padding: "14px 0",
                          background: "none",
                          border: "none",
                          borderTop: idx === 0 ? "none" : `1px solid ${BRAND.border}`,
                          fontFamily: SANS,
                          textAlign: "left",
                          cursor: "pointer",
                        }}
                      >
                        <span style={{ ...v2Number, width: "32px", height: "32px", marginBottom: 0, flexShrink: 0 }}>
                          {idx + 1}
                        </span>
                        <span style={{ fontFamily: SERIF, fontSize: "17px", fontWeight: 700, color: BRAND.navy, flexGrow: 1 }}>
                          {cap.title}
                        </span>
                        <span aria-hidden="true" style={{ color: BRAND.blue, fontSize: "18px" }}>
                          →
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                <div style={v2Grid(3)}>
                  {HOME_CAPABILITIES.map((cap, idx) => (
                    <div
                      key={cap.id}
                      onClick={() => navigate("services", cap.id)}
                      {...pressable(() => navigate("services", cap.id))}
                      style={{ ...v2Card, cursor: "pointer" }}
                    >
                      <div style={v2Number}>{idx + 1}</div>
                      <h3 style={v2H3}>{cap.title}</h3>
                      <p style={{ ...v2Body, margin: "0 0 16px 0" }}>{cap.summary}</p>
                      <div style={{ fontSize: "15px", fontWeight: 600, color: BRAND.blue }}>View service →</div>
                    </div>
                  ))}
                </div>
                )}
                <div style={{ textAlign: "center", marginTop: isMobile ? "24px" : "40px" }}>
                  <button onClick={() => navigate("services")} style={v2Button(false)}>
                    View all advisory services →
                  </button>
                </div>
              </div>
            </section>

            {/* The team */}
            <section style={{ ...v2Band(BRAND.white), textAlign: "center" }}>
              <div style={innerStyle}>
                <div style={{ ...eyebrowStyle, justifyContent: "center" }}>Senior Leadership</div>
                <h2 style={v2H2}>The Continuum Team</h2>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMobile ? "1fr 1fr" : mediumScreen ? "repeat(3, 1fr)" : "repeat(6, 1fr)",
                    gap: isMobile ? "20px 12px" : "24px",
                  }}
                >
                  {TEAM_MEMBERS.map((member, idx) => (
                    <div
                      key={member.name}
                      onClick={() => {
                        setSelectedMemberIdx(idx);
                        navigate("team");
                      }}
                      {...pressable(() => {
                        setSelectedMemberIdx(idx);
                        navigate("team");
                      })}
                      style={{ cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center" }}
                    >
                      <PrincipalAvatar member={member} size={isMobile ? 120 : 132} />
                      <div style={{ fontFamily: SERIF, fontSize: "18px", fontWeight: 700, color: BRAND.navy, marginTop: "14px" }}>
                        {member.name}
                      </div>
                      <div style={{ fontSize: "14px", color: BRAND.blue, fontWeight: 600, marginTop: "2px" }}>
                        {member.role}
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: isMobile ? "24px" : "40px" }}>
                  <button onClick={() => navigate("team")} style={v2Button(false)}>
                    Meet the team →
                  </button>
                </div>
              </div>
            </section>

            {/* Use cases and a white paper, in one band */}
            <section style={v2Band(BRAND.grayBg)}>
              <div style={innerStyle}>
                <div style={{ ...eyebrowStyle, justifyContent: "center" }}>Insights &amp; Perspectives</div>
                <h2 style={v2H2}>Recent Work and White Papers</h2>
                <div style={v2Grid(3)}>
                  {CASE_VIGNETTES.slice(0, 2).map((item) => (
                    <div key={item.title} style={{ ...v2Card, display: "flex", flexDirection: "column" }}>
                      <div style={v2Tag}>Use Case · {item.tag}</div>
                      <h3 style={v2H3}>{item.title}</h3>
                      <p style={{ ...v2Body, margin: "0 0 18px 0", flexGrow: 1 }}>{item.detail}</p>
                      <button
                        onClick={() => {
                          setSelectedInsightId(item.insightId);
                          setInsightFilter("All");
                          navigate("insights");
                        }}
                        style={v2TextButton}
                      >
                        Read the use case →
                      </button>
                    </div>
                  ))}
                  {INSIGHTS.filter((a) => a.category === "White Papers")
                    .slice(0, 1)
                    .map((article) => (
                      <div key={article.id} style={{ ...v2Card, display: "flex", flexDirection: "column" }}>
                        <div style={v2Tag}>White Paper · {article.date}</div>
                        <h3 style={v2H3}>{article.title}</h3>
                        <p style={{ ...v2Body, margin: "0 0 18px 0", flexGrow: 1 }}>{article.summary}</p>
                        <button
                          onClick={() => {
                            setSelectedInsightId(article.id);
                            setInsightFilter("All");
                            navigate("insights");
                          }}
                          style={v2TextButton}
                        >
                          Read the white paper →
                        </button>
                      </div>
                    ))}
                </div>
                <div style={{ textAlign: "center", marginTop: isMobile ? "24px" : "40px" }}>
                  <button
                    onClick={() => {
                      setInsightFilter("All");
                      navigate("insights");
                    }}
                    style={v2Button(false)}
                  >
                    Explore all Insights →
                  </button>
                </div>
              </div>
            </section>

            {/* Closing prompt */}
            <section style={{ ...v2Band(BRAND.navy), color: BRAND.white, textAlign: "center" }}>
              <div style={innerStyle}>
                <h2 style={{ ...v2H2, color: BRAND.white, marginBottom: "12px" }}>
                  Building an Institutional Operating Platform?
                </h2>
                <p style={{ fontSize: isMobile ? "16px" : "19px", color: "#CBD5E1", margin: "0 0 28px 0" }}>
                  Talk to Continuum about your fund operations, treasury or technology.
                </p>
                <button
                  onClick={() => navigate("contact")}
                  style={{ ...v2Button(true), backgroundColor: BRAND.white, color: BRAND.navy, borderColor: BRAND.white }}
                >
                  Start a Conversation →
                </button>
              </div>
            </section>
          </main>
        )}

        {/* ==================== HOME PAGE ==================== */}
        {page === "home" && !OPEN_LAYOUT && (
          <main style={{ width: "100%" }}>
            <section
              style={{
                ...bandPad,
                backgroundColor: BRAND.white,
                borderBottom: `1px solid ${BRAND.border}`,
              }}
            >
              <div
                style={{
                  ...innerStyle,
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "1.12fr 1fr",
                  gap: isMobile ? sp("24px") : sp("40px"),
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={eyebrowStyle}>
                    <span
                      style={{
                        width: "22px",
                        height: "2px",
                        backgroundColor: BRAND.blue,
                        display: "inline-block",
                      }}
                    />
                    Private Markets Operating Model Transformation
                  </div>
                  <h1
                    style={{
                      fontFamily: SERIF,
                      fontSize: isMobile ? fs("24px") : fs("34px"),
                      lineHeight: 1.2,
                      color: BRAND.navy,
                      margin: sp("0 0 12px 0"),
                      fontWeight: 700,
                    }}
                  >
                    Transforming the infrastructure behind private markets.
                  </h1>
                  <p
                    style={{
                      fontSize: fs("15px"),
                      lineHeight: 1.65,
                      color: BRAND.muted,
                      margin: sp("0 0 24px 0"),
                    }}
                  >
                    Continuum Alternative Services is an advisory/consulting firm that helps private equity and private credit managers
                    build scalable, controlled and institutional operating platforms across fund
                    accounting, operations, treasury, technology, data and third-party service
                    providers.
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                    <button
                      onClick={() => navigate("contact")}
                      style={{
                        backgroundColor: BRAND.navy,
                        color: BRAND.white,
                        border: "none",
                        borderRadius: "4px",
                        padding: sp("11px 20px"),
                        fontSize: fs("13px"),
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Schedule a Consultation
                    </button>
                    <button
                      onClick={() => navigate("services")}
                      style={{
                        backgroundColor: BRAND.white,
                        color: BRAND.navy,
                        border: `1px solid ${BRAND.borderStrong}`,
                        borderRadius: "4px",
                        padding: sp("11px 20px"),
                        fontSize: fs("13px"),
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Explore Advisory/Consulting Services →
                    </button>
                  </div>
                </div>

                <FourPillarsVisual
                  activePillar={activePillar}
                  onSelectPillar={setActivePillar}
                />
              </div>
            </section>

            {/* Positioning statement from the current homepage */}
            <section
              style={{
                width: "100%",
                backgroundColor: BRAND.navy,
                color: BRAND.white,
                paddingTop: isMobile ? sp("24px") : sp("30px"),
                paddingBottom: isMobile ? sp("24px") : sp("30px"),
              }}
            >
              <div style={innerStyle}>
                <p
                  style={{
                    fontFamily: SERIF,
                    fontSize: isMobile ? fs("16px") : fs("19px"),
                    lineHeight: 1.5,
                    margin: 0,
                    maxWidth: mw("980px"),
                  }}
                >
                  Continuum looks across the operating platform, not individual functions in
                  isolation, to identify dependencies, eliminate friction and build infrastructure
                  capable of supporting growth, complexity and institutional requirements.
                </p>
              </div>
            </section>

            {/* Core Capabilities */}
            <section style={{ ...bandPad, backgroundColor: BRAND.white }}>
              <div style={innerStyle}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    gap: sp("12px"),
                    marginBottom: sp("28px"),
                  }}
                >
                  <div>
                    <div style={eyebrowStyle}>Advisory Services</div>
                    <h2
                      style={{
                        fontFamily: SERIF,
                        fontSize: isMobile ? fs("22px") : fs("26px"),
                        color: BRAND.navy,
                        margin: 0,
                      }}
                    >
                      Six Core Capabilities
                    </h2>
                  </div>
                  <button
                    onClick={() => navigate("services")}
                    style={{
                      background: "none",
                      border: "none",
                      color: BRAND.blue,
                      fontSize: fs("13px"),
                      fontWeight: 600,
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    View all advisory services →
                  </button>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMobile ? "1fr" : "repeat(2, 1fr)",
                    gap: sp("18px"),
                  }}
                >
                  {HOME_CAPABILITIES.map((cap) => (
                    <div
                      key={cap.id}
                      onClick={() => navigate("services", cap.id)}
                      {...pressable(() => navigate("services", cap.id))}
                      style={{
                        border: `1px solid ${BRAND.border}`,
                        borderRadius: "5px",
                        padding: sp("22px"),
                        backgroundColor: BRAND.white,
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: sp("14px"),
                      }}
                    >
                      <div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginBottom: sp("12px"),
                          }}
                        >
                          <div
                            style={{
                              width: "40px",
                              height: "40px",
                              borderRadius: "4px",
                              backgroundColor: BRAND.blueSoft,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <CapabilityIcon id={cap.id} />
                          </div>
                          <span
                            style={{
                              fontFamily: SERIF,
                              fontSize: fs("18px"),
                              color: "#93B7E2",
                              fontWeight: 700,
                            }}
                          >
                            {cap.num}
                          </span>
                        </div>
                        <h3
                          style={{
                            fontFamily: SERIF,
                            fontSize: fs("17px"),
                            color: BRAND.navy,
                            margin: sp("0 0 8px 0"),
                          }}
                        >
                          {cap.title}
                        </h3>
                        <p style={{ fontSize: "13px", lineHeight: 1.6, color: BRAND.muted, margin: 0 }}>
                          {cap.summary}
                        </p>
                      </div>
                      <div style={{ fontSize: "12px", fontWeight: 600, color: BRAND.blue }}>
                        View service →
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Operating Platform Architecture Band */}
            <section
              style={{
                ...bandPad,
                backgroundColor: BRAND.grayBg,
                borderTop: `1px solid ${BRAND.border}`,
                borderBottom: `1px solid ${BRAND.border}`,
              }}
            >
              <div style={innerStyle}>
                <div style={eyebrowStyle}>Operating Platform</div>
                <h2
                  style={{
                    fontFamily: SERIF,
                    fontSize: isMobile ? fs("22px") : fs("26px"),
                    color: BRAND.navy,
                    margin: sp("0 0 20px 0"),
                  }}
                >
                  Built Around the Private Markets Operating Platform
                </h2>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(6, 1fr)",
                    gap: sp("10px"),
                  }}
                >
                  {PLATFORM_STAGES.map((stage) => (
                    <div
                      key={stage.step}
                      style={{
                        backgroundColor: BRAND.white,
                        border: `1px solid ${BRAND.border}`,
                        borderTop: `3px solid ${BRAND.blue}`,
                        borderRadius: "4px",
                        padding: sp("14px 12px"),
                      }}
                    >
                      <div
                        style={{
                          fontFamily: SERIF,
                          fontSize: fs("14px"),
                          fontWeight: 700,
                          color: BRAND.navy,
                          marginBottom: sp("4px"),
                        }}
                      >
                        {stage.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Representative Outcomes */}
            <section style={{ ...bandPad, backgroundColor: BRAND.white }}>
              <div style={innerStyle}>
                <div style={eyebrowStyle}>Selected Engagements</div>
                <h2
                  style={{
                    fontFamily: SERIF,
                    fontSize: isMobile ? fs("22px") : fs("26px"),
                    color: BRAND.navy,
                    margin: sp("0 0 24px 0"),
                  }}
                >
                  Recent Work for Institutional Managers
                </h2>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
                    gap: sp("18px"),
                  }}
                >
                  {CASE_VIGNETTES.map((item) => (
                    <div
                      key={item.title}
                      style={{
                        backgroundColor: BRAND.grayBg,
                        border: `1px solid ${BRAND.border}`,
                        borderRadius: "5px",
                        padding: sp("20px"),
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: sp("8px"),
                          marginBottom: sp("12px"),
                        }}
                      >
                        <span
                          style={{
                            fontSize: fs("11px"),
                            fontWeight: 600,
                            color: BRAND.blue,
                            backgroundColor: BRAND.blueSoft,
                            padding: sp("3px 8px"),
                            borderRadius: "3px",
                          }}
                        >
                          {item.tag}
                        </span>
                        <span style={{ fontSize: "11px", fontWeight: 700, color: BRAND.navy }}>
                          Use Case
                        </span>
                      </div>
                      <h3
                        style={{
                          fontFamily: SERIF,
                          fontSize: fs("16px"),
                          color: BRAND.navy,
                          margin: sp("0 0 8px 0"),
                          lineHeight: 1.35,
                        }}
                      >
                        {item.title}
                      </h3>
                      <p
                        style={{ fontSize: "13px", lineHeight: 1.6, color: BRAND.muted, margin: "0 0 14px 0" }}
                      >
                        {item.detail}
                      </p>
                      <button
                        onClick={() => {
                          setSelectedInsightId(item.insightId);
                          setInsightFilter("All");
                          navigate("insights");
                        }}
                        style={{
                          marginTop: "auto",
                          alignSelf: "flex-start",
                          background: "none",
                          border: "none",
                          padding: 0,
                          color: BRAND.blue,
                          fontSize: fs("12px"),
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Read the use case →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Senior Leadership Preview with Real Headshots */}
            <section
              style={{
                ...bandPad,
                backgroundColor: BRAND.grayBg,
                borderTop: `1px solid ${BRAND.border}`,
              }}
            >
              <div style={innerStyle}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    gap: sp("12px"),
                    marginBottom: sp("22px"),
                  }}
                >
                  <div>
                    <div style={eyebrowStyle}>Senior Leadership</div>
                    <h2
                      style={{
                        fontFamily: SERIF,
                        fontSize: isMobile ? fs("22px") : fs("26px"),
                        color: BRAND.navy,
                        margin: 0,
                      }}
                    >
                      The Continuum Team
                    </h2>
                  </div>
                  <button
                    onClick={() => navigate("team")}
                    style={{
                      background: "none",
                      border: "none",
                      color: BRAND.blue,
                      fontSize: fs("13px"),
                      fontWeight: 600,
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    Meet the team →
                  </button>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
                    gap: sp("14px"),
                  }}
                >
                  {TEAM_MEMBERS.map((member, idx) => (
                    <div
                      key={member.name}
                      onClick={() => {
                        setSelectedMemberIdx(idx);
                        navigate("team");
                      }}
                      {...pressable(() => {
                        setSelectedMemberIdx(idx);
                        navigate("team");
                      })}
                      style={{
                        backgroundColor: BRAND.white,
                        border: `1px solid ${BRAND.border}`,
                        borderRadius: "5px",
                        padding: sp("14px"),
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: sp("12px"),
                      }}
                    >
                      <PrincipalAvatar member={member} size={84} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: "13.5px", color: BRAND.navy }}>
                          {member.name}
                        </div>
                        <div style={{ fontSize: "11.5px", color: BRAND.blue, fontWeight: 600 }}>
                          {member.role}
                        </div>
                        <div style={{ fontSize: "11.5px", color: BRAND.muted, marginTop: "2px" }}>
                          {member.focus}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Latest Insights Preview */}
            <section
              style={{
                ...bandPad,
                backgroundColor: BRAND.white,
                borderTop: `1px solid ${BRAND.border}`,
              }}
            >
              <div style={innerStyle}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    gap: sp("12px"),
                    marginBottom: sp("22px"),
                  }}
                >
                  <div>
                    <div style={eyebrowStyle}>Insights &amp; Perspectives</div>
                    <h2
                      style={{
                        fontFamily: SERIF,
                        fontSize: isMobile ? fs("22px") : fs("26px"),
                        color: BRAND.navy,
                        margin: 0,
                      }}
                    >
                      White Papers
                    </h2>
                  </div>
                  <button
                    onClick={() => navigate("insights")}
                    style={{
                      background: "none",
                      border: "none",
                      color: BRAND.blue,
                      fontSize: fs("13px"),
                      fontWeight: 600,
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    Explore all Insights →
                  </button>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
                    gap: sp("16px"),
                  }}
                >
                  {INSIGHTS.filter((a) => a.category === "White Papers")
                    .slice(0, 3)
                    .map((article) => (
                    <div
                      key={article.id}
                      onClick={() => {
                        setSelectedInsightId(article.id);
                        setInsightFilter("White Papers");
                        navigate("insights");
                      }}
                      {...pressable(() => {
                        setSelectedInsightId(article.id);
                        setInsightFilter("White Papers");
                        navigate("insights");
                      })}
                      style={{
                        backgroundColor: BRAND.grayBg,
                        border: `1px solid ${BRAND.border}`,
                        borderRadius: "5px",
                        padding: sp("18px"),
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: sp("12px"),
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: fs("11px"),
                            fontWeight: 600,
                            color: BRAND.blue,
                            marginBottom: sp("6px"),
                          }}
                        >
                          {article.date}
                        </div>
                        <h3
                          style={{
                            fontFamily: SERIF,
                            fontSize: fs("15.5px"),
                            color: BRAND.navy,
                            margin: sp("0 0 8px 0"),
                            lineHeight: 1.35,
                          }}
                        >
                          {article.title}
                        </h3>
                        <p style={{ fontSize: "12.5px", color: BRAND.muted, lineHeight: 1.55, margin: 0 }}>
                          {article.summary}
                        </p>
                      </div>
                      <div style={{ fontSize: "12px", fontWeight: 600, color: BRAND.blue }}>
                        Read summary →
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Bottom CTA Banner */}
            <section
              style={{
                width: "100%",
                backgroundColor: BRAND.navy,
                color: BRAND.white,
                paddingTop: isMobile ? sp("32px") : sp("44px"),
                paddingBottom: isMobile ? sp("32px") : sp("44px"),
              }}
            >
              <div
                style={{
                  ...innerStyle,
                  display: "flex",
                  flexDirection: isMobile ? "column" : "row",
                  alignItems: isMobile ? "flex-start" : "center",
                  justifyContent: "space-between",
                  gap: sp("20px"),
                }}
              >
                <div>
                  <h2
                    style={{
                      fontFamily: SERIF,
                      fontSize: isMobile ? fs("22px") : fs("26px"),
                      margin: sp("0 0 6px 0"),
                      color: BRAND.white,
                    }}
                  >
                    Building an Institutional Operating Platform?
                  </h2>
                  <p style={{ fontSize: "14px", color: "#CBD5E1", margin: 0 }}>
                    Talk to Continuum about your fund operations, treasury or technology.
                  </p>
                </div>
                <button
                  onClick={() => navigate("contact")}
                  style={{
                    backgroundColor: BRAND.white,
                    color: BRAND.navy,
                    border: "none",
                    borderRadius: "4px",
                    padding: sp("12px 22px"),
                    fontSize: fs("13px"),
                    fontWeight: 700,
                    cursor: "pointer",
                    flexShrink: 0,
                  }}
                >
                  Start a Conversation
                </button>
              </div>
            </section>
          </main>
        )}

        {/* ==================== SERVICES PAGE ==================== */}
        {page === "services" && !OPEN_LAYOUT && (
          <main style={bandPad}>
            <div style={innerStyle}>
              <div style={eyebrowStyle}>Advisory Services</div>
              <h1
                style={{
                  fontFamily: SERIF,
                  fontSize: isMobile ? "24px" : "30px",
                  color: BRAND.navy,
                  margin: "0 0 10px 0",
                }}
              >
                Advisory Services Across the Private Markets Platform
              </h1>
              <p
                style={{
                  fontSize: "14px",
                  color: BRAND.muted,
                  maxWidth: "700px",
                  lineHeight: 1.6,
                  margin: "0 0 22px 0",
                }}
              >
                Select a service to see its capabilities.
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile || mediumScreen ? "1fr" : "280px 1fr",
                  gap: "24px",
                  alignItems: "start",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    position: isMobile ? "static" : "sticky",
                    top: "16px",
                  }}
                >
                  {SERVICES.map((svc) => {
                    const active = svc.id === activeService.id;
                    return (
                      <button
                        key={svc.id}
                        onClick={() => selectService(svc.id)}
                        aria-pressed={active}
                        style={{
                          textAlign: "left",
                          padding: "12px 14px",
                          borderRadius: "4px",
                          border: `1px solid ${active ? BRAND.blue : BRAND.border}`,
                          backgroundColor: active ? BRAND.blueSoft : BRAND.white,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: SERIF,
                            fontSize: "13px",
                            fontWeight: 700,
                            color: BRAND.blue,
                          }}
                        >
                          {svc.num}
                        </span>
                        <span
                          style={{
                            fontSize: "13px",
                            fontWeight: active ? 700 : 500,
                            color: BRAND.navy,
                          }}
                        >
                          {svc.title}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div
                  style={{
                    border: `1px solid ${BRAND.border}`,
                    borderRadius: "6px",
                    padding: isMobile ? "20px" : "28px",
                    backgroundColor: BRAND.grayBg,
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px" }}
                  >
                    <div
                      style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "4px",
                        backgroundColor: BRAND.white,
                        border: `1px solid ${BRAND.border}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <CapabilityIcon id={activeService.id} />
                    </div>
                    <div style={{ ...eyebrowStyle, marginBottom: 0 }}>
                      {activeService.fullTitle || activeService.title}
                    </div>
                  </div>
                  <h2
                    style={{
                      fontFamily: SERIF,
                      fontSize: isMobile ? "21px" : "25px",
                      lineHeight: 1.25,
                      color: BRAND.navy,
                      margin: "0 0 12px 0",
                    }}
                  >
                    {activeService.headline}
                  </h2>
                  {activeService.intro.map((para) => (
                    <p
                      key={para}
                      style={{
                        fontSize: "14.5px",
                        lineHeight: 1.65,
                        color: BRAND.ink,
                        margin: "0 0 12px 0",
                        maxWidth: "820px",
                      }}
                    >
                      {para}
                    </p>
                  ))}

                  {activeService.benefits && (
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)",
                        gap: "12px",
                        margin: "8px 0 4px 0",
                      }}
                    >
                      {activeService.benefits.map(([title, text]) => (
                        <div
                          key={title}
                          style={{
                            backgroundColor: BRAND.navy,
                            color: BRAND.white,
                            borderRadius: "4px",
                            padding: "12px 14px",
                          }}
                        >
                          <div style={{ fontFamily: SERIF, fontSize: "15px", fontWeight: 700 }}>{title}</div>
                          <div style={{ fontSize: "12px", color: "#CBD5E1", marginTop: "3px" }}>{text}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeService.id === "technology-data" && (
                    <div style={{ marginTop: "12px" }}>
                      {isMobile ? (
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                          {TECH_CYCLE.map(([title, text]) => (
                            <div
                              key={title}
                              style={{
                                backgroundColor: BRAND.white,
                                border: `1px solid ${BRAND.navy}`,
                                borderRadius: "4px",
                                padding: "12px",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: 700,
                                  letterSpacing: "0.06em",
                                  color: BRAND.navy,
                                  marginBottom: "4px",
                                }}
                              >
                                {title}
                              </div>
                              <div style={{ fontSize: "12.5px", lineHeight: 1.5, color: BRAND.muted }}>
                                {text}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <TechLoopVisual />
                      )}
                    </div>
                  )}

                  <div style={{ ...eyebrowStyle, margin: "22px 0 12px 0" }}>{activeService.capsHeading}</div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: isMobile
                        ? "1fr"
                        : activeService.caps.length % 3 === 0
                          ? "repeat(3, 1fr)"
                          : "repeat(2, 1fr)",
                      gap: "14px",
                    }}
                  >
                    {activeService.caps.map((cap, idx) => (
                      <div
                        key={cap.title}
                        style={{
                          backgroundColor: BRAND.white,
                          border: `1px solid ${BRAND.border}`,
                          borderTop: activeService.banded
                            ? `1px solid ${BRAND.navy}`
                            : `2px solid ${BRAND.blue}`,
                          borderRadius: "4px",
                          padding: activeService.banded ? "0 16px 16px" : "16px",
                          gridColumn:
                            !isMobile &&
                            activeService.caps.length % 3 !== 0 &&
                            activeService.caps.length % 2 === 1 &&
                            idx === activeService.caps.length - 1
                              ? "1 / -1"
                              : undefined,
                        }}
                      >
                        <div
                          style={
                            activeService.banded
                              ? {
                                  backgroundColor: BRAND.navy,
                                  margin: "0 -16px 12px -16px",
                                  padding: "12px 16px",
                                  borderRadius: "3px 3px 0 0",
                                }
                              : undefined
                          }
                        >
                          <div
                            style={{
                              fontFamily: "monospace",
                              fontSize: "11px",
                              color: activeService.banded ? BRAND.blueLight : BRAND.blue,
                              marginBottom: "4px",
                            }}
                          >
                            {String(idx + 1).padStart(2, "0")}
                          </div>
                          <h3
                            style={{
                              fontFamily: SERIF,
                              fontSize: "16px",
                              lineHeight: 1.3,
                              color: activeService.banded ? BRAND.white : BRAND.navy,
                              margin: activeService.banded ? 0 : "0 0 8px 0",
                            }}
                          >
                            {cap.title}
                          </h3>
                        </div>
                        {cap.desc && (
                          <p
                            style={{
                              fontSize: "13px",
                              lineHeight: 1.6,
                              color: BRAND.muted,
                              margin: cap.bullets.length ? "0 0 8px 0" : 0,
                            }}
                          >
                            {cap.desc}
                          </p>
                        )}
                        {cap.bullets.length > 0 && (
                          <ul
                            style={{
                              margin: 0,
                              paddingLeft: "18px",
                              fontSize: "13px",
                              lineHeight: 1.55,
                              color: BRAND.muted,
                            }}
                          >
                            {cap.bullets.map((b) => (
                              <li key={b} style={{ marginBottom: "4px" }}>
                                {b}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>

                  {activeService.process && (
                    <>
                      <div style={{ ...eyebrowStyle, margin: "26px 0 12px 0" }}>
                        {activeService.processHeading}
                      </div>
                      <ol
                        style={{
                          listStyle: "none",
                          margin: 0,
                          padding: 0,
                          display: "grid",
                          gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(3, 1fr)",
                          gap: "10px",
                        }}
                      >
                        {activeService.process.map(([step, text], idx) => (
                          <li
                            key={step}
                            style={{
                              backgroundColor: BRAND.white,
                              border: `1px solid ${BRAND.border}`,
                              borderRadius: "4px",
                              padding: "12px",
                            }}
                          >
                            <div
                              style={{
                                width: "24px",
                                height: "24px",
                                borderRadius: "50%",
                                backgroundColor: BRAND.navy,
                                color: BRAND.white,
                                fontSize: "12px",
                                fontWeight: 700,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                marginBottom: "8px",
                              }}
                            >
                              {idx + 1}
                            </div>
                            <div
                              style={{
                                fontSize: "12px",
                                fontWeight: 700,
                                letterSpacing: "0.04em",
                                textTransform: "uppercase",
                                color: BRAND.navy,
                                marginBottom: "4px",
                              }}
                            >
                              {step}
                            </div>
                            <div style={{ fontSize: "12.5px", lineHeight: 1.5, color: BRAND.muted }}>{text}</div>
                          </li>
                        ))}
                      </ol>
                    </>
                  )}

                  {activeService.value && (
                    <div
                      style={{
                        backgroundColor: BRAND.navy,
                        color: BRAND.white,
                        borderRadius: "6px",
                        padding: "18px 20px",
                        marginTop: "22px",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "12px",
                          fontWeight: 700,
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          color: BRAND.blueLight,
                          marginBottom: "10px",
                        }}
                      >
                        The Value We Deliver
                      </div>
                      <ul
                        style={{
                          margin: 0,
                          paddingLeft: "18px",
                          fontSize: "13.5px",
                          lineHeight: 1.6,
                          display: "grid",
                          gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
                          gap: "2px 28px",
                        }}
                      >
                        {activeService.value.map((v) => (
                          <li key={v}>{v}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeService.related && (
                    <div style={{ marginTop: "24px" }}>
                      <div style={{ ...eyebrowStyle, marginBottom: "10px" }}>Related Insights</div>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
                          gap: "12px",
                        }}
                      >
                        {INSIGHTS.filter((a) => activeService.related?.includes(a.id)).map((article) => (
                          <button
                            key={article.id}
                            onClick={() => {
                              setSelectedInsightId(article.id);
                              setInsightFilter("All");
                              navigate("insights");
                            }}
                            style={{
                              textAlign: "left",
                              backgroundColor: BRAND.white,
                              border: `1px solid ${BRAND.border}`,
                              borderLeft: `3px solid ${BRAND.blue}`,
                              borderRadius: "4px",
                              padding: "12px 14px",
                              cursor: "pointer",
                            }}
                          >
                            <div
                              style={{
                                fontSize: "11px",
                                fontWeight: 700,
                                letterSpacing: "0.06em",
                                textTransform: "uppercase",
                                color: BRAND.blue,
                                marginBottom: "4px",
                              }}
                            >
                              {article.category === "Use Cases" ? "Use Case" : "White Paper"}
                            </div>
                            <div
                              style={{
                                fontFamily: SERIF,
                                fontSize: "14.5px",
                                lineHeight: 1.35,
                                color: BRAND.navy,
                              }}
                            >
                              {article.title} →
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ marginTop: "22px" }}>
                    <button
                      onClick={() => {
                        setFormTopic(activeService.title);
                        navigate("contact");
                      }}
                      style={{
                        backgroundColor: BRAND.navy,
                        color: BRAND.white,
                        border: "none",
                        borderRadius: "4px",
                        padding: "10px 18px",
                        fontSize: "13px",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Discuss {activeService.title} →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </main>
        )}

        {/* ==================== SERVICES PAGE, VERSION 2 (open layout) ==================== */}
        {page === "services" && OPEN_LAYOUT && (
          <main>
            {/* Page heading and the service switcher */}
            <section style={{ ...bandPad, paddingBottom: isMobile ? "16px" : "24px", textAlign: "center" }}>
              <div style={innerStyle}>
                <div style={{ ...eyebrowStyle, justifyContent: "center" }}>Advisory Services</div>
                <h1
                  style={{
                    fontFamily: SERIF,
                    fontSize: isMobile ? "28px" : "44px",
                    lineHeight: 1.15,
                    color: BRAND.navy,
                    margin: "0 auto 14px auto",
                    maxWidth: "860px",
                  }}
                >
                  Advisory Services Across the Private Markets Platform
                </h1>
                <p
                  style={{
                    fontSize: isMobile ? "15px" : "18px",
                    color: BRAND.muted,
                    lineHeight: 1.55,
                    margin: 0,
                  }}
                >
                  Select a service to see its capabilities.
                </p>
              </div>
            </section>

            <div
              style={{
                position: isMobile ? "static" : "sticky",
                top: stickyHeader ? `${headerHeight}px` : 0,
                zIndex: 5,
                backgroundColor: BRAND.white,
                borderBottom: `1px solid ${BRAND.border}`,
                padding: isMobile ? "10px 0" : "14px 0",
              }}
            >
              <div
                style={{
                  ...innerStyle,
                  display: "flex",
                  flexWrap: isMobile ? "nowrap" : "wrap",
                  overflowX: isMobile ? "auto" : "visible",
                  justifyContent: isMobile ? "flex-start" : "center",
                  gap: "8px",
                }}
              >
                {SERVICES.map((svc) => {
                  const active = svc.id === activeService.id;
                  return (
                    <button
                      key={svc.id}
                      onClick={() => selectService(svc.id)}
                      aria-pressed={active}
                      /* On a phone the switcher scrolls sideways: keep the selected service in view */
                      ref={
                        active && isMobile
                          ? (el: HTMLButtonElement | null) => el?.scrollIntoView({ inline: "center", block: "nearest" })
                          : undefined
                      }
                      style={{
                        flexShrink: 0,
                        padding: isMobile ? "8px 14px" : "9px 18px",
                        borderRadius: "999px",
                        border: `1px solid ${active ? BRAND.navy : BRAND.borderStrong}`,
                        backgroundColor: active ? BRAND.navy : BRAND.white,
                        color: active ? BRAND.white : BRAND.navy,
                        fontSize: isMobile ? "13px" : "14px",
                        fontWeight: 600,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {svc.title}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* The selected service: headline and introduction */}
            <section
              style={{
                paddingTop: isMobile ? "32px" : "64px",
                paddingBottom: isMobile ? "32px" : "64px",
                textAlign: "center",
              }}
            >
              <div style={innerStyle}>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "10px",
                    marginBottom: "14px",
                  }}
                >
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "50%",
                      backgroundColor: BRAND.blueSoft,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <CapabilityIcon id={activeService.id} />
                  </div>
                  <div style={{ ...eyebrowStyle, marginBottom: 0 }}>
                    {activeService.fullTitle || activeService.title}
                  </div>
                </div>
                <h2
                  style={{
                    fontFamily: SERIF,
                    fontSize: isMobile ? "26px" : "40px",
                    lineHeight: 1.18,
                    color: BRAND.navy,
                    margin: "0 auto 18px auto",
                    maxWidth: "900px",
                  }}
                >
                  {activeService.headline}
                </h2>
                {activeService.intro.map((para) => (
                  <p
                    key={para}
                    style={{
                      fontSize: isMobile ? "16px" : "18px",
                      lineHeight: 1.65,
                      color: BRAND.ink,
                      margin: "0 auto 14px auto",
                      maxWidth: "800px",
                    }}
                  >
                    {para}
                  </p>
                ))}

                {activeService.benefits && (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)",
                      gap: isMobile ? "10px" : "16px",
                      margin: "28px auto 0 auto",
                      maxWidth: "1040px",
                      textAlign: "left",
                    }}
                  >
                    {activeService.benefits.map(([title, text]) => (
                      <div
                        key={title}
                        style={{
                          backgroundColor: BRAND.navy,
                          color: BRAND.white,
                          borderRadius: "10px",
                          padding: isMobile ? "14px" : "20px",
                        }}
                      >
                        <div style={{ fontFamily: SERIF, fontSize: isMobile ? "16px" : "19px", fontWeight: 700 }}>
                          {title}
                        </div>
                        <div style={{ fontSize: "13.5px", lineHeight: 1.5, color: "#CBD5E1", marginTop: "6px" }}>
                          {text}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeService.id === "technology-data" && (
                  <div style={{ margin: "28px auto 0 auto", maxWidth: "760px", textAlign: "left" }}>
                    {isMobile ? (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                        {TECH_CYCLE.map(([title, text]) => (
                          <div
                            key={title}
                            style={{
                              backgroundColor: BRAND.white,
                              border: `1px solid ${BRAND.navy}`,
                              borderRadius: "8px",
                              padding: "12px",
                            }}
                          >
                            <div
                              style={{
                                fontSize: "12px",
                                fontWeight: 700,
                                letterSpacing: "0.06em",
                                color: BRAND.navy,
                                marginBottom: "4px",
                              }}
                            >
                              {title}
                            </div>
                            <div style={{ fontSize: "12.5px", lineHeight: 1.5, color: BRAND.muted }}>{text}</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <TechLoopVisual />
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Capabilities */}
            <section
              style={{
                backgroundColor: BRAND.grayBg,
                paddingTop: isMobile ? "32px" : "64px",
                paddingBottom: isMobile ? "32px" : "64px",
              }}
            >
              <div style={innerStyle}>
                <h3
                  style={{
                    fontFamily: SERIF,
                    fontSize: isMobile ? "22px" : "30px",
                    lineHeight: 1.2,
                    color: BRAND.navy,
                    textAlign: "center",
                    margin: isMobile ? "0 0 20px 0" : "0 0 36px 0",
                  }}
                >
                  {activeService.capsHeading}
                </h3>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    gap: isMobile ? "14px" : "22px",
                  }}
                >
                  {activeService.caps.map((cap, idx) => (
                    <div
                      key={cap.title}
                      style={{
                        backgroundColor: BRAND.white,
                        border: `1px solid ${BRAND.border}`,
                        borderRadius: "12px",
                        padding: isMobile ? "20px" : "26px",
                        boxSizing: "border-box",
                        /* Three to a row (four for the eight diligence dimensions); a short last row is centred */
                        width: isMobile
                          ? "100%"
                          : activeService.caps.length === 8
                            ? "calc((100% - 66px) / 4)"
                            : "calc((100% - 44px) / 3)",
                      }}
                    >
                      <div
                        style={{
                          width: "34px",
                          height: "34px",
                          borderRadius: "50%",
                          backgroundColor: BRAND.blue,
                          color: BRAND.white,
                          fontSize: "14px",
                          fontWeight: 700,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          marginBottom: "14px",
                        }}
                      >
                        {idx + 1}
                      </div>
                      <h4
                        style={{
                          fontFamily: SERIF,
                          fontSize: isMobile ? "18px" : "20px",
                          lineHeight: 1.3,
                          color: BRAND.navy,
                          margin: "0 0 10px 0",
                        }}
                      >
                        {cap.title}
                      </h4>
                      {cap.desc && (
                        <p
                          style={{
                            fontSize: "15px",
                            lineHeight: 1.6,
                            color: BRAND.muted,
                            margin: cap.bullets.length ? "0 0 10px 0" : 0,
                          }}
                        >
                          {cap.desc}
                        </p>
                      )}
                      {cap.bullets.length > 0 && (
                        <ul
                          style={{
                            margin: 0,
                            paddingLeft: "18px",
                            fontSize: "14.5px",
                            lineHeight: 1.6,
                            color: BRAND.muted,
                          }}
                        >
                          {cap.bullets.map((b) => (
                            <li key={b} style={{ marginBottom: "6px" }}>
                              {b}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Process */}
            {activeService.process && (
              <section
                style={{
                  paddingTop: isMobile ? "32px" : "64px",
                  paddingBottom: isMobile ? "32px" : "64px",
                }}
              >
                <div style={innerStyle}>
                  <h3
                    style={{
                      fontFamily: SERIF,
                      fontSize: isMobile ? "22px" : "30px",
                      lineHeight: 1.2,
                      color: BRAND.navy,
                      textAlign: "center",
                      margin: isMobile ? "0 0 20px 0" : "0 0 36px 0",
                    }}
                  >
                    {activeService.processHeading}
                  </h3>
                  <ol
                    style={{
                      listStyle: "none",
                      margin: "0 auto",
                      padding: 0,
                      maxWidth: "1080px",
                      display: "grid",
                      gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
                      gap: isMobile ? "18px" : "32px 40px",
                    }}
                  >
                    {activeService.process.map(([step, text], idx) => (
                      <li key={step} style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
                        <div
                          style={{
                            flexShrink: 0,
                            width: "40px",
                            height: "40px",
                            borderRadius: "50%",
                            backgroundColor: BRAND.navy,
                            color: BRAND.white,
                            fontSize: "16px",
                            fontWeight: 700,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {idx + 1}
                        </div>
                        <div>
                          <div
                            style={{
                              fontSize: "17px",
                              fontWeight: 700,
                              color: BRAND.navy,
                              marginBottom: "4px",
                            }}
                          >
                            {step}
                          </div>
                          <div style={{ fontSize: "15px", lineHeight: 1.55, color: BRAND.muted }}>{text}</div>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>
            )}

            {/* The value we deliver */}
            {activeService.value && (
              <section
                style={{
                  backgroundColor: BRAND.navy,
                  color: BRAND.white,
                  paddingTop: isMobile ? "32px" : "56px",
                  paddingBottom: isMobile ? "32px" : "56px",
                }}
              >
                <div style={innerStyle}>
                  <h3
                    style={{
                      fontFamily: SERIF,
                      fontSize: isMobile ? "22px" : "30px",
                      textAlign: "center",
                      margin: isMobile ? "0 0 18px 0" : "0 0 28px 0",
                    }}
                  >
                    The Value We Deliver
                  </h3>
                  <ul
                    style={{
                      listStyle: "none",
                      margin: "0 auto",
                      padding: 0,
                      maxWidth: "920px",
                      display: "grid",
                      gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
                      gap: isMobile ? "10px" : "14px 48px",
                      fontSize: isMobile ? "15.5px" : "17px",
                      lineHeight: 1.45,
                    }}
                  >
                    {activeService.value.map((v) => (
                      <li key={v} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                        <span aria-hidden="true" style={{ color: BRAND.blueLight, fontWeight: 700 }}>
                          ✓
                        </span>
                        <span>{v}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            )}

            {/* Related insights and the next step */}
            <section
              style={{
                paddingTop: isMobile ? "32px" : "64px",
                paddingBottom: isMobile ? "36px" : "72px",
                textAlign: "center",
              }}
            >
              <div style={innerStyle}>
                {activeService.related && (
                  <div style={{ margin: "0 auto 40px auto", maxWidth: "920px" }}>
                    <div style={{ ...eyebrowStyle, justifyContent: "center", marginBottom: "14px" }}>Related Insights</div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          isMobile || activeService.related.length === 1 ? "1fr" : "1fr 1fr",
                        gap: "16px",
                        textAlign: "left",
                      }}
                    >
                      {INSIGHTS.filter((a) => activeService.related?.includes(a.id)).map((article) => (
                        <button
                          key={article.id}
                          onClick={() => {
                            setSelectedInsightId(article.id);
                            setInsightFilter("All");
                            navigate("insights");
                          }}
                          style={{
                            textAlign: "left",
                            backgroundColor: BRAND.white,
                            border: `1px solid ${BRAND.border}`,
                            borderLeft: `3px solid ${BRAND.blue}`,
                            borderRadius: "8px",
                            padding: "16px 18px",
                            cursor: "pointer",
                          }}
                        >
                          <div
                            style={{
                              fontSize: "11px",
                              fontWeight: 700,
                              letterSpacing: "0.06em",
                              textTransform: "uppercase",
                              color: BRAND.blue,
                              marginBottom: "6px",
                            }}
                          >
                            {article.category === "Use Cases" ? "Use Case" : "White Paper"}
                          </div>
                          <div
                            style={{
                              fontFamily: SERIF,
                              fontSize: "16px",
                              lineHeight: 1.35,
                              color: BRAND.navy,
                            }}
                          >
                            {article.title} →
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <h3
                  style={{
                    fontFamily: SERIF,
                    fontSize: isMobile ? "22px" : "28px",
                    color: BRAND.navy,
                    margin: "0 0 16px 0",
                  }}
                >
                  Talk to us about {activeService.title}
                </h3>
                <button
                  onClick={() => {
                    setFormTopic(activeService.title);
                    navigate("contact");
                  }}
                  style={{
                    backgroundColor: BRAND.navy,
                    color: BRAND.white,
                    border: "none",
                    borderRadius: "999px",
                    padding: "14px 28px",
                    fontSize: "15px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Start a Conversation →
                </button>
              </div>
            </section>
          </main>
        )}

        {/* ==================== PARTNERSHIPS PAGE, VERSION 2 (open layout) ==================== */}
        {page === "partnerships" && OPEN_LAYOUT && (
          <main>
            <section style={{ ...v2Band(BRAND.white), textAlign: "center" }}>
              <div style={innerStyle}>
                <div style={{ ...eyebrowStyle, justifyContent: "center" }}>Strategic Partnerships</div>
                <h1 style={v2H1}>Strategic Partners. Expanded Capabilities. Greater Value.</h1>
                <p style={{ ...v2Lead, maxWidth: "860px", margin: "0 auto 26px auto" }}>
                  Our strategic partners provide specialized expertise across critical areas of the private
                  markets operating platform. By combining deep practitioner experience with a trusted
                  network of partners, we deliver a clear, independent view of operational models,
                  technology, data, treasury, and financial infrastructure.
                </p>
                <p
                  style={{
                    fontFamily: SERIF,
                    fontSize: isMobile ? "19px" : "24px",
                    color: BRAND.blue,
                    margin: 0,
                  }}
                >
                  One network. More solutions. Better outcomes.
                </p>
              </div>
            </section>

            <section style={v2Band(BRAND.grayBg)}>
              <div style={innerStyle}>
                {/* The seven categories are listed below, so the diagram is left out on small screens. */}
                {!isMobile && (
                  <div style={{ maxWidth: "820px", margin: "0 auto 48px auto" }}>
                    <PartnerEcosystemVisual />
                  </div>
                )}
                <div style={v2Grid(4)}>
                  {PARTNER_BENEFITS.map(([title, text]) => (
                    <div key={title} style={{ ...v2Card, textAlign: "center" }}>
                      <h3 style={v2H3}>{title}</h3>
                      <p style={{ ...v2Body, margin: 0 }}>{text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section style={v2Band(BRAND.white)}>
              <div style={innerStyle}>
                <h2 style={v2H2}>Partner Categories</h2>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: isMobile ? "12px" : "20px" }}>
                  {PARTNER_CATEGORIES.map((cat, idx) => (
                    <div
                      key={cat.title}
                      style={{
                        ...v2Card,
                        display: "flex",
                        alignItems: "center",
                        gap: "16px",
                        boxSizing: "border-box",
                        width: isMobile ? "100%" : "calc((100% - 40px) / 3)",
                      }}
                    >
                      <div style={{ ...v2Number, marginBottom: 0, flexShrink: 0 }}>{idx + 1}</div>
                      <div style={{ fontSize: isMobile ? "16px" : "18px", fontWeight: 600, color: BRAND.navy, lineHeight: 1.35 }}>
                        {cat.title}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section style={{ ...v2Band(BRAND.navy), color: BRAND.white }}>
              <div style={innerStyle}>
                <h2 style={{ ...v2H2, color: BRAND.white }}>Delivering Value Through Partnership</h2>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: isMobile ? "22px" : "36px 48px" }}>
                  {PARTNER_VALUES.map(([title, text]) => (
                    <div
                      key={title}
                      style={{
                        boxSizing: "border-box",
                        width: isMobile ? "100%" : "calc((100% - 96px) / 3)",
                        borderTop: `2px solid ${BRAND.blueLight}`,
                        paddingTop: "16px",
                      }}
                    >
                      <h3 style={{ ...v2H3, color: BRAND.white }}>{title}</h3>
                      <p style={{ fontSize: "16px", lineHeight: 1.6, color: "#CBD5E1", margin: 0 }}>{text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </main>
        )}

        {/* ==================== PARTNERSHIPS PAGE ==================== */}
        {page === "partnerships" && !OPEN_LAYOUT && (
          <main style={bandPad}>
            <div style={innerStyle}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "1fr 1.15fr",
                  gap: sp("32px"),
                  alignItems: "center",
                  marginBottom: sp("32px"),
                }}
              >
                <div>
                  <div style={eyebrowStyle}>Strategic Partnerships</div>
                  <h1
                    style={{
                      fontFamily: SERIF,
                      fontSize: isMobile ? fs("24px") : fs("30px"),
                      color: BRAND.navy,
                      margin: sp("0 0 12px 0"),
                    }}
                  >
                    Strategic Partners. Expanded Capabilities. Greater Value.
                  </h1>
                  <p
                    style={{
                      fontSize: fs("14px"),
                      color: BRAND.muted,
                      lineHeight: 1.65,
                      margin: sp("0 0 16px 0"),
                    }}
                  >
                    Our strategic partners provide specialized expertise across critical areas of the
                    private markets operating platform. By combining deep practitioner experience
                    with a trusted network of partners, we deliver a clear, independent view of
                    operational models, technology, data, treasury, and financial infrastructure.
                  </p>
                  <div
                    style={{
                      borderLeft: `3px solid ${BRAND.blue}`,
                      paddingLeft: "14px",
                      fontSize: fs("13px"),
                      color: BRAND.navy,
                      fontWeight: 600,
                      lineHeight: 1.5,
                    }}
                  >
                    One network. More solutions. Better outcomes.
                  </div>
                </div>
                {/* The seven categories are listed below, so the diagram is left out on small screens. */}
                {!isMobile && <PartnerEcosystemVisual />}
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "repeat(4, 1fr)",
                  gap: sp("16px"),
                  marginBottom: sp("32px"),
                }}
              >
                {PARTNER_BENEFITS.map(([title, text]) => (
                  <div
                    key={title}
                    style={{
                      backgroundColor: BRAND.grayBg,
                      border: `1px solid ${BRAND.border}`,
                      borderRadius: "5px",
                      padding: sp("18px"),
                    }}
                  >
                    <h3
                      style={{ fontFamily: SERIF, fontSize: "16px", color: BRAND.navy, margin: "0 0 6px 0" }}
                    >
                      {title}
                    </h3>
                    <p style={{ fontSize: "13px", lineHeight: 1.55, color: BRAND.muted, margin: 0 }}>{text}</p>
                  </div>
                ))}
              </div>

              <div style={eyebrowStyle}>Partner Categories</div>
              <ul
                style={{
                  listStyle: "none",
                  margin: sp("0 0 32px 0"),
                  padding: 0,
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "repeat(2, 1fr)",
                  gap: sp("0 32px"),
                  borderTop: `1px solid ${BRAND.border}`,
                }}
              >
                {PARTNER_CATEGORIES.map((cat) => (
                  <li
                    key={cat.title}
                    style={{
                      padding: sp("12px 0"),
                      borderBottom: `1px solid ${BRAND.border}`,
                      fontSize: fs("14px"),
                      fontWeight: 600,
                      color: BRAND.navy,
                    }}
                  >
                    {cat.title}
                  </li>
                ))}
              </ul>

              <div style={eyebrowStyle}>Delivering Value Through Partnership</div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "repeat(5, 1fr)",
                  gap: sp("20px"),
                }}
              >
                {PARTNER_VALUES.map(([title, text]) => (
                  <div key={title} style={{ borderTop: `2px solid ${BRAND.blue}`, paddingTop: "12px" }}>
                    <h3
                      style={{ fontFamily: SERIF, fontSize: "15px", color: BRAND.navy, margin: "0 0 6px 0" }}
                    >
                      {title}
                    </h3>
                    <p style={{ fontSize: "12.5px", lineHeight: 1.55, color: BRAND.muted, margin: 0 }}>
                      {text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </main>
        )}

        {/* ==================== TEAM PAGE, VERSION 2 (open layout) ==================== */}
        {page === "team" && OPEN_LAYOUT && (
          <main>
            <section style={{ ...v2Band(BRAND.white), paddingBottom: isMobile ? "24px" : "40px", textAlign: "center" }}>
              <div style={innerStyle}>
                <div style={{ ...eyebrowStyle, justifyContent: "center" }}>Leadership Team</div>
                <h1 style={v2H1}>Senior Private Markets Practitioners</h1>
                <p style={{ ...v2Lead, margin: 0 }}>Select a team member to read their full biography.</p>
              </div>
            </section>

            <section style={{ ...v2Band(BRAND.grayBg), paddingTop: isMobile ? "28px" : "56px" }}>
              <div
                style={{
                  ...innerStyle,
                  display: "flex",
                  flexDirection: isMobile ? "column" : "row",
                  gap: isMobile ? "20px" : "32px",
                  alignItems: "flex-start",
                }}
              >
                {/* Who: always visible beside the biography */}
                <div
                  style={{
                    width: isMobile ? "100%" : mediumScreen ? "280px" : "360px",
                    flexShrink: 0,
                    display: "grid",
                    gridTemplateColumns: isMobile ? "1fr 1fr" : "1fr",
                    gap: isMobile ? "10px" : "12px",
                  }}
                >
                  {TEAM_MEMBERS.map((member, idx) => {
                    const selected = idx === selectedMemberIdx;
                    return (
                      <button
                        key={member.name}
                        aria-pressed={selected}
                        onClick={() => {
                          setSelectedMemberIdx(idx);
                          if (isMobile) {
                            document.getElementById("cas-bio")?.scrollIntoView({ behavior: "smooth", block: "start" });
                          }
                        }}
                        style={{
                          display: "flex",
                          flexDirection: isMobile ? "column" : "row",
                          alignItems: "center",
                          gap: isMobile ? "8px" : "16px",
                          padding: isMobile ? "14px 8px" : "14px 18px",
                          borderRadius: "14px",
                          border: `1px solid ${selected ? BRAND.navy : BRAND.border}`,
                          backgroundColor: selected ? BRAND.navy : BRAND.white,
                          fontFamily: SANS,
                          cursor: "pointer",
                          textAlign: isMobile ? "center" : "left",
                        }}
                      >
                        <PrincipalAvatar member={member} size={isMobile ? 72 : 64} />
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontFamily: SERIF,
                              fontSize: isMobile ? "16px" : "19px",
                              fontWeight: 700,
                              color: selected ? BRAND.white : BRAND.navy,
                            }}
                          >
                            {member.name}
                          </div>
                          <div
                            style={{
                              fontSize: isMobile ? "13px" : "14px",
                              fontWeight: 600,
                              color: selected ? "#CBD5E1" : BRAND.blue,
                              marginTop: "2px",
                            }}
                          >
                            {member.role}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* The selected biography */}
                <div
                  id="cas-bio"
                  style={{
                    ...v2Card,
                    flexGrow: 1,
                    minWidth: 0,
                    padding: isMobile ? "22px" : "40px",
                    scrollMarginTop: `${headerHeight + 12}px`,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: isMobile ? "column" : "row",
                      gap: isMobile ? "16px" : "28px",
                      alignItems: isMobile ? "flex-start" : "center",
                      marginBottom: isMobile ? "18px" : "28px",
                    }}
                  >
                    <PrincipalAvatar member={TEAM_MEMBERS[selectedMemberIdx]} size={isMobile ? 150 : 200} />
                    <div style={{ minWidth: 0 }}>
                      <h2
                        style={{
                          fontFamily: SERIF,
                          fontSize: isMobile ? "26px" : "36px",
                          lineHeight: 1.15,
                          color: BRAND.navy,
                          margin: "0 0 8px 0",
                        }}
                      >
                        {TEAM_MEMBERS[selectedMemberIdx].name}
                        {TEAM_MEMBERS[selectedMemberIdx].credentials
                          ? `, ${TEAM_MEMBERS[selectedMemberIdx].credentials}`
                          : ""}
                        <LinkedInLink member={TEAM_MEMBERS[selectedMemberIdx]} size={isMobile ? 34 : 40} />
                      </h2>
                      <div style={{ fontSize: "16px", fontWeight: 600, color: BRAND.blue }}>
                        {TEAM_MEMBERS[selectedMemberIdx].role}
                      </div>
                      <div style={{ fontSize: "15px", color: BRAND.muted, marginTop: "4px", lineHeight: 1.5 }}>
                        {TEAM_MEMBERS[selectedMemberIdx].focus}
                      </div>
                    </div>
                  </div>
                  {TEAM_MEMBERS[selectedMemberIdx].bio.map((para) => (
                    <p
                      key={para}
                      style={{
                        fontSize: isMobile ? "16px" : "17px",
                        lineHeight: 1.7,
                        color: BRAND.ink,
                        margin: "0 0 16px 0",
                      }}
                    >
                      {para}
                    </p>
                  ))}
                </div>
              </div>
            </section>
          </main>
        )}

        {/* ==================== TEAM PAGE ==================== */}
        {page === "team" && !OPEN_LAYOUT && (
          <main style={bandPad}>
            <div style={innerStyle}>
              <div style={{ ...eyebrowStyle, ...openRow }}>Leadership Team</div>
              <h1
                style={{
                  fontFamily: SERIF,
                  fontSize: isMobile ? fs("24px") : fs("30px"),
                  color: BRAND.navy,
                  margin: sp("0 0 10px 0"),
                  ...openHead,
                }}
              >
                Senior Private Markets Practitioners
              </h1>
              <p
                style={{
                  fontSize: fs("14px"),
                  color: BRAND.muted,
                  maxWidth: mw("680px"),
                  lineHeight: 1.6,
                  margin: sp("0 0 24px 0"),
                  ...openHead,
                }}
              >
                Select a team member to read their full biography.
              </p>

              {/* 6-Principal Directory Grid with Real Cropped Headshots */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
                  gap: sp("14px"),
                  marginBottom: sp("24px"),
                }}
              >
                {TEAM_MEMBERS.map((member, idx) => {
                  const selected = idx === selectedMemberIdx;
                  return (
                    <button
                      key={member.name}
                      onClick={() => setSelectedMemberIdx(idx)}
                      style={{
                        textAlign: "left",
                        padding: sp("14px"),
                        borderRadius: "5px",
                        border: `1px solid ${selected ? BRAND.blue : BRAND.border}`,
                        backgroundColor: selected ? BRAND.blueSoft : BRAND.white,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: sp("12px"),
                      }}
                    >
                      <PrincipalAvatar member={member} size={84} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "13.5px", color: BRAND.navy }}>
                          {member.name}
                        </div>
                        <div style={{ fontSize: "11.5px", color: BRAND.blue, fontWeight: 600 }}>
                          {member.role}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Expanded Principal Spotlight */}
              <div
                style={{
                  backgroundColor: BRAND.grayBg,
                  border: `1px solid ${BRAND.border}`,
                  borderRadius: "6px",
                  padding: sp("24px"),
                  display: "flex",
                  flexDirection: isMobile ? "column" : "row",
                  gap: isMobile ? sp("16px") : sp("28px"),
                  alignItems: "flex-start",
                }}
              >
                {/* Photo sits at the top beside the name, not centred against a long biography */}
                <PrincipalAvatar member={TEAM_MEMBERS[selectedMemberIdx]} size={isMobile ? 120 : 200} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "12px", fontWeight: 700, color: BRAND.blue }}>
                    {TEAM_MEMBERS[selectedMemberIdx].role} ·{" "}
                    {TEAM_MEMBERS[selectedMemberIdx].focus}
                  </div>
                  <h2
                    style={{
                      fontFamily: SERIF,
                      fontSize: fs("22px"),
                      color: BRAND.navy,
                      margin: sp("4px 0 8px 0"),
                    }}
                  >
                    {TEAM_MEMBERS[selectedMemberIdx].name}
                    {TEAM_MEMBERS[selectedMemberIdx].credentials
                      ? `, ${TEAM_MEMBERS[selectedMemberIdx].credentials}`
                      : ""}
                    <LinkedInLink member={TEAM_MEMBERS[selectedMemberIdx]} size={30} />
                  </h2>
                  {TEAM_MEMBERS[selectedMemberIdx].bio.map((para) => (
                    <p
                      key={para}
                      style={{ fontSize: "14px", lineHeight: 1.65, color: BRAND.ink, margin: "0 0 12px 0" }}
                    >
                      {para}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </main>
        )}

        {/* ==================== INSIGHTS PAGE, VERSION 2 (open layout) ==================== */}
        {/* ==================== INSIGHT DOCUMENT PAGE (mock-up only) ==================== */}
        {page === "insights" && articleSlug && (() => {
          const article = INSIGHTS.find((a) => insightSlug(a) === articleSlug);
          if (!article) return null;
          return (
            <InsightArticle
              title={article.title}
              kind={article.category === "Use Cases" ? "Use Case" : "White Paper"}
              date={article.date}
              pdfUrl={article.url}
              doc={insightDocs ? insightDocs[articleSlug] : null}
              theme={{ ...BRAND, serif: SERIF }}
              isMobile={isMobile}
              open={OPEN_LAYOUT}
              onBack={() => {
                setSelectedInsightId(article.id);
                navigate("insights");
              }}
              onContact={() => {
                setFormTopic(article.title);
                navigate("contact");
              }}
            />
          );
        })()}

        {page === "insights" && !articleSlug && OPEN_LAYOUT && (
          <main>
            <section style={{ ...v2Band(BRAND.white), paddingBottom: isMobile ? "20px" : "32px", textAlign: "center" }}>
              <div style={innerStyle}>
                <div style={{ ...eyebrowStyle, justifyContent: "center" }}>Insights &amp; Research</div>
                <h1 style={v2H1}>Institutional Perspectives on Private Markets Operations</h1>
                <p style={{ ...v2Lead, margin: "0 0 28px 0" }}>
                  White papers and use cases from the Continuum Insights library.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center" }}>
                  {insightCategories.map((cat) => {
                    const active = insightFilter === cat;
                    return (
                      <button
                        key={cat}
                        aria-pressed={active}
                        onClick={() => setInsightFilter(cat)}
                        style={{
                          padding: "9px 20px",
                          borderRadius: "999px",
                          border: `1px solid ${active ? BRAND.navy : BRAND.borderStrong}`,
                          backgroundColor: active ? BRAND.navy : BRAND.white,
                          color: active ? BRAND.white : BRAND.navy,
                          fontSize: "15px",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            <section style={{ ...v2Band(BRAND.grayBg), paddingTop: isMobile ? "28px" : "48px" }}>
              <div style={innerStyle}>
                {featuredCard}
                <div style={{ ...v2Grid(3), alignItems: "start" }}>
                  {filteredInsights.map((article) => {
                    const open = article.id === selectedInsightId;
                    return (
                      <article
                        key={article.id}
                        id={`cas-insight-${article.id}`}
                        style={{
                          ...v2Card,
                          borderColor: open ? BRAND.blue : BRAND.border,
                          boxShadow: open ? `0 0 0 2px ${BRAND.blue}` : "none",
                          scrollMarginTop: "24px",
                        }}
                      >
                        <div style={v2Tag}>
                          {article.category === "Use Cases" ? "Use Case" : "White Paper"} · {article.date}
                        </div>
                        <h2 style={v2H3}>{article.title}</h2>
                        <p style={{ ...v2Body, margin: "0 0 16px 0" }}>{article.summary}</p>
                        {open && (
                          <div
                            style={{
                              borderLeft: `3px solid ${BRAND.navy}`,
                              paddingLeft: "16px",
                              marginBottom: "18px",
                            }}
                          >
                            <div
                              style={{
                                fontSize: "12px",
                                fontWeight: 700,
                                letterSpacing: "0.08em",
                                textTransform: "uppercase",
                                color: BRAND.navy,
                                marginBottom: "8px",
                              }}
                            >
                              Key Points
                            </div>
                            <ul style={{ ...v2Body, margin: 0, paddingLeft: "18px" }}>
                              {article.points.map((t) => (
                                <li key={t} style={{ marginBottom: "8px" }}>
                                  {t}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 18px", alignItems: "center" }}>
                          {IS_MOCKUP ? (
                            <>
                              <button
                                onClick={() => openArticle(insightSlug(article))}
                                style={{ ...v2Button(true), padding: "10px 20px", fontSize: "14.5px" }}
                              >
                                Read online →
                              </button>
                              <a href={article.url} target="_blank" rel="noopener noreferrer" style={{ ...v2TextButton, textDecoration: "none" }}>
                                PDF ↗
                              </a>
                            </>
                          ) : (
                            <a
                              href={article.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ ...v2Button(true), padding: "10px 20px", fontSize: "14.5px", textDecoration: "none" }}
                            >
                              Open the PDF ↗
                            </a>
                          )}
                          <button
                            aria-expanded={open}
                            onClick={() => setSelectedInsightId(open ? "" : article.id)}
                            style={v2TextButton}
                          >
                            {open ? "Hide key points" : "Key points"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            <section style={{ ...v2Band(BRAND.white), textAlign: "center" }}>
              <div style={innerStyle}>
                <h2 style={{ ...v2H2, marginBottom: "20px" }}>Discuss a topic with our team</h2>
                <button onClick={() => navigate("contact")} style={v2Button(true)}>
                  Start a Conversation →
                </button>
              </div>
            </section>
          </main>
        )}

        {/* ==================== INSIGHTS PAGE ==================== */}
        {page === "insights" && !articleSlug && !OPEN_LAYOUT && (
          <main style={bandPad}>
            <div style={innerStyle}>
              <div style={{ ...eyebrowStyle, ...openRow }}>Insights &amp; Research</div>
              <h1
                style={{
                  fontFamily: SERIF,
                  fontSize: isMobile ? fs("24px") : fs("30px"),
                  color: BRAND.navy,
                  margin: sp("0 0 10px 0"),
                  ...openHead,
                }}
              >
                Institutional Perspectives on Private Markets Operations
              </h1>
              <p
                style={{
                  fontSize: fs("14px"),
                  color: BRAND.muted,
                  maxWidth: mw("720px"),
                  lineHeight: 1.65,
                  margin: sp("0 0 22px 0"),
                  ...openHead,
                }}
              >
                White papers and use cases from the Continuum Insights library.
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: sp("24px"), ...openRow }}>
                {insightCategories.map((cat) => {
                  const active = insightFilter === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => {
                        setInsightFilter(cat);
                        const firstMatch =
                          cat === "All"
                            ? INSIGHTS[0]
                            : INSIGHTS.find((i) => i.category === cat);
                        if (firstMatch) setSelectedInsightId(firstMatch.id);
                      }}
                      style={{
                        padding: sp("7px 14px"),
                        borderRadius: "4px",
                        fontSize: fs("12.5px"),
                        fontWeight: 600,
                        cursor: "pointer",
                        border: `1px solid ${active ? BRAND.navy : BRAND.borderStrong}`,
                        backgroundColor: active ? BRAND.navy : BRAND.white,
                        color: active ? BRAND.white : BRAND.navy,
                      }}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {featuredCard}

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "360px 1fr",
                  gap: sp("24px"),
                  alignItems: "start",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {filteredInsights.map((article) => {
                    const selected = activeInsight && article.id === activeInsight.id;
                    return (
                      <button
                        key={article.id}
                        onClick={() => setSelectedInsightId(article.id)}
                        style={{
                          textAlign: "left",
                          padding: sp("16px"),
                          borderRadius: "5px",
                          border: `1px solid ${selected ? BRAND.blue : BRAND.border}`,
                          backgroundColor: selected ? BRAND.blueSoft : BRAND.white,
                          cursor: "pointer",
                        }}
                      >
                        <div
                          style={{
                            fontSize: fs("11px"),
                            fontWeight: 700,
                            color: BRAND.blue,
                            marginBottom: sp("5px"),
                          }}
                        >
                          {article.category} · {article.date}
                        </div>
                        <div
                          style={{
                            fontFamily: SERIF,
                            fontSize: fs("15px"),
                            fontWeight: 700,
                            color: BRAND.navy,
                            lineHeight: 1.35,
                            marginBottom: sp("6px"),
                          }}
                        >
                          {article.title}
                        </div>
                        <div style={{ fontSize: "12px", color: BRAND.muted }}>
                          PDF
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeInsight && (
                  <article
                    style={{
                      backgroundColor: BRAND.grayBg,
                      border: `1px solid ${BRAND.border}`,
                      borderRadius: "6px",
                      padding: isMobile ? sp("20px") : sp("28px"),
                      /* Version 2: the open document stays in view while the list scrolls */
                      position: OPEN_LAYOUT && !isMobile ? "sticky" : "static",
                      top: "16px",
                      alignSelf: "start",
                    }}
                  >
                    <div
                      style={{
                        display: "inline-block",
                        fontSize: fs("11px"),
                        fontWeight: 700,
                        color: BRAND.blue,
                        backgroundColor: BRAND.blueSoft,
                        padding: sp("4px 10px"),
                        borderRadius: "3px",
                        marginBottom: sp("12px"),
                      }}
                    >
                      {activeInsight.category}
                    </div>
                    <h2
                      style={{
                        fontFamily: SERIF,
                        fontSize: isMobile ? fs("20px") : fs("24px"),
                        color: BRAND.navy,
                        margin: sp("0 0 8px 0"),
                        lineHeight: 1.3,
                      }}
                    >
                      {activeInsight.title}
                    </h2>
                    <div
                      style={{
                        fontSize: fs("12.5px"),
                        color: BRAND.muted,
                        marginBottom: sp("18px"),
                        paddingBottom: sp("14px"),
                        borderBottom: `1px solid ${BRAND.border}`,
                      }}
                    >
                      Published {activeInsight.date} · PDF
                    </div>

                    {activeInsight.hosted ? (
                      <>
                        <p
                          style={{
                            fontSize: fs("14px"),
                            lineHeight: 1.7,
                            color: BRAND.ink,
                            margin: sp("0 0 14px 0"),
                          }}
                        >
                          {activeInsight.summary}
                        </p>
                        <div
                          style={{
                            backgroundColor: BRAND.white,
                            border: `1px solid ${BRAND.border}`,
                            borderLeft: `3px solid ${BRAND.navy}`,
                            borderRadius: "4px",
                            padding: sp("16px"),
                            margin: sp("0 0 16px 0"),
                          }}
                        >
                          <div
                            style={{
                              fontSize: fs("11.5px"),
                              fontWeight: 700,
                              textTransform: "uppercase",
                              letterSpacing: "0.08em",
                              color: BRAND.navy,
                              marginBottom: sp("8px"),
                            }}
                          >
                            Key Points
                          </div>
                          <ul
                            style={{
                              margin: 0,
                              paddingLeft: "18px",
                              fontSize: fs("13px"),
                              lineHeight: 1.6,
                              color: BRAND.muted,
                            }}
                          >
                            {activeInsight.points.map((t) => (
                              <li key={t} style={{ marginBottom: "6px" }}>
                                {t}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <a
                          href={activeInsight.url}
                          target="_blank"
                          rel="noreferrer"
                          style={{ fontSize: "13px", fontWeight: 600, color: BRAND.blue }}
                        >
                          Open the PDF ↗
                        </a>
                        {IS_MOCKUP && (
                          <button
                            onClick={() => openArticle(insightSlug(activeInsight))}
                            style={{
                              marginLeft: "18px",
                              background: "none",
                              border: "none",
                              padding: 0,
                              fontSize: "13px",
                              fontWeight: 600,
                              color: BRAND.blue,
                              cursor: "pointer",
                            }}
                          >
                            Read online →
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        <p
                          style={{
                            fontSize: fs("14px"),
                            lineHeight: 1.7,
                            color: BRAND.ink,
                            margin: sp("0 0 14px 0"),
                          }}
                        >
                          Summary and direct link to follow once this document is added. For now
                          it is available in the Insights library on the current Continuum site.
                        </p>
                        <a
                          href={activeInsight.url}
                          target="_blank"
                          rel="noreferrer"
                          style={{ fontSize: "13px", fontWeight: 600, color: BRAND.blue }}
                        >
                          Open in the Insights library ↗
                        </a>
                      </>
                    )}

                    <div style={{ marginTop: "20px" }}>
                      <button
                        onClick={() => {
                          setFormTopic(activeInsight.title);
                          navigate("contact");
                        }}
                        style={{
                          backgroundColor: BRAND.navy,
                          color: BRAND.white,
                          border: "none",
                          borderRadius: "4px",
                          padding: sp("10px 18px"),
                          fontSize: fs("13px"),
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Discuss This Topic With Our Team →
                      </button>
                    </div>
                  </article>
                )}
              </div>
            </div>
          </main>
        )}

        {/* ==================== PRIVACY POLICY / TERMS OF USE ==================== */}
        {(page === "privacy" || page === "terms") && (
          <main style={bandPad}>
            <div style={{ ...innerStyle, maxWidth: "860px" }}>
              <div style={eyebrowStyle}>Legal</div>
              <h1
                style={{
                  fontFamily: SERIF,
                  fontSize: isMobile ? fs("26px") : fs("34px"),
                  color: BRAND.navy,
                  margin: sp("0 0 8px 0"),
                }}
              >
                {LEGAL_PAGES[page].title}
              </h1>
              <p style={{ fontSize: "15px", lineHeight: 1.6, color: BRAND.muted, margin: "0 0 18px 0" }}>
                {LEGAL_PAGES[page].intro}
              </p>
              <p
                style={{
                  fontSize: fs("13px"),
                  fontWeight: 600,
                  color: BRAND.navy,
                  margin: sp("0 0 28px 0"),
                }}
              >
                Last revised: {LEGAL_REVISED}
              </p>
              {LEGAL_PAGES[page].sections.map((section, index) => (
                <section key={section.heading} style={{ marginBottom: "26px" }}>
                  <h2
                    style={{
                      fontFamily: SERIF,
                      fontSize: isMobile ? fs("18px") : fs("20px"),
                      color: BRAND.navy,
                      margin: sp("0 0 8px 0"),
                    }}
                  >
                    {index + 1}. {section.heading}
                  </h2>
                  {section.paragraphs.map((text) => (
                    <p
                      key={text}
                      style={{ fontSize: "14.5px", lineHeight: 1.7, color: BRAND.ink, margin: "0 0 10px 0" }}
                    >
                      {text}
                    </p>
                  ))}
                </section>
              ))}
              <button
                onClick={() => navigate(page === "privacy" ? "terms" : "privacy")}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  color: BRAND.blue,
                  fontSize: fs("14px"),
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {page === "privacy" ? "Read the Terms of Use →" : "Read the Privacy Policy →"}
              </button>
            </div>
          </main>
        )}

        {/* ==================== CONTACT PAGE ==================== */}
        {page === "contact" && (
          <main style={bandPad}>
            <div style={innerStyle}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile || OPEN_LAYOUT ? "1fr" : "1fr 1.25fr",
                  gap: sp("32px"),
                  alignItems: "start",
                  ...(OPEN_LAYOUT ? { maxWidth: "860px", margin: "0 auto" } : {}),
                }}
              >
                <div style={OPEN_LAYOUT ? { textAlign: "center" } : undefined}>
                  <div style={OPEN_LAYOUT ? { ...eyebrowStyle, justifyContent: "center" } : eyebrowStyle}>Contact Us</div>
                  <h1
                    style={{
                      fontFamily: SERIF,
                      fontSize: OPEN_LAYOUT ? (isMobile ? "30px" : "48px") : isMobile ? "24px" : "30px",
                      color: BRAND.navy,
                      margin: sp("0 0 12px 0"),
                    }}
                  >
                    Start a Conversation
                  </h1>
                  <p
                    style={{
                      fontSize: OPEN_LAYOUT ? (isMobile ? "17px" : "20px") : "14px",
                      lineHeight: 1.65,
                      color: BRAND.muted,
                      margin: sp("0 0 20px 0"),
                    }}
                  >
                    Connect directly with Continuum Alternative Services to discuss operating model
                    transformation, fund administration oversight, treasury modernization, or AI
                    readiness.
                  </p>

                  <div
                    style={{
                      borderTop: OPEN_LAYOUT ? "none" : `1px solid ${BRAND.border}`,
                      paddingTop: OPEN_LAYOUT ? 0 : "14px",
                      fontSize: fs("13px"),
                      color: BRAND.ink,
                      display: "flex",
                      flexDirection: OPEN_LAYOUT && !isMobile ? "row" : "column",
                      flexWrap: "wrap",
                      justifyContent: "center",
                      gap: OPEN_LAYOUT && !isMobile ? "8px 32px" : sp("6px"),
                    }}
                  >
                    <div>
                      <strong>Location:</strong> New York, NY
                    </div>
                    <div>
                      <strong>Email:</strong>{" "}
                      <a
                        href={`mailto:${EMAIL_ADDRESS}`}
                        style={{ color: BRAND.blue, textDecoration: "none", fontWeight: 600 }}
                      >
                        {EMAIL_ADDRESS}
                      </a>
                    </div>
                    <div>
                      <strong>LinkedIn:</strong>{" "}
                      <a
                        href={LINKEDIN_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: BRAND.blue, textDecoration: "none", fontWeight: 600 }}
                      >
                        Continuum Alternative Services LLC ↗
                      </a>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: BRAND.grayBg,
                    border: `1px solid ${BRAND.border}`,
                    borderRadius: OPEN_LAYOUT ? "14px" : "6px",
                    padding: OPEN_LAYOUT ? (isMobile ? "22px" : "40px") : "24px",
                  }}
                >
                  {formSubmitted ? (
                    <div
                      style={{
                        backgroundColor: BRAND.successBg,
                        border: `1px solid ${BRAND.successBorder}`,
                        color: BRAND.successInk,
                        padding: sp("18px"),
                        borderRadius: "4px",
                        fontSize: fs("13px"),
                        lineHeight: 1.6,
                      }}
                    >
                      <strong>Thank you{formName ? `, ${formName}` : ""}.</strong> We have received your
                      request about <em>{formTopic}</em> and will reply to {formEmail || "your email address"}.
                      <div style={{ marginTop: "12px" }}>
                        <button
                          onClick={() => {
                            setFormMessage("");
                            setFormSubmitted(false);
                          }}
                          style={{
                            backgroundColor: BRAND.white,
                            border: `1px solid ${BRAND.successBorder}`,
                            color: BRAND.successInk,
                            padding: sp("6px 12px"),
                            borderRadius: "4px",
                            fontSize: fs("12px"),
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Send another message
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form
                      onSubmit={async (e: { preventDefault: () => void }) => {
                        e.preventDefault();
                        if (formSending) return;
                        setFormSending(true);
                        setFormError(false);
                        try {
                          const response = await fetch(FORM_ENDPOINT, {
                            method: "POST",
                            headers: { "Content-Type": "application/json", Accept: "application/json" },
                            body: JSON.stringify({
                              access_key: FORM_ACCESS_KEY,
                              subject: `Consultation request: ${formTopic}`,
                              from_name: "Continuum website",
                              name: formName,
                              email: formEmail,
                              "Firm / fund": formFirm,
                              "Area of interest": formTopic,
                              message: formMessage,
                              // Hidden field people never see; automated submissions that fill it are discarded.
                              ...(formTrap ? { botcheck: true } : {}),
                            }),
                          });
                          const result = await response.json().catch(() => null);
                          if (!response.ok || !result || result.success !== true) throw new Error("not sent");
                          setFormSubmitted(true);
                        } catch {
                          setFormError(true);
                        } finally {
                          setFormSending(false);
                        }
                      }}
                      style={{ display: "flex", flexDirection: "column", gap: "12px" }}
                    >
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
                          gap: sp("12px"),
                        }}
                      >
                        <div>
                          <label
                            htmlFor="cas-name"
                            style={{
                              display: "block",
                              fontSize: fs("12px"),
                              fontWeight: 600,
                              color: BRAND.navy,
                              marginBottom: sp("4px"),
                            }}
                          >
                            Full Name
                          </label>
                          <input
                            id="cas-name"
                            type="text"
                            autoComplete="name"
                            required
                            value={formName}
                            onChange={(e: { target: { value: string } }) => setFormName(e.target.value)}
                            placeholder="Jane Doe"
                            style={{
                              width: "100%",
                              boxSizing: "border-box",
                              padding: sp("9px 10px"),
                              border: `1px solid ${BRAND.borderStrong}`,
                              borderRadius: OPEN_LAYOUT ? "10px" : "4px",
                              fontSize: fs("13px"),
                              backgroundColor: BRAND.white,
                            }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="cas-email"
                            style={{
                              display: "block",
                              fontSize: fs("12px"),
                              fontWeight: 600,
                              color: BRAND.navy,
                              marginBottom: sp("4px"),
                            }}
                          >
                            Work Email
                          </label>
                          <input
                            id="cas-email"
                            type="email"
                            autoComplete="email"
                            required
                            value={formEmail}
                            onChange={(e: { target: { value: string } }) => setFormEmail(e.target.value)}
                            placeholder="jane@fund.com"
                            style={{
                              width: "100%",
                              boxSizing: "border-box",
                              padding: sp("9px 10px"),
                              border: `1px solid ${BRAND.borderStrong}`,
                              borderRadius: OPEN_LAYOUT ? "10px" : "4px",
                              fontSize: fs("13px"),
                              backgroundColor: BRAND.white,
                            }}
                          />
                        </div>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
                          gap: sp("12px"),
                        }}
                      >
                        <div>
                          <label
                            htmlFor="cas-firm"
                            style={{
                              display: "block",
                              fontSize: fs("12px"),
                              fontWeight: 600,
                              color: BRAND.navy,
                              marginBottom: sp("4px"),
                            }}
                          >
                            Firm / Fund Name
                          </label>
                          <input
                            id="cas-firm"
                            type="text"
                            autoComplete="organization"
                            value={formFirm}
                            onChange={(e: { target: { value: string } }) => setFormFirm(e.target.value)}
                            placeholder="Example Capital Partners"
                            style={{
                              width: "100%",
                              boxSizing: "border-box",
                              padding: sp("9px 10px"),
                              border: `1px solid ${BRAND.borderStrong}`,
                              borderRadius: OPEN_LAYOUT ? "10px" : "4px",
                              fontSize: fs("13px"),
                              backgroundColor: BRAND.white,
                            }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="cas-topic"
                            style={{
                              display: "block",
                              fontSize: fs("12px"),
                              fontWeight: 600,
                              color: BRAND.navy,
                              marginBottom: sp("4px"),
                            }}
                          >
                            Area of Interest
                          </label>
                          <select
                            id="cas-topic"
                            value={formTopic}
                            onChange={(e: { target: { value: string } }) => setFormTopic(e.target.value)}
                            style={{
                              width: "100%",
                              boxSizing: "border-box",
                              padding: sp("9px 10px"),
                              border: `1px solid ${BRAND.borderStrong}`,
                              borderRadius: OPEN_LAYOUT ? "10px" : "4px",
                              fontSize: fs("13px"),
                              backgroundColor: BRAND.white,
                            }}
                          >
                            {SERVICES.map((c) => (
                              <option key={c.id} value={c.title}>
                                {c.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                            htmlFor="cas-message"
                          style={{
                            display: "block",
                            fontSize: fs("12px"),
                            fontWeight: 600,
                            color: BRAND.navy,
                            marginBottom: sp("4px"),
                          }}
                        >
                          How can we help?
                        </label>
                        <textarea
                            id="cas-message"
                          rows={3}
                          value={formMessage}
                          onChange={(e: { target: { value: string } }) => setFormMessage(e.target.value)}
                          placeholder="Share brief context on your fund strategy, timeline, or operational priorities..."
                          style={{
                            width: "100%",
                            boxSizing: "border-box",
                            padding: sp("9px 10px"),
                            border: `1px solid ${BRAND.borderStrong}`,
                            borderRadius: OPEN_LAYOUT ? "10px" : "4px",
                            fontSize: fs("13px"),
                            backgroundColor: BRAND.white,
                            fontFamily: SANS,
                          }}
                        />
                      </div>

                      <input
                        type="checkbox"
                        name="botcheck"
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        checked={formTrap !== ""}
                        onChange={(e) => setFormTrap(e.target.checked ? "1" : "")}
                        style={{ display: "none" }}
                      />
                      {formError && (
                        <div
                          role="alert"
                          style={{
                            backgroundColor: "#FDF2F2",
                            border: "1px solid #E8B4B4",
                            color: "#8A1F1F",
                            padding: sp("12px 14px"),
                            borderRadius: "4px",
                            fontSize: fs("13px"),
                            lineHeight: 1.55,
                          }}
                        >
                          Your message could not be sent. Please try again, or email us at{" "}
                          <a href={`mailto:${EMAIL_ADDRESS}`} style={{ color: "#8A1F1F", fontWeight: 600 }}>
                            {EMAIL_ADDRESS}
                          </a>
                          .
                        </div>
                      )}
                      <button
                        type="submit"
                        disabled={formSending}
                        style={{
                          opacity: formSending ? 0.7 : 1,
                          backgroundColor: BRAND.navy,
                          color: BRAND.white,
                          border: "none",
                          borderRadius: OPEN_LAYOUT ? "999px" : "4px",
                          padding: OPEN_LAYOUT ? "15px 30px" : "11px 18px",
                          fontSize: fs("13px"),
                          fontWeight: 600,
                          cursor: "pointer",
                          alignSelf: "flex-start",
                        }}
                      >
                        {formSending ? "Sending…" : "Request Consultation"}
                      </button>
                      <p style={{ fontSize: "12px", lineHeight: 1.5, color: BRAND.muted, margin: 0 }}>
                        We use the details you send only to respond to your enquiry. See our{" "}
                        <button
                          type="button"
                          onClick={() => navigate("privacy")}
                          style={{
                            background: "none",
                            border: "none",
                            padding: 0,
                            color: BRAND.blue,
                            fontSize: fs("12px"),
                            cursor: "pointer",
                            textDecoration: "underline",
                          }}
                        >
                          Privacy Policy
                        </button>
                        .
                      </p>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </main>
        )}

        {/* Full-Bleed Institutional Footer */}
        <footer
          style={{
            width: "100%",
            backgroundColor: BRAND.navyDeep,
            color: "#CBD5E1",
            paddingTop: OPEN_LAYOUT ? (isMobile ? "32px" : "44px") : isMobile ? "24px" : "28px",
            paddingBottom: OPEN_LAYOUT ? (isMobile ? "32px" : "44px") : isMobile ? "24px" : "28px",
            fontSize: OPEN_LAYOUT ? "14.5px" : "12px",
            lineHeight: OPEN_LAYOUT ? 1.6 : undefined,
          }}
        >
          <div
            style={{
              ...innerStyle,
              display: "flex",
              flexDirection: isMobile || OPEN_LAYOUT ? "column" : "row",
              alignItems: OPEN_LAYOUT ? "center" : isMobile ? "flex-start" : "center",
              justifyContent: "space-between",
              textAlign: OPEN_LAYOUT ? "center" : undefined,
              gap: OPEN_LAYOUT ? "14px" : "12px",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: OPEN_LAYOUT ? "column" : "row",
                alignItems: "center",
                gap: OPEN_LAYOUT ? "12px" : "10px",
                flexWrap: "wrap",
              }}
            >
              <span>
                <strong style={{ color: BRAND.white, display: OPEN_LAYOUT ? "block" : undefined }}>
                  Continuum Alternative Services LLC
                </strong>
                {OPEN_LAYOUT ? "" : " · "}
                New York, NY ·{" "}
                <a
                  href={`mailto:${EMAIL_ADDRESS}`}
                  style={{ color: BRAND.blueLight, textDecoration: "none" }}
                >
                  {EMAIL_ADDRESS}
                </a>{" "}
                ·{" "}
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: BRAND.blueLight, textDecoration: "none" }}
                >
                  LinkedIn ↗
                </a>
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: OPEN_LAYOUT ? "center" : undefined, gap: OPEN_LAYOUT ? "6px 18px" : "14px", flexWrap: "wrap" }}>
              {(["privacy", "terms"] as const).map((id) => (
                <button
                  key={id}
                  onClick={() => navigate(id)}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    color: BRAND.blueLight,
                    fontSize: OPEN_LAYOUT ? "14.5px" : "12px",
                    cursor: "pointer",
                  }}
                >
                  {LEGAL_PAGES[id].title}
                </button>
              ))}
              <span>© 2026 Continuum Alternative Services LLC. All rights reserved.</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
