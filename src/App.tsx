import { useEffect, useState, type CSSProperties } from "react";

type PageId = "home" | "services" | "approach" | "partnerships" | "team" | "insights" | "contact";
type ViewportMode = "desktop" | "mobile";
type PillarKey = "data" | "processes" | "technology" | "people";
type InsightCategory = "All" | "White Papers" | "Use Cases";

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
  muted: "#64748B",
  successBg: "#ECFDF5",
  successBorder: "#A7F3D0",
  successInk: "#065F46",
};

const SERIF = '"Source Serif 4", Georgia, "Times New Roman", Times, serif';
const SANS = 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const LINKEDIN_URL = "https://www.linkedin.com/company/continuum-alternative-services-llc";
const EMAIL_ADDRESS = "info@continuumaltservices.com";

interface Capability {
  num: string;
  id: string;
  title: string;
  summary: string;
  outcomes: string[];
  deliverables: string[];
}

const CAPABILITIES: Capability[] = [
  {
    num: "01",
    id: "operating-model",
    title: "Operating Model Transformation",
    summary:
      "Design and implement scalable target operating models across accounting, investment operations, treasury, technology, and data.",
    outcomes: [
      "Clear ownership across internal teams and third-party administrators",
      "Institutional governance and documented control frameworks",
      "Scalable workflows built for multi-fund and strategy growth",
    ],
    deliverables: [
      "Current-state diagnostic & target operating model blueprint",
      "Middle/back-office workflow redesign & RACI matrix",
      "Implementation roadmap & executive PMO oversight",
    ],
  },
  {
    num: "02",
    id: "fund-accounting",
    title: "Fund Accounting & NAV",
    summary:
      "Optimize NAV close, financial reporting, post-NAV workflows, and accounting controls with stronger administrator oversight and audit remediation support.",
    outcomes: [
      "Faster, more predictable monthly and quarterly NAV close cycles",
      "Audit-ready valuation, fee, and waterfall validation with workpaper standardization",
      "Reduced reconciliation breaks across custodians and admins",
    ],
    deliverables: [
      "Close calendar compression, control checklists & workpaper standardization",
      "Post-NAV workflow design (reporting & analytics) and waterfall validation",
      "Audit remediation support, LP financial reporting & audit readiness playbooks",
    ],
  },
  {
    num: "03",
    id: "treasury",
    title: "Treasury & Liquidity",
    summary:
      "Modernize cash forecasting, liquidity management, credit-facility workflows, and banking infrastructure.",
    outcomes: [
      "Real-time visibility into fund-level cash and liquidity runway",
      "Controlled borrowing-base and covenant compliance monitoring",
      "Hardened bank entitlements and cash movement controls",
    ],
    deliverables: [
      "13-week & multi-quarter cash forecasting architecture",
      "Subscription line & credit-facility operating workflows",
      "Bank connectivity, entitlement governance & wire controls",
    ],
  },
  {
    num: "04",
    id: "technology-data",
    title: "Technology & Data",
    summary:
      "Assess and modernize the technology architecture supporting the investment platform, post-NAV reporting workflows, integrations, and enterprise data strategy.",
    outcomes: [
      "Unified golden-source data across portfolio, accounting, and LP reporting",
      "Vendor-agnostic system selection with clear ROI",
      "Elimination of brittle spreadsheet-driven handoffs",
    ],
    deliverables: [
      "Platform architecture, data lineage & post-NAV workflow design",
      "RFP management & vendor evaluation (GL, loan, portfolio systems)",
      "API integration, workpaper standardization & enterprise data blueprint",
    ],
  },
  {
    num: "05",
    id: "fund-admin",
    title: "Fund Administration & Oversight",
    summary:
      "Support administrator selection, transition, and ongoing governance with measurable SLAs and performance metrics.",
    outcomes: [
      "De-risked administrator onboarding and parallel-run transitions",
      "Objective KPI/SLA scorecards holding service providers accountable",
      "Clear delineation between shadow accounting and oversight",
    ],
    deliverables: [
      "Administrator RFP, scoring model & contract negotiation support",
      "Transition playbook, data migration & parallel close governance",
      "Ongoing oversight operating model & quarterly service reviews",
    ],
  },
  {
    num: "06",
    id: "ai-automation",
    title: "Automation & AI",
    summary:
      "Identify and implement practical, governed AI and automation across data ingestion, reconciliations, and exception management.",
    outcomes: [
      "Reduced manual effort across NAV, cash, and loan lifecycle events",
      "Human-in-the-loop controls aligned with LP and regulatory expectations",
      "Prioritized use cases tied to measurable operational ROI",
    ],
    deliverables: [
      "AI readiness & high-value use-case opportunity assessment",
      "Exception-based reconciliation & document ingestion workflows",
      "AI governance, audit trail & model risk control framework",
    ],
  },
  {
    num: "07",
    id: "investment-diligence",
    title: "Investment & Operating Diligence",
    summary:
      "Independent, operator-led due diligence for private equity deals across operating platforms, service providers, and financing structures.",
    outcomes: [
      "Clear visibility into pre-close operating risk, leverage, and scalability",
      "Objective trade finance and working capital structure review",
      "End-to-end credit facility lifecycle evaluation prior to commitment",
    ],
    deliverables: [
      "Operating platform, service-provider & financing structure assessment",
      "Trade finance, working capital & credit facility lifecycle review",
      "Investment/Operating Committee–ready due diligence narratives and risk assessments",
    ],
  },
  {
    num: "08",
    id: "specialty-finance",
    title: "Specialty Finance Advisory",
    summary:
      "Design and evaluate accounts receivable finance, supply chain finance, and working capital programs integrated with treasury and operational controls.",
    outcomes: [
      "Improved liquidity and cash conversion through DSO and DPO optimization",
      "Disciplined risk, eligibility, and concentration oversight",
      "Seamless alignment between specialty finance programs and treasury controls",
    ],
    deliverables: [
      "Accounts receivable finance (true-sale, non-recourse) program evaluation",
      "Supply chain finance program design & DSO/DPO optimization roadmap",
      "Risk, eligibility & concentration analysis integrated with treasury and controls",
    ],
  },
];

const CORE_VALUES = [
  {
    title: "Independence",
    detail: "Non-biased assessments free from vendor, administrator, or product conflicts.",
  },
  {
    title: "Institutional Rigor",
    detail: "Standards aligned with Investment Committees, LPs, auditors, and regulators.",
  },
  {
    title: "Operational Depth",
    detail: "First-hand operating experience across private equity and private credit platforms.",
  },
  {
    title: "Focused Execution",
    detail: "Speed to insight paired with practical, hands-on implementation.",
  },
  {
    title: "Outcome Orientation",
    detail: "Measurable improvements in performance, control, and institutional scalability.",
  },
];

const ENGAGEMENT_MODELS = [
  {
    label: "Model 01",
    title: "Discovery",
    detail:
      "Targeted diagnostic engagements to surface operating risk, control gaps, and a defined scope for deeper execution.",
  },
  {
    label: "Model 02",
    title: "Project-Based",
    detail:
      "Focused, milestone-driven delivery across diligence, administrator transitions, close acceleration, or technology modernization.",
  },
  {
    label: "Model 03",
    title: "Ongoing Advisory",
    detail:
      "Sustained senior practitioner counsel and governance oversight as AUM, fund structures, and platform complexity grow.",
  },
];

const FOUR_PILLARS: Record<
  PillarKey,
  { label: string; headline: string; detail: string }
> = {
  data: {
    label: "Data",
    headline: "Golden-Source Data & Lineage",
    detail:
      "Establish governed, reconciled data pipelines across custodians, fund administrators, loan systems, and LP reporting.",
  },
  processes: {
    label: "Processes",
    headline: "Controlled, Exception-Based Workflows",
    detail:
      "Standardize NAV close, treasury, cash, and investment lifecycle processes with clear accountability and audit trails.",
  },
  technology: {
    label: "Technology",
    headline: "Modern, Integrated Architecture",
    detail:
      "Align accounting, portfolio, treasury, and reporting platforms through clean APIs without vendor lock-in.",
  },
  people: {
    label: "People",
    headline: "Senior Governance & Operating Ownership",
    detail:
      "Clarify roles between internal finance/ops teams and external service providers so institutional knowledge scales.",
  },
};

const PLATFORM_STAGES = [
  { step: "01", label: "Investments", detail: "Deal & loan lifecycle capture" },
  { step: "02", label: "Operations", detail: "Trade, middle & back-office workflows" },
  { step: "03", label: "Treasury", detail: "Cash, facilities & liquidity controls" },
  { step: "04", label: "Accounting & NAV", detail: "Close, valuations & waterfalls" },
  { step: "05", label: "Data & Technology", detail: "Integrations, golden source & AI" },
  { step: "06", label: "Reporting & Oversight", detail: "LP reporting & admin governance" },
];

const APPROACH_PHASES = [
  {
    phase: "Phase 01",
    shorthand: "Diagnose",
    title: "Diagnostic & Target Operating Model",
    duration: "Discovery & Alignment",
    description:
      "Rapid, senior-led assessment of current workflows, controls, service providers, and data architecture to pinpoint operational bottlenecks and risk.",
    bullets: [
      "Stakeholder interviews across CFO, COO, and investment teams",
      "End-to-end process, control, and technology gap analysis",
      "Prioritized target operating model and business case",
    ],
    deliverables: [
      "Executive summary of findings",
      "Defined scope for deeper engagement",
    ],
  },
  {
    phase: "Phase 02",
    shorthand: "Design",
    title: "Design & Hands-On Implementation",
    duration: "Execution",
    description:
      "Practitioner-led execution alongside your team and service providers—translating strategy into working workflows, systems, and governed processes.",
    bullets: [
      "Administrator transitions, system implementations, and integrations",
      "Treasury, NAV close, and reconciliation workflow buildout",
      "Controlled AI and automation deployment with clear audit trails",
    ],
    deliverables: [
      "Investment/Operating Committee–ready (IC/OC-ready) report",
      "Target workflow, system, and control implementation playbooks",
    ],
  },
  {
    phase: "Phase 03",
    shorthand: "Deliver",
    title: "Controls, Governance & Institutional Scale",
    duration: "Embed & Sustain",
    description:
      "Embed KPIs, SLAs, and operating playbooks so your platform scales smoothly across new funds, strategies, and LP due diligence.",
    bullets: [
      "Service-provider SLA scorecards and oversight cadence",
      "Documented SOPs, control matrices, and team enablement",
      "Ongoing advisory support as AUM and complexity grow",
    ],
    deliverables: [
      "SLA scorecards, governance cadence & operating SOPs",
      "Ongoing advisory and oversight handoff",
    ],
  },
];

interface TeamMember {
  name: string;
  role: string;
  focus: string;
  initials: string;
  accent: string;
  photoUrl: string;
  bio: string;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    name: "Jim Wilk",
    role: "Founder",
    focus: "Private Markets Operations, Accounting, Treasury & Technology",
    initials: "JW",
    accent: "#1D63B8",
    photoUrl:
      "https://static.wixstatic.com/media/806fd1_0ac094a5f6e24829ac269a59b3158d8f~mv2.png/v1/crop/x_35,y_40,w_520,h_580/fill/w_240,h_240,al_c,q_85,enc_jpeg/headshot.jpg",
    bio: "Founder of Continuum Alternative Services with 20+ years in private markets operations and treasury. Advises private equity sponsors, private credit funds, and alternative investment managers on operating model transformation, NAV process acceleration, treasury optimization, administrator oversight, and technology modernization.",
  },
  {
    name: "Kelly Adams",
    role: "Senior Advisor",
    focus: "Data Governance & Technology",
    initials: "KA",
    accent: "#2563EB",
    photoUrl:
      "https://static.wixstatic.com/media/806fd1_05a312b4b4614958becc1256479cbfb7~mv2.png/v1/crop/x_40,y_175,w_480,h_540/fill/w_240,h_240,al_c,q_85,enc_jpeg/headshot.jpg",
    bio: "40+ years across asset management, financial technology, and data architecture. Former Director and Global Head of Data Governance at Aflac Global Investments, with senior leadership roles at AIG ($350B portfolio), FX Concepts, Indus Valley Partners, Deutsche Bank, and Morgan Stanley.",
  },
  {
    name: "Adam Alesandro",
    role: "Strategic Technology Advisor",
    focus: "Technology, Data & AI",
    initials: "AA",
    accent: "#1A325C",
    photoUrl:
      "https://static.wixstatic.com/media/806fd1_b1a9e4468d1f450bafe681d81f29453b~mv2.png/v1/crop/x_35,y_180,w_480,h_540/fill/w_240,h_240,al_c,q_85,enc_jpeg/headshot.jpg",
    bio: "Founder and Principal of Elevenscale with 20+ years of alternative investment technology leadership across private equity, private credit, hedge funds, and fund administration. Previously held senior technology roles at Steadfast Financial, HedgeServ, and Stonegate Global Fund Services.",
  },
  {
    name: "Eric Konigsberg, FRM, PRM, CPM",
    role: "Senior Advisor",
    focus: "Alternative Investments & Operating Strategy",
    initials: "EK",
    accent: "#1D63B8",
    photoUrl:
      "https://static.wixstatic.com/media/806fd1_2011918c277341c7acf8a5d49e3c2bc0~mv2.png/v1/crop/x_25,y_30,w_395,h_445/fill/w_240,h_240,al_c,q_85,enc_jpeg/headshot.jpg",
    bio: "20+ years across asset management, alternative investments, investment risk, and operating transformation. Former Managing Director and COO of Rockefeller Asset Management ($16B+ division), with prior senior leadership roles at Fiera Capital and Larch Lane Advisors.",
  },
  {
    name: "Stuart Thomson",
    role: "Senior Advisor",
    focus: "Investment Technology & Operations",
    initials: "ST",
    accent: "#233F70",
    photoUrl:
      "https://static.wixstatic.com/media/806fd1_38ad975e0802434f8586f9d5cea381c9~mv2.png/v1/crop/x_35,y_175,w_485,h_545/fill/w_240,h_240,al_c,q_85,enc_jpeg/headshot.jpg",
    bio: "30+ years in investment-management technology, portfolio accounting, and operations transformation. Previously led global multi-year platform implementations at SimCorp and held transformation leadership roles at OppenheimerFunds, EY, and Sapient Global Markets.",
  },
  {
    name: "Michael F. James, MBA",
    role: "Senior Advisor",
    focus: "Fund Accounting & Financial Operations",
    initials: "MJ",
    accent: "#1D63B8",
    photoUrl:
      "https://static.wixstatic.com/media/806fd1_ac5e0f98a8874b2b8db42afa06d8a7f7~mv2.png/v1/crop/x_35,y_40,w_520,h_580/fill/w_240,h_240,al_c,q_85,enc_jpeg/headshot.jpg",
    bio: "Founder of Winstone Advisory with 20+ years in fund accounting and financial reporting. Spent 12+ years at FIS Global (Investran) as Principal and Head of Financial Reporting for Private Equity advising Bain Capital, Goldman Sachs, Apollo, KKR, Blackstone, and TPG; earlier at EY and KPMG.",
  },
];

const PARTNER_CATEGORIES = [
  {
    short: "Liquidity & Treasury",
    title: "Liquidity, Treasury & Financing Platforms",
    desc: "Cash visibility, facility administration, and banking connectivity solutions.",
  },
  {
    short: "Accounting & Loan GL",
    title: "Accounting, G/L & Loan Management Systems",
    desc: "Institutional partnership accounting, portfolio, and private credit loan platforms.",
  },
  {
    short: "Data & Intelligence",
    title: "Data Aggregation & Intelligence Layer",
    desc: "Enterprise data warehouses, golden-source reconciliation, and API integration layers.",
  },
  {
    short: "Investor Analytics",
    title: "Fund & Investor Data Analytics",
    desc: "LP reporting portals, performance attribution, and executive dashboards.",
  },
  {
    short: "Credit & Collateral",
    title: "Credit, Collateral & Portfolio Monitoring",
    desc: "Covenant tracking, borrowing-base validation, and borrower financial ingestion.",
  },
  {
    short: "Operating Advisors",
    title: "Specialist Operating Advisors",
    desc: "Vetted domain specialists brought in seamlessly when engagements require niche depth.",
  },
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

const INSIGHTS_BASE = "/continuum-redesign-mockup/insights/";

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

const CASE_VIGNETTES = [
  {
    tag: "Private Credit Manager",
    metric: "Illustrative",
    title: "Accelerated Quarterly NAV Close & Hardened Cash Controls",
    detail:
      "Redesigned administrator oversight, automated daily cash and loan reconciliations, and established borrowing-base governance across a multi-strategy credit platform.",
  },
  {
    tag: "Middle-Market PE Sponsor",
    metric: "Illustrative",
    title: "De-Risked Fund Administrator Transition",
    detail:
      "Led vendor RFP, parallel close governance, and data migration.",
  },
  {
    tag: "Alternative Asset Manager",
    metric: "Illustrative",
    title: "Enterprise Data & Governed AI Roadmap",
    detail:
      "Unified portfolio, accounting, and treasury data feeds and deployed human-in-the-loop exception management for investor reporting.",
  },
];

/* ==================== REBUILT ORIGINAL CONTINUUM VISUALS ==================== */

function ContinuumEmblem({ size = 34, inverted = false }: { size?: number; inverted?: boolean }) {
  const primary = inverted ? BRAND.white : BRAND.navy;
  const accent = inverted ? BRAND.blueLight : BRAND.blue;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label="Continuum Alternative Services hexagonal emblem"
      style={{ display: "block", flexShrink: 0 }}
    >
      <polygon
        points="24,3 42,13.5 42,34.5 24,45 6,34.5 6,13.5"
        fill="none"
        stroke={primary}
        strokeWidth="2.4"
      />
      <path
        d="M14,19 L24,13 L33,18.5"
        fill="none"
        stroke={accent}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points="35,19.5 31,14.5 29.5,20" fill={accent} />
      <path
        d="M35,23 L35,31 L25.5,36.5"
        fill="none"
        stroke={primary}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points="23.5,37.5 29.5,37 26.5,32.5" fill={primary} />
      <path
        d="M21,35.5 L13,31 L13,22.5"
        fill="none"
        stroke={accent}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points="13,20 9.8,24.8 16.2,24.8" fill={accent} />
      <circle cx="24" cy="24" r="3" fill={primary} />
    </svg>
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
    const timer = setTimeout(() => {
      onComplete();
    }, 3950);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      className="cas-intro-overlay"
      role="status"
      aria-label="Continuum Alternative Services intro animation"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 50,
        backgroundColor: "rgba(246, 248, 251, 0.94)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        paddingTop: isMobile ? "72px" : "104px",
        paddingLeft: isMobile ? 0 : "clamp(24px, 4vw, 64px)",
        paddingRight: isMobile ? 0 : "clamp(24px, 4vw, 64px)",
        boxSizing: "border-box",
      }}
    >
      <style>{`
        @keyframes casIntroHex {
          from { stroke-dashoffset: 132; opacity: 0.2; }
          to { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes casIntroArc {
          from { stroke-dashoffset: 36; opacity: 0; }
          to { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes casIntroPop {
          0% { opacity: 0; transform: scale(0.6); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes casIntroSpin {
          0% { transform: rotate(-28deg) scale(0.92); opacity: 0; }
          35% { opacity: 1; }
          100% { transform: rotate(0deg) scale(1); opacity: 1; }
        }
        @keyframes casIntroWordmark {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes casIntroRule {
          from { transform: scaleX(0); opacity: 0; }
          to { transform: scaleX(1); opacity: 1; }
        }
        @keyframes casIntroExit {
          0%, 77% { opacity: 1; transform: scale(1); }
          100% { opacity: 0; transform: scale(1.015); pointer-events: none; }
        }
        .cas-intro-overlay {
          animation: casIntroExit 3.95s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
        .cas-intro-emblem {
          transform-origin: center;
          animation: casIntroSpin 1.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .cas-intro-hex {
          stroke-dasharray: 132;
          stroke-dashoffset: 132;
          animation: casIntroHex 1.05s ease-out 0.1s forwards;
        }
        .cas-intro-arc-1 {
          stroke-dasharray: 36;
          stroke-dashoffset: 36;
          animation: casIntroArc 0.62s ease-out 0.72s forwards;
        }
        .cas-intro-arc-2 {
          stroke-dasharray: 36;
          stroke-dashoffset: 36;
          animation: casIntroArc 0.62s ease-out 1.02s forwards;
        }
        .cas-intro-arc-3 {
          stroke-dasharray: 36;
          stroke-dashoffset: 36;
          animation: casIntroArc 0.62s ease-out 1.32s forwards;
        }
        .cas-intro-head-1 { opacity: 0; transform-origin: 32px 18px; animation: casIntroPop 0.35s ease-out 1.12s forwards; }
        .cas-intro-head-2 { opacity: 0; transform-origin: 26px 36px; animation: casIntroPop 0.35s ease-out 1.42s forwards; }
        .cas-intro-head-3 { opacity: 0; transform-origin: 13px 23px; animation: casIntroPop 0.35s ease-out 1.72s forwards; }
        .cas-intro-core { opacity: 0; transform-origin: 24px 24px; animation: casIntroPop 0.4s ease-out 1.55s forwards; }
        .cas-intro-title { opacity: 0; animation: casIntroWordmark 0.72s ease-out 1.65s forwards; }
        .cas-intro-rule { transform-origin: center; animation: casIntroRule 0.6s ease-out 1.92s both; }
        .cas-intro-sub { opacity: 0; animation: casIntroWordmark 0.72s ease-out 2.02s forwards; }
        @media (prefers-reduced-motion: reduce) {
          .cas-intro-overlay { animation: casIntroExit 1s ease-out forwards; }
          .cas-intro-emblem, .cas-intro-hex, .cas-intro-arc-1, .cas-intro-arc-2, .cas-intro-arc-3,
          .cas-intro-head-1, .cas-intro-head-2, .cas-intro-head-3, .cas-intro-core,
          .cas-intro-title, .cas-intro-rule, .cas-intro-sub {
            animation: none;
            opacity: 1;
            stroke-dashoffset: 0;
          }
        }
      `}</style>

      <div
        style={{
          width: "100%",
          /* Match the page content column (innerStyle), not the full screen */
          maxWidth: isMobile ? "none" : "calc(1320px - 2 * clamp(24px, 4vw, 64px))",
          borderRadius: isMobile ? 0 : "6px",
          backgroundColor: BRAND.navyDeep,
          borderTop: `1px solid ${BRAND.navySoft}`,
          borderBottom: `1px solid ${BRAND.navySoft}`,
          padding: isMobile ? "36px 20px 28px" : "48px clamp(24px, 4vw, 64px) 36px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            maxWidth: isMobile ? "none" : "1320px",
            margin: "0 auto",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div className="cas-intro-emblem" style={{ marginBottom: "24px" }}>
            <svg
              width={isMobile ? 128 : 168}
              height={isMobile ? 128 : 168}
              viewBox="0 0 48 48"
              aria-hidden="true"
              style={{ display: "block" }}
            >
              <polygon
                className="cas-intro-hex"
                points="24,3 42,13.5 42,34.5 24,45 6,34.5 6,13.5"
                fill="none"
                stroke={BRAND.white}
                strokeWidth="2"
              />
              <path
                className="cas-intro-arc-1"
                d="M14,19 L24,13 L33,18.5"
                fill="none"
                stroke={BRAND.blueLight}
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polygon
                className="cas-intro-head-1"
                points="35,19.5 31,14.5 29.5,20"
                fill={BRAND.blueLight}
              />
              <path
                className="cas-intro-arc-2"
                d="M35,23 L35,31 L25.5,36.5"
                fill="none"
                stroke={BRAND.white}
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polygon
                className="cas-intro-head-2"
                points="23.5,37.5 29.5,37 26.5,32.5"
                fill={BRAND.white}
              />
              <path
                className="cas-intro-arc-3"
                d="M21,35.5 L13,31 L13,22.5"
                fill="none"
                stroke={BRAND.blueLight}
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polygon
                className="cas-intro-head-3"
                points="13,20 9.8,24.8 16.2,24.8"
                fill={BRAND.blueLight}
              />
              <circle className="cas-intro-core" cx="24" cy="24" r="3" fill={BRAND.white} />
            </svg>
          </div>

          <div
            className="cas-intro-title"
            style={{
              fontFamily: SERIF,
              fontSize: isMobile ? "22px" : "28px",
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: BRAND.white,
              textAlign: "center",
            }}
          >
            CONTINUUM
          </div>

          <div
            className="cas-intro-rule"
            style={{
              width: "72px",
              height: "1.5px",
              backgroundColor: BRAND.blueMid,
              margin: "12px 0",
            }}
          />

          <div
            className="cas-intro-sub"
            style={{
              fontSize: isMobile ? "10.5px" : "11.5px",
              fontWeight: 600,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: BRAND.blueLight,
              textAlign: "center",
            }}
          >
            Alternative Services
          </div>

          <button
            onClick={onComplete}
            style={{
              marginTop: "28px",
              backgroundColor: "transparent",
              border: `1px solid ${BRAND.navySoft}`,
              color: "#94A3B8",
              borderRadius: "4px",
              padding: "5px 12px",
              fontSize: "11px",
              fontWeight: 500,
              letterSpacing: "0.06em",
              cursor: "pointer",
            }}
          >
            Skip Intro
          </button>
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
  const nodes: { key: PillarKey; cx: number; cy: number; label: string }[] = [
    { key: "data", cx: 210, cy: 62, label: "DATA" },
    { key: "processes", cx: 358, cy: 210, label: "PROCESSES" },
    { key: "technology", cx: 210, cy: 358, label: "TECHNOLOGY" },
    { key: "people", cx: 62, cy: 210, label: "PEOPLE" },
  ];

  const activeData = FOUR_PILLARS[activePillar];

  return (
    <div
      style={{
        backgroundColor: BRAND.grayBg,
        border: `1px solid ${BRAND.border}`,
        borderRadius: "6px",
        padding: "18px",
      }}
    >
      <svg
        viewBox="0 0 420 420"
        role="img"
        aria-label="Interactive four-pillar diagram: Data, Processes, Technology, and People orbiting a connected operating intelligence hub"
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
          [104, 104],
          [316, 104],
          [316, 316],
          [104, 316],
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
                transform={`translate(${node.cx - 12}, ${node.cy - 28})`}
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
                {node.key === "people" && (
                  <>
                    <circle cx="12" cy="8" r="3" />
                    <path d="M6.5 18.5c.4-2.8 2.6-4.5 5.5-4.5s5.1 1.7 5.5 4.5" />
                    <circle cx="5.5" cy="10.5" r="2" />
                    <circle cx="18.5" cy="10.5" r="2" />
                  </>
                )}
              </g>
              <text
                x={node.cx}
                y={node.cy + 14}
                textAnchor="middle"
                fill={isSelected ? BRAND.white : BRAND.navy}
                fontSize="10.5"
                fontFamily={SANS}
                fontWeight="700"
                letterSpacing="0.8"
              >
                {node.label}
              </text>
              <rect
                x={node.cx - 14}
                y={node.cy + 22}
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
          borderRadius: "4px",
          padding: "12px 14px",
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
            {activeData.label} Pillar · {activeData.headline}
          </span>
          <span style={{ fontSize: "10.5px", color: BRAND.muted }}>Click nodes to inspect</span>
        </div>
        <p style={{ fontSize: "12.5px", lineHeight: 1.55, color: BRAND.ink, margin: 0 }}>
          {activeData.detail}
        </p>
      </div>
    </div>
  );
}

/** Dedicated Governed AI & Automation Workflow Schematic for Advisory Services -> Automation & AI */
function AiGovernanceVisual({ isMobile }: { isMobile: boolean }) {
  const stages = [
    {
      num: "01",
      title: "Document & Data Ingestion",
      detail: "Loan notices, borrower financials, cash files, and admin feeds parsed with lineage.",
    },
    {
      num: "02",
      title: "Exception & Break Triage",
      detail: "Automated tie-outs surface NAV, accrual, and cash discrepancies before close.",
    },
    {
      num: "03",
      title: "Governed Sign-Off",
      detail: "Controller human-in-the-loop approval with immutable LP- and SEC-ready audit trails.",
    },
  ];

  return (
    <div
      style={{
        backgroundColor: BRAND.navy,
        color: BRAND.white,
        borderRadius: "6px",
        padding: isMobile ? "16px" : "20px",
        marginBottom: "20px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "8px",
          borderBottom: `1px solid ${BRAND.navySoft}`,
          paddingBottom: "10px",
          marginBottom: "14px",
        }}
      >
        <span style={{ fontSize: "11.5px", fontWeight: 700, letterSpacing: "0.08em" }}>
          GOVERNED AI CONTROL ARCHITECTURE
        </span>
        <span style={{ fontSize: "11px", color: BRAND.blueLight }}>
          Human-in-the-Loop · Auditable · Vendor-Agnostic
        </span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
          gap: "12px",
        }}
      >
        {stages.map((s) => (
          <div
            key={s.num}
            style={{
              backgroundColor: BRAND.navyMuted,
              border: `1px solid ${BRAND.navySoft}`,
              borderTop: `3px solid ${BRAND.blueMid}`,
              borderRadius: "4px",
              padding: "14px",
            }}
          >
            <div
              style={{
                fontSize: "10px",
                fontWeight: 700,
                fontFamily: "monospace",
                color: BRAND.blueLight,
                marginBottom: "5px",
              }}
            >
              STAGE {s.num}
            </div>
            <div
              style={{
                fontFamily: SERIF,
                fontSize: "14.5px",
                fontWeight: 700,
                color: BRAND.white,
                marginBottom: "6px",
              }}
            >
              {s.title}
            </div>
            <p style={{ fontSize: "12px", lineHeight: 1.5, color: "#CBD5E1", margin: 0 }}>
              {s.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function TechLoopVisual() {
  const steps = [
    { x: 260, y: 40, title: "DECIDE", sub: ["Smarter decisions", "with governed insights"] },
    { x: 436, y: 126, title: "ACT", sub: ["Automate & execute", "with confidence"] },
    { x: 260, y: 212, title: "MEASURE", sub: ["Monitor controls &", "continuously improve"] },
    { x: 84, y: 126, title: "INTEGRATE", sub: ["Unify systems &", "golden-source data"] },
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

function ExecutiveDashboardPreview({ capabilityId }: { capabilityId: string }) {
  if (capabilityId === "treasury") {
    return (
      <div
        style={{
          backgroundColor: BRAND.navy,
          color: BRAND.white,
          borderRadius: "6px",
          padding: "18px",
          marginBottom: "20px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: `1px solid ${BRAND.navySoft}`,
            paddingBottom: "10px",
            marginBottom: "14px",
          }}
        >
          <span style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.06em" }}>
            TREASURY &amp; LIQUIDITY CONTROL VIEW
          </span>
          <span style={{ fontSize: "11px", color: BRAND.blueLight }}>Illustrative Institutional KPIs</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
          <div style={{ backgroundColor: BRAND.navyMuted, padding: "12px", borderRadius: "4px" }}>
            <div style={{ fontSize: "10.5px", color: "#CBD5E1" }}>Total Cash Position</div>
            <div style={{ fontFamily: SERIF, fontSize: "20px", fontWeight: 700, marginTop: "4px" }}>
              $2.48B
            </div>
            <div style={{ fontSize: "11px", color: BRAND.blueLight, marginTop: "2px" }}>
              Multi-entity live visibility
            </div>
          </div>
          <div style={{ backgroundColor: BRAND.navyMuted, padding: "12px", borderRadius: "4px" }}>
            <div style={{ fontSize: "10.5px", color: "#CBD5E1" }}>Facility Utilization</div>
            <div style={{ fontFamily: SERIF, fontSize: "20px", fontWeight: 700, marginTop: "4px" }}>
              38%
            </div>
            <div style={{ fontSize: "11px", color: BRAND.blueLight, marginTop: "2px" }}>
              $1.24B drawn / $3.24B avail.
            </div>
          </div>
          <div style={{ backgroundColor: BRAND.navyMuted, padding: "12px", borderRadius: "4px" }}>
            <div style={{ fontSize: "10.5px", color: "#CBD5E1" }}>Covenant Headroom</div>
            <div style={{ fontFamily: SERIF, fontSize: "20px", fontWeight: 700, marginTop: "4px" }}>
              Compliant
            </div>
            <div style={{ fontSize: "11px", color: BRAND.blueLight, marginTop: "2px" }}>
              2.1x leverage · 4.7x coverage
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (capabilityId === "fund-accounting" || capabilityId === "fund-admin") {
    return (
      <div
        style={{
          backgroundColor: BRAND.navy,
          color: BRAND.white,
          borderRadius: "6px",
          padding: "18px",
          marginBottom: "20px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: `1px solid ${BRAND.navySoft}`,
            paddingBottom: "10px",
            marginBottom: "14px",
          }}
        >
          <span style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.06em" }}>
            NAV &amp; ADMINISTRATOR OVERSIGHT DASHBOARD
          </span>
          <span style={{ fontSize: "11px", color: BRAND.blueLight }}>Illustrative Control Scorecard</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
          <div style={{ backgroundColor: BRAND.navyMuted, padding: "12px", borderRadius: "4px" }}>
            <div style={{ fontSize: "10.5px", color: "#CBD5E1" }}>Reporting Timeliness</div>
            <div style={{ fontFamily: SERIF, fontSize: "20px", fontWeight: 700, marginTop: "4px" }}>
              98.4%
            </div>
            <div style={{ fontSize: "11px", color: BRAND.blueLight, marginTop: "2px" }}>
              On-time LP &amp; close delivery
            </div>
          </div>
          <div style={{ backgroundColor: BRAND.navyMuted, padding: "12px", borderRadius: "4px" }}>
            <div style={{ fontSize: "10.5px", color: "#CBD5E1" }}>Open Reconciliation Breaks</div>
            <div style={{ fontFamily: SERIF, fontSize: "20px", fontWeight: 700, marginTop: "4px" }}>
              -42%
            </div>
            <div style={{ fontSize: "11px", color: BRAND.blueLight, marginTop: "2px" }}>
              Daily exception triage
            </div>
          </div>
          <div style={{ backgroundColor: BRAND.navyMuted, padding: "12px", borderRadius: "4px" }}>
            <div style={{ fontSize: "10.5px", color: "#CBD5E1" }}>Data Quality Score</div>
            <div style={{ fontFamily: SERIF, fontSize: "20px", fontWeight: 700, marginTop: "4px" }}>
              99.2%
            </div>
            <div style={{ fontSize: "11px", color: BRAND.blueLight, marginTop: "2px" }}>
              Validated across admin &amp; GL
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (capabilityId === "operating-model") {
    return (
      <div
        style={{
          backgroundColor: BRAND.navy,
          color: BRAND.white,
          borderRadius: "6px",
          padding: "18px",
          marginBottom: "20px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: `1px solid ${BRAND.navySoft}`,
            paddingBottom: "10px",
            marginBottom: "14px",
          }}
        >
          <span style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.06em" }}>
            MIDDLE &amp; BACK OFFICE READINESS SCORECARD
          </span>
          <span style={{ fontSize: "11px", color: BRAND.blueLight }}>Illustrative Target Benchmarks</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px" }}>
          {[
            { k: "99.6%", v: "NAV Accuracy" },
            { k: "98.1%", v: "Auto-Rec Rate" },
            { k: "96.7%", v: "Break Resolution" },
            { k: "97.7%", v: "Close Timeliness" },
          ].map((m) => (
            <div key={m.v} style={{ backgroundColor: BRAND.navyMuted, padding: "10px", borderRadius: "4px" }}>
              <div style={{ fontFamily: SERIF, fontSize: "18px", fontWeight: 700 }}>{m.k}</div>
              <div style={{ fontSize: "10.5px", color: "#CBD5E1", marginTop: "2px" }}>{m.v}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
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

function ServicesBannerVisual() {
  return (
    <svg
      viewBox="0 0 920 156"
      role="img"
      aria-label="End-to-end private markets operating architecture schematic"
      style={{
        width: "100%",
        height: "auto",
        display: "block",
        borderRadius: "6px",
        border: `1px solid ${BRAND.border}`,
        marginBottom: "24px",
      }}
    >
      <rect width="920" height="156" fill={BRAND.navy} />
      <g stroke={BRAND.navyMuted} strokeWidth="1">
        <line x1="0" y1="39" x2="920" y2="39" />
        <line x1="0" y1="78" x2="920" y2="78" />
        <line x1="0" y1="117" x2="920" y2="117" />
      </g>
      <text
        x="28"
        y="34"
        fill={BRAND.blueLight}
        fontSize="10"
        fontFamily={SANS}
        fontWeight="700"
        letterSpacing="1.6"
      >
        END-TO-END OPERATING ARCHITECTURE
      </text>
      <text x="28" y="60" fill={BRAND.white} fontSize="20" fontFamily={SERIF} fontWeight="700">
        Aligned Controls Across Every Fund Function
      </text>
      {["Investments", "Operations", "Treasury", "Accounting", "Data & AI", "Oversight"].map(
        (lbl, i) => {
          const x = 28 + i * 146;
          return (
            <g key={lbl} transform={`translate(${x}, 82)`}>
              <rect
                width="134"
                height="48"
                rx="4"
                fill={BRAND.navyMuted}
                stroke={BRAND.blueMid}
                strokeWidth="1"
              />
              <text
                x="12"
                y="20"
                fill={BRAND.blueLight}
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                0{i + 1}
              </text>
              <text x="12" y="36" fill={BRAND.white} fontSize="11.5" fontFamily={SANS} fontWeight="600">
                {lbl}
              </text>
            </g>
          );
        }
      )}
    </svg>
  );
}

function ApproachVisual() {
  return (
    <svg
      viewBox="0 0 920 156"
      role="img"
      aria-label="Three-phase transformation methodology diagram: Diagnose, Design, Deliver"
      style={{
        width: "100%",
        height: "auto",
        display: "block",
        borderRadius: "6px",
        border: `1px solid ${BRAND.border}`,
        marginBottom: "24px",
      }}
    >
      <rect width="920" height="156" fill={BRAND.grayBg} />
      <line x1="120" y1="68" x2="800" y2="68" stroke={BRAND.borderStrong} strokeWidth="2" />
      {[
        { x: 150, num: "01", title: "Diagnose", sub: "Bottlenecks, Risk & TOM" },
        { x: 460, num: "02", title: "Design", sub: "Workflows, Systems & IC/OC Report" },
        { x: 770, num: "03", title: "Deliver", sub: "SLAs, Controls & Scale" },
      ].map((node) => (
        <g key={node.num} transform={`translate(${node.x}, 68)`}>
          <circle r="24" fill={BRAND.navy} />
          <circle r="19" fill="none" stroke={BRAND.blueLight} strokeWidth="1.2" />
          <text
            x="0"
            y="5"
            textAnchor="middle"
            fill={BRAND.white}
            fontSize="13"
            fontFamily={SERIF}
            fontWeight="700"
          >
            {node.num}
          </text>
          <text
            x="0"
            y="48"
            textAnchor="middle"
            fill={BRAND.navy}
            fontSize="13"
            fontFamily={SERIF}
            fontWeight="700"
          >
            {node.title}
          </text>
          <text x="0" y="66" textAnchor="middle" fill={BRAND.muted} fontSize="11" fontFamily={SANS}>
            {node.sub}
          </text>
        </g>
      ))}
    </svg>
  );
}

function PartnerEcosystemVisual() {
  const nodes = [
    { x: 280, y: 46, label: "Liquidity & Treasury", dark: true },
    { x: 466, y: 112, label: "Investor Analytics", dark: false },
    { x: 466, y: 218, label: "Credit & Collateral", dark: true },
    { x: 280, y: 284, label: "Accounting & Loan GL", dark: false },
    { x: 94, y: 218, label: "Data & Intelligence", dark: true },
    { x: 94, y: 112, label: "Operating Advisors", dark: false },
  ];

  return (
    <svg
      viewBox="0 0 560 330"
      role="img"
      aria-label="Continuum independent partner ecosystem hub-and-spoke diagram"
      style={{
        width: "100%",
        height: "auto",
        display: "block",
        borderRadius: "6px",
        border: `1px solid ${BRAND.border}`,
        backgroundColor: BRAND.grayBg,
      }}
    >
      <rect width="560" height="330" fill={BRAND.grayBg} />
      <circle
        cx="280"
        cy="165"
        r="118"
        fill="none"
        stroke={BRAND.borderStrong}
        strokeWidth="1"
        strokeDasharray="4 4"
      />
      {nodes.map((n) => (
        <line
          key={n.label}
          x1="280"
          y1="165"
          x2={n.x}
          y2={n.y}
          stroke={BRAND.blueMid}
          strokeWidth="1.4"
          opacity="0.6"
        />
      ))}
      <circle cx="280" cy="165" r="50" fill={BRAND.navy} />
      <circle cx="280" cy="165" r="44" fill="none" stroke={BRAND.blueLight} strokeWidth="1.2" />
      <polygon
        points="280,130 296,139 296,157 280,166 264,157 264,139"
        fill="none"
        stroke={BRAND.blueLight}
        strokeWidth="1.6"
      />
      <text
        x="280"
        y="182"
        textAnchor="middle"
        fill={BRAND.white}
        fontSize="10.5"
        fontFamily={SERIF}
        fontWeight="700"
        letterSpacing="0.8"
      >
        CONTINUUM
      </text>
      <text
        x="280"
        y="194"
        textAnchor="middle"
        fill={BRAND.blueLight}
        fontSize="7.5"
        fontFamily={SANS}
        fontWeight="700"
        letterSpacing="1"
      >
        PARTNER HUB
      </text>
      {nodes.map((n) => (
        <g key={n.label} transform={`translate(${n.x}, ${n.y})`}>
          <rect
            x="-76"
            y="-20"
            width="152"
            height="40"
            rx="4"
            fill={n.dark ? BRAND.navy : BRAND.white}
            stroke={n.dark ? BRAND.navy : BRAND.blue}
            strokeWidth="1.2"
          />
          <text
            x="0"
            y="4"
            textAnchor="middle"
            fill={n.dark ? BRAND.white : BRAND.navy}
            fontSize="11"
            fontFamily={SANS}
            fontWeight="600"
          >
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function EngagementReadinessVisual() {
  return (
    <div
      style={{
        backgroundColor: BRAND.navy,
        color: BRAND.white,
        borderRadius: "6px",
        padding: "20px",
        marginBottom: "18px",
      }}
    >
      <div
        style={{
          fontSize: "10.5px",
          fontWeight: 700,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: BRAND.blueLight,
          marginBottom: "8px",
        }}
      >
        Direct Principal Engagement
      </div>
      <div
        style={{
          fontFamily: SERIF,
          fontSize: "17px",
          fontWeight: 700,
          marginBottom: "14px",
          lineHeight: 1.35,
        }}
      >
        Every inquiry is reviewed directly by a Continuum Managing Director or Senior Advisor.
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
        {[
          { k: "24 Hours", v: "Principal response" },
          { k: "Confidential", v: "NDA-ready discovery" },
          { k: "Vendor-Agnostic", v: "Objective advice" },
          { k: "New York & US", v: "National coverage" },
        ].map((item) => (
          <div
            key={item.k}
            style={{
              backgroundColor: BRAND.navyMuted,
              border: `1px solid ${BRAND.navySoft}`,
              borderRadius: "4px",
              padding: "10px 12px",
            }}
          >
            <div style={{ fontSize: "13px", fontWeight: 700, color: BRAND.white }}>{item.k}</div>
            <div style={{ fontSize: "11px", color: "#CBD5E1", marginTop: "2px" }}>{item.v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== MAIN COMPONENT ==================== */

export default function ContinuumRedesignMockup() {
  const [page, setPage] = useState<PageId>("home");
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [introKey, setIntroKey] = useState<number>(0);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(CAPABILITIES[0].id);
  const [selectedMemberIdx, setSelectedMemberIdx] = useState<number>(0);
  const [activePillar, setActivePillar] = useState<PillarKey>("data");
  const [insightFilter, setInsightFilter] = useState<InsightCategory>("All");
  const [selectedInsightId, setSelectedInsightId] = useState<string>(INSIGHTS[0].id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formFirm, setFormFirm] = useState("");
  const [formTopic, setFormTopic] = useState("Operating Model Transformation");
  const [formMessage, setFormMessage] = useState("");
  const [formSubmitted, setFormSubmitted] = useState(false);

  const isMobile = viewport === "mobile";

  const navigate = (next: PageId, serviceId?: string) => {
    setPage(next);
    if (serviceId) setSelectedServiceId(serviceId);
    setMobileMenuOpen(false);
  };

  const replayIntro = () => {
    setPage("home");
    setMobileMenuOpen(false);
    setIntroKey((k) => k + 1);
    setShowIntro(true);
  };

  const containerStyle: CSSProperties = {
    fontFamily: SANS,
    color: BRAND.ink,
    backgroundColor: isMobile ? BRAND.grayMid : BRAND.white,
    minHeight: "100%",
    width: "100%",
    padding: isMobile ? "16px" : 0,
    boxSizing: "border-box",
  };

  const frameStyle: CSSProperties = isMobile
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

  const bandPad: CSSProperties = {
    width: "100%",
    paddingTop: isMobile ? "28px" : "48px",
    paddingBottom: isMobile ? "28px" : "48px",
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
    { id: "services", label: "Advisory Services" },
    { id: "approach", label: "Approach" },
    { id: "partnerships", label: "Partnerships" },
    { id: "team", label: "Team" },
    { id: "insights", label: "Insights" },
  ];

  const insightCategories: InsightCategory[] = ["All", "White Papers", "Use Cases"];

  const filteredInsights =
    insightFilter === "All"
      ? INSIGHTS
      : INSIGHTS.filter((a) => a.category === insightFilter);

  const activeInsight =
    filteredInsights.find((a) => a.id === selectedInsightId) || filteredInsights[0];

  const activeCapability =
    CAPABILITIES.find((c) => c.id === selectedServiceId) || CAPABILITIES[0];

  return (
    <div style={containerStyle}>
      {/* Mockup Preview Bar */}
      <div
        style={{
          width: "100%",
          maxWidth: isMobile ? "410px" : "none",
          margin: isMobile ? "0 auto 12px auto" : 0,
          backgroundColor: BRAND.navy,
          color: BRAND.white,
          borderRadius: isMobile ? "6px" : 0,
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
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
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
            <span style={{ color: "#CBD5E1" }}>
              Continuum Alternative Services · With Logo Intro Reveal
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
          </div>
        </div>
      </div>

      {/* Website Frame */}
      <div style={frameStyle}>
        {showIntro && (
          <ContinuumIntroOverlay
            key={introKey}
            isMobile={isMobile}
            onComplete={() => setShowIntro(false)}
          />
        )}

        {/* Full-Bleed Sticky Institutional Header */}
        <header
          style={{
            width: "100%",
            borderBottom: `1px solid ${BRAND.border}`,
            backgroundColor: BRAND.white,
          }}
        >
          <div
            style={{
              ...innerStyle,
              paddingTop: isMobile ? "14px" : "16px",
              paddingBottom: isMobile ? "14px" : "16px",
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
              <ContinuumEmblem size={34} />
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

            {!isMobile ? (
              <nav style={{ display: "flex", alignItems: "center", gap: "18px" }}>
                {navItems.map((item) => {
                  const active = page === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => navigate(item.id)}
                      style={{
                        background: "none",
                        border: "none",
                        borderBottom: active ? `2px solid ${BRAND.blue}` : "2px solid transparent",
                        padding: "6px 0",
                        fontSize: "13px",
                        fontWeight: active ? 700 : 500,
                        color: active ? BRAND.navy : BRAND.muted,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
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
                    borderRadius: "4px",
                    padding: "9px 14px",
                    fontSize: "12.5px",
                    fontWeight: 600,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  Schedule a Consultation
                </button>
              </nav>
            ) : (
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                style={{
                  backgroundColor: BRAND.grayBg,
                  border: `1px solid ${BRAND.border}`,
                  borderRadius: "4px",
                  padding: "6px 12px",
                  fontSize: "12px",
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
        {isMobile && mobileMenuOpen && (
          <div
            style={{
              backgroundColor: BRAND.grayBg,
              borderBottom: `1px solid ${BRAND.border}`,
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
                  fontSize: "14px",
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
                borderRadius: "4px",
                padding: "10px 14px",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Schedule a Consultation
            </button>
          </div>
        )}

        {/* ==================== HOME PAGE ==================== */}
        {page === "home" && (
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
                  gap: isMobile ? "24px" : "40px",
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
                    Private Markets Advisory
                  </div>
                  <h1
                    style={{
                      fontFamily: SERIF,
                      fontSize: isMobile ? "24px" : "34px",
                      lineHeight: 1.2,
                      color: BRAND.navy,
                      margin: "0 0 12px 0",
                      fontWeight: 700,
                    }}
                  >
                    Transforming the Operating Infrastructure Behind Private Markets.
                  </h1>
                  <p
                    style={{
                      fontSize: "15px",
                      lineHeight: 1.65,
                      color: BRAND.muted,
                      margin: "0 0 24px 0",
                    }}
                  >
                    Continuum Alternative Services aligns{" "}
                    <strong style={{ color: BRAND.navy }}>
                      Data, Processes, Technology, and People
                    </strong>{" "}
                    so private equity sponsors and private credit managers can build scalable,
                    controlled, institutional-grade operating platforms.
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                    <button
                      onClick={() => navigate("contact")}
                      style={{
                        backgroundColor: BRAND.navy,
                        color: BRAND.white,
                        border: "none",
                        borderRadius: "4px",
                        padding: "11px 20px",
                        fontSize: "13px",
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
                        padding: "11px 20px",
                        fontSize: "13px",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Explore Advisory Services →
                    </button>
                  </div>
                </div>

                <FourPillarsVisual
                  activePillar={activePillar}
                  onSelectPillar={setActivePillar}
                />
              </div>
            </section>

            {/* Credibility Strip */}
            <section
              style={{
                width: "100%",
                backgroundColor: BRAND.navy,
                color: BRAND.white,
                paddingTop: isMobile ? "22px" : "24px",
                paddingBottom: isMobile ? "22px" : "24px",
              }}
            >
              <div
                style={{
                  ...innerStyle,
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)",
                  gap: "20px",
                }}
              >
                {[
                  { k: "20+ Years", v: "Private Markets Leadership" },
                  { k: "Senior-Led", v: "Direct Practitioner Execution" },
                  { k: "Independent", v: "Vendor- & Admin-Agnostic" },
                  { k: "PE & Credit", v: "Institutional Fund Focus" },
                ].map((stat) => (
                  <div key={stat.k}>
                    <div
                      style={{
                        fontFamily: SERIF,
                        fontSize: "18px",
                        fontWeight: 700,
                        color: BRAND.white,
                      }}
                    >
                      {stat.k}
                    </div>
                    <div style={{ fontSize: "12px", color: "#CBD5E1", marginTop: "3px" }}>
                      {stat.v}
                    </div>
                  </div>
                ))}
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
                    gap: "12px",
                    marginBottom: "28px",
                  }}
                >
                  <div>
                    <div style={eyebrowStyle}>Core Capabilities</div>
                    <h2
                      style={{
                        fontFamily: SERIF,
                        fontSize: isMobile ? "22px" : "26px",
                        color: BRAND.navy,
                        margin: 0,
                      }}
                    >
                      End-to-End Operational &amp; Technology Advisory
                    </h2>
                  </div>
                  <button
                    onClick={() => navigate("services")}
                    style={{
                      background: "none",
                      border: "none",
                      color: BRAND.blue,
                      fontSize: "13px",
                      fontWeight: 600,
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    View all 8 practice areas →
                  </button>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMobile ? "1fr" : "repeat(2, 1fr)",
                    gap: "18px",
                  }}
                >
                  {CAPABILITIES.map((cap) => (
                    <div
                      key={cap.id}
                      onClick={() => navigate("services", cap.id)}
                      style={{
                        border: `1px solid ${BRAND.border}`,
                        borderRadius: "5px",
                        padding: "22px",
                        backgroundColor: BRAND.white,
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: "14px",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginBottom: "12px",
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
                              fontSize: "18px",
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
                            fontSize: "17px",
                            color: BRAND.navy,
                            margin: "0 0 8px 0",
                          }}
                        >
                          {cap.title}
                        </h3>
                        <p style={{ fontSize: "13px", lineHeight: 1.6, color: BRAND.muted, margin: 0 }}>
                          {cap.summary}
                        </p>
                      </div>
                      <div style={{ fontSize: "12px", fontWeight: 600, color: BRAND.blue }}>
                        Explore capability →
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
                    fontSize: isMobile ? "22px" : "26px",
                    color: BRAND.navy,
                    margin: "0 0 20px 0",
                  }}
                >
                  Built Around the Private Markets Operating Lifecycle
                </h2>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(6, 1fr)",
                    gap: "10px",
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
                        padding: "14px 12px",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "10px",
                          fontWeight: 700,
                          color: BRAND.blue,
                          fontFamily: "monospace",
                          marginBottom: "6px",
                        }}
                      >
                        STEP {stage.step}
                      </div>
                      <div
                        style={{
                          fontFamily: SERIF,
                          fontSize: "14px",
                          fontWeight: 700,
                          color: BRAND.navy,
                          marginBottom: "4px",
                        }}
                      >
                        {stage.label}
                      </div>
                      <div style={{ fontSize: "11.5px", color: BRAND.muted, lineHeight: 1.4 }}>
                        {stage.detail}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Representative Outcomes */}
            <section style={{ ...bandPad, backgroundColor: BRAND.white }}>
              <div style={innerStyle}>
                <div style={eyebrowStyle}>Illustrative Engagements</div>
                <h2
                  style={{
                    fontFamily: SERIF,
                    fontSize: isMobile ? "22px" : "26px",
                    color: BRAND.navy,
                    margin: "0 0 24px 0",
                  }}
                >
                  Typical Engagements for Institutional Managers
                </h2>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
                    gap: "18px",
                  }}
                >
                  {CASE_VIGNETTES.map((item) => (
                    <div
                      key={item.title}
                      style={{
                        backgroundColor: BRAND.grayBg,
                        border: `1px solid ${BRAND.border}`,
                        borderRadius: "5px",
                        padding: "20px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "8px",
                          marginBottom: "12px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: 600,
                            color: BRAND.blue,
                            backgroundColor: BRAND.blueSoft,
                            padding: "3px 8px",
                            borderRadius: "3px",
                          }}
                        >
                          {item.tag}
                        </span>
                        <span style={{ fontSize: "11px", fontWeight: 700, color: BRAND.navy }}>
                          {item.metric}
                        </span>
                      </div>
                      <h3
                        style={{
                          fontFamily: SERIF,
                          fontSize: "16px",
                          color: BRAND.navy,
                          margin: "0 0 8px 0",
                          lineHeight: 1.35,
                        }}
                      >
                        {item.title}
                      </h3>
                      <p style={{ fontSize: "13px", lineHeight: 1.6, color: BRAND.muted, margin: 0 }}>
                        {item.detail}
                      </p>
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
                    gap: "12px",
                    marginBottom: "22px",
                  }}
                >
                  <div>
                    <div style={eyebrowStyle}>Senior Leadership</div>
                    <h2
                      style={{
                        fontFamily: SERIF,
                        fontSize: isMobile ? "22px" : "26px",
                        color: BRAND.navy,
                        margin: 0,
                      }}
                    >
                      Practitioner-Led Across Every Engagement
                    </h2>
                  </div>
                  <button
                    onClick={() => navigate("team")}
                    style={{
                      background: "none",
                      border: "none",
                      color: BRAND.blue,
                      fontSize: "13px",
                      fontWeight: 600,
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    Meet all 6 principals →
                  </button>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
                    gap: "14px",
                  }}
                >
                  {TEAM_MEMBERS.map((member, idx) => (
                    <div
                      key={member.name}
                      onClick={() => {
                        setSelectedMemberIdx(idx);
                        navigate("team");
                      }}
                      style={{
                        backgroundColor: BRAND.white,
                        border: `1px solid ${BRAND.border}`,
                        borderRadius: "5px",
                        padding: "14px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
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
                    gap: "12px",
                    marginBottom: "22px",
                  }}
                >
                  <div>
                    <div style={eyebrowStyle}>Insights &amp; Perspectives</div>
                    <h2
                      style={{
                        fontFamily: SERIF,
                        fontSize: isMobile ? "22px" : "26px",
                        color: BRAND.navy,
                        margin: 0,
                      }}
                    >
                      White Papers &amp; Use Cases
                    </h2>
                  </div>
                  <button
                    onClick={() => navigate("insights")}
                    style={{
                      background: "none",
                      border: "none",
                      color: BRAND.blue,
                      fontSize: "13px",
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
                    gap: "16px",
                  }}
                >
                  {INSIGHTS.slice(0, 3).map((article) => (
                    <div
                      key={article.id}
                      onClick={() => {
                        setSelectedInsightId(article.id);
                        setInsightFilter("All");
                        navigate("insights");
                      }}
                      style={{
                        backgroundColor: BRAND.grayBg,
                        border: `1px solid ${BRAND.border}`,
                        borderRadius: "5px",
                        padding: "18px",
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: "12px",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: "11px",
                            fontWeight: 600,
                            color: BRAND.blue,
                            marginBottom: "6px",
                          }}
                        >
                          {article.category} · {article.date}
                        </div>
                        <h3
                          style={{
                            fontFamily: SERIF,
                            fontSize: "15.5px",
                            color: BRAND.navy,
                            margin: "0 0 8px 0",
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
                paddingTop: isMobile ? "32px" : "44px",
                paddingBottom: isMobile ? "32px" : "44px",
              }}
            >
              <div
                style={{
                  ...innerStyle,
                  display: "flex",
                  flexDirection: isMobile ? "column" : "row",
                  alignItems: isMobile ? "flex-start" : "center",
                  justifyContent: "space-between",
                  gap: "20px",
                }}
              >
                <div>
                  <h2
                    style={{
                      fontFamily: SERIF,
                      fontSize: isMobile ? "22px" : "26px",
                      margin: "0 0 6px 0",
                      color: BRAND.white,
                    }}
                  >
                    Building an Institutional Operating Platform?
                  </h2>
                  <p style={{ fontSize: "14px", color: "#CBD5E1", margin: 0 }}>
                    Speak directly with our senior principals about your fund operations, treasury,
                    or technology roadmap.
                  </p>
                </div>
                <button
                  onClick={() => navigate("contact")}
                  style={{
                    backgroundColor: BRAND.white,
                    color: BRAND.navy,
                    border: "none",
                    borderRadius: "4px",
                    padding: "12px 22px",
                    fontSize: "13px",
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
        {page === "services" && (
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
                Eight Practice Areas Across the Private Markets Platform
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
                Select a capability below to inspect rebuilt executive visuals, target outcomes, and
                deliverables.
              </p>

              {!isMobile && <ServicesBannerVisual />}

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "280px 1fr",
                  gap: "24px",
                  alignItems: "start",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {CAPABILITIES.map((cap) => {
                    const active = cap.id === activeCapability.id;
                    return (
                      <button
                        key={cap.id}
                        onClick={() => setSelectedServiceId(cap.id)}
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
                          {cap.num}
                        </span>
                        <span
                          style={{
                            fontSize: "13px",
                            fontWeight: active ? 700 : 500,
                            color: BRAND.navy,
                          }}
                        >
                          {cap.title}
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
                      <CapabilityIcon id={activeCapability.id} />
                    </div>
                    <div style={{ ...eyebrowStyle, marginBottom: 0 }}>
                      Capability {activeCapability.num}
                    </div>
                  </div>
                  <h2
                    style={{
                      fontFamily: SERIF,
                      fontSize: "24px",
                      color: BRAND.navy,
                      margin: "0 0 10px 0",
                    }}
                  >
                    {activeCapability.title}
                  </h2>
                  <p
                    style={{
                      fontSize: "14px",
                      lineHeight: 1.65,
                      color: BRAND.ink,
                      margin: "0 0 20px 0",
                    }}
                  >
                    {activeCapability.summary}
                  </p>

                  {activeCapability.id === "ai-automation" && (
                    <AiGovernanceVisual isMobile={isMobile} />
                  )}
                  {activeCapability.id === "technology-data" && <TechLoopVisual />}
                  {!isMobile && <ExecutiveDashboardPreview capabilityId={activeCapability.id} />}

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
                      gap: "18px",
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: BRAND.white,
                        border: `1px solid ${BRAND.border}`,
                        borderRadius: "4px",
                        padding: "16px",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "12px",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                          color: BRAND.navy,
                          marginBottom: "10px",
                        }}
                      >
                        Target Outcomes
                      </div>
                      <ul
                        style={{
                          margin: 0,
                          paddingLeft: "18px",
                          fontSize: "13px",
                          lineHeight: 1.6,
                          color: BRAND.muted,
                        }}
                      >
                        {activeCapability.outcomes.map((o) => (
                          <li key={o} style={{ marginBottom: "6px" }}>
                            {o}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div
                      style={{
                        backgroundColor: BRAND.white,
                        border: `1px solid ${BRAND.border}`,
                        borderRadius: "4px",
                        padding: "16px",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "12px",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                          color: BRAND.navy,
                          marginBottom: "10px",
                        }}
                      >
                        Key Deliverables
                      </div>
                      <ul
                        style={{
                          margin: 0,
                          paddingLeft: "18px",
                          fontSize: "13px",
                          lineHeight: 1.6,
                          color: BRAND.muted,
                        }}
                      >
                        {activeCapability.deliverables.map((d) => (
                          <li key={d} style={{ marginBottom: "6px" }}>
                            {d}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div style={{ marginTop: "22px" }}>
                    <button
                      onClick={() => {
                        setFormTopic(activeCapability.title);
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
                      Discuss {activeCapability.title} →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </main>
        )}

        {/* ==================== APPROACH PAGE ==================== */}
        {page === "approach" && (
          <main style={bandPad}>
            <div style={innerStyle}>
              <div style={eyebrowStyle}>Our Approach · Diagnose, Design, Deliver</div>
              <h1
                style={{
                  fontFamily: SERIF,
                  fontSize: isMobile ? "24px" : "30px",
                  color: BRAND.navy,
                  margin: "0 0 10px 0",
                }}
              >
                Senior-Led, Outcome-Focused Transformation
              </h1>
              <p
                style={{
                  fontSize: "14px",
                  color: BRAND.muted,
                  maxWidth: "760px",
                  lineHeight: 1.65,
                  margin: "0 0 14px 0",
                }}
              >
                We work at critical inflection points — during diligence, through post-close
                execution, and as platforms mature — where operating risk, leverage, liquidity, and
                systems complexity directly impact investment outcomes.
              </p>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  backgroundColor: BRAND.blueSoft,
                  color: BRAND.navy,
                  border: `1px solid ${BRAND.border}`,
                  borderRadius: "4px",
                  padding: "6px 12px",
                  fontSize: "12px",
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  marginBottom: "22px",
                }}
              >
                <span>Diagnose</span>
                <span style={{ color: BRAND.blue }}>→</span>
                <span>Design</span>
                <span style={{ color: BRAND.blue }}>→</span>
                <span>Deliver</span>
              </div>

              {!isMobile && <ApproachVisual />}

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
                  gap: "18px",
                  marginBottom: "36px",
                }}
              >
                {APPROACH_PHASES.map((p) => (
                  <div
                    key={p.phase}
                    style={{
                      border: `1px solid ${BRAND.border}`,
                      borderTop: `3px solid ${BRAND.navy}`,
                      borderRadius: "4px",
                      padding: "22px",
                      backgroundColor: BRAND.white,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: "14px",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          color: BRAND.blue,
                          textTransform: "uppercase",
                          letterSpacing: "0.1em",
                          marginBottom: "6px",
                        }}
                      >
                        {p.phase} · {p.shorthand} · {p.duration}
                      </div>
                      <h2
                        style={{
                          fontFamily: SERIF,
                          fontSize: "18px",
                          color: BRAND.navy,
                          margin: "0 0 10px 0",
                        }}
                      >
                        {p.title}
                      </h2>
                      <p
                        style={{
                          fontSize: "13px",
                          lineHeight: 1.6,
                          color: BRAND.muted,
                          margin: "0 0 14px 0",
                        }}
                      >
                        {p.description}
                      </p>
                      <ul
                        style={{
                          margin: 0,
                          paddingLeft: "18px",
                          fontSize: "12.5px",
                          lineHeight: 1.6,
                          color: BRAND.ink,
                        }}
                      >
                        {p.bullets.map((b) => (
                          <li key={b} style={{ marginBottom: "5px" }}>
                            {b}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div
                      style={{
                        backgroundColor: BRAND.grayBg,
                        border: `1px solid ${BRAND.border}`,
                        borderLeft: `3px solid ${BRAND.blue}`,
                        borderRadius: "4px",
                        padding: "10px 12px",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "10.5px",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                          color: BRAND.navy,
                          marginBottom: "6px",
                        }}
                      >
                        Phase Deliverables
                      </div>
                      <ul
                        style={{
                          margin: 0,
                          paddingLeft: "16px",
                          fontSize: "12px",
                          lineHeight: 1.55,
                          color: BRAND.muted,
                        }}
                      >
                        {p.deliverables.map((d) => (
                          <li key={d} style={{ marginBottom: "3px" }}>
                            {d}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>

              {/* Mission & Values */}
              <div
                style={{
                  borderTop: `1px solid ${BRAND.border}`,
                  paddingTop: "32px",
                }}
              >
                <div style={eyebrowStyle}>Mission &amp; Values</div>
                <h2
                  style={{
                    fontFamily: SERIF,
                    fontSize: isMobile ? "22px" : "26px",
                    color: BRAND.navy,
                    margin: "0 0 18px 0",
                  }}
                >
                  What We Stand For
                </h2>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMobile ? "1fr" : "repeat(5, 1fr)",
                    gap: "12px",
                    marginBottom: "28px",
                  }}
                >
                  {CORE_VALUES.map((val, idx) => (
                    <div
                      key={val.title}
                      style={{
                        backgroundColor: BRAND.grayBg,
                        border: `1px solid ${BRAND.border}`,
                        borderTop: `3px solid ${BRAND.blue}`,
                        borderRadius: "4px",
                        padding: "16px 14px",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "10px",
                          fontWeight: 700,
                          fontFamily: "monospace",
                          color: BRAND.blue,
                          marginBottom: "6px",
                        }}
                      >
                        0{idx + 1}
                      </div>
                      <div
                        style={{
                          fontFamily: SERIF,
                          fontSize: "15px",
                          fontWeight: 700,
                          color: BRAND.navy,
                          marginBottom: "6px",
                        }}
                      >
                        {val.title}
                      </div>
                      <p style={{ fontSize: "12px", lineHeight: 1.55, color: BRAND.muted, margin: 0 }}>
                        {val.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <h3
                  style={{
                    fontFamily: SERIF,
                    fontSize: isMobile ? "18px" : "20px",
                    color: BRAND.navy,
                    margin: "0 0 14px 0",
                  }}
                >
                  How We Work With Clients
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
                    gap: "14px",
                    marginBottom: "28px",
                  }}
                >
                  {ENGAGEMENT_MODELS.map((model) => (
                    <div
                      key={model.title}
                      style={{
                        backgroundColor: BRAND.white,
                        border: `1px solid ${BRAND.border}`,
                        borderRadius: "5px",
                        padding: "18px",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "10.5px",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                          color: BRAND.blue,
                          marginBottom: "6px",
                        }}
                      >
                        {model.label}
                      </div>
                      <div
                        style={{
                          fontFamily: SERIF,
                          fontSize: "16px",
                          fontWeight: 700,
                          color: BRAND.navy,
                          marginBottom: "6px",
                        }}
                      >
                        {model.title}
                      </div>
                      <p style={{ fontSize: "12.5px", lineHeight: 1.6, color: BRAND.muted, margin: 0 }}>
                        {model.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    backgroundColor: BRAND.navy,
                    color: BRAND.white,
                    borderRadius: "6px",
                    padding: isMobile ? "20px" : "24px 28px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "10.5px",
                      fontWeight: 700,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      color: BRAND.blueLight,
                      marginBottom: "8px",
                    }}
                  >
                    Our Mission
                  </div>
                  <p
                    style={{
                      fontFamily: SERIF,
                      fontSize: isMobile ? "15.5px" : "18px",
                      lineHeight: 1.55,
                      color: BRAND.white,
                      margin: 0,
                    }}
                  >
                    Our mission is to provide a clear, structured, and practical approach to
                    improving the operating infrastructure of private markets platforms, enabling
                    clients to operate with greater control, efficiency, and confidence.
                  </p>
                </div>
              </div>
            </div>
          </main>
        )}

        {/* ==================== PARTNERSHIPS PAGE ==================== */}
        {page === "partnerships" && (
          <main style={bandPad}>
            <div style={innerStyle}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "1fr 1.15fr",
                  gap: "32px",
                  alignItems: "center",
                  marginBottom: "32px",
                }}
              >
                <div>
                  <div style={eyebrowStyle}>Strategic Partnerships</div>
                  <h1
                    style={{
                      fontFamily: SERIF,
                      fontSize: isMobile ? "24px" : "30px",
                      color: BRAND.navy,
                      margin: "0 0 12px 0",
                    }}
                  >
                    Expanded Capabilities. Independent Execution.
                  </h1>
                  <p
                    style={{
                      fontSize: "14px",
                      color: BRAND.muted,
                      lineHeight: 1.65,
                      margin: "0 0 16px 0",
                    }}
                  >
                    By combining senior practitioner experience with a vetted ecosystem of
                    technology, data, and operating partners, Continuum accelerates implementation
                    while remaining strictly vendor-agnostic and aligned with client outcomes.
                  </p>
                  <div
                    style={{
                      borderLeft: `3px solid ${BRAND.blue}`,
                      paddingLeft: "14px",
                      fontSize: "13px",
                      color: BRAND.navy,
                      fontWeight: 600,
                      lineHeight: 1.5,
                    }}
                  >
                    One network, zero vendor lock-in: we advise objectively on selection, architecture,
                    and integration.
                  </div>
                </div>
                <PartnerEcosystemVisual />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
                  gap: "16px",
                }}
              >
                {PARTNER_CATEGORIES.map((cat) => (
                  <div
                    key={cat.title}
                    style={{
                      backgroundColor: BRAND.grayBg,
                      border: `1px solid ${BRAND.border}`,
                      borderRadius: "5px",
                      padding: "20px",
                    }}
                  >
                    <h3
                      style={{
                        fontFamily: SERIF,
                        fontSize: "16px",
                        color: BRAND.navy,
                        margin: "0 0 8px 0",
                      }}
                    >
                      {cat.title}
                    </h3>
                    <p style={{ fontSize: "13px", lineHeight: 1.6, color: BRAND.muted, margin: 0 }}>
                      {cat.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </main>
        )}

        {/* ==================== TEAM PAGE ==================== */}
        {page === "team" && (
          <main style={bandPad}>
            <div style={innerStyle}>
              <div style={eyebrowStyle}>Leadership Team</div>
              <h1
                style={{
                  fontFamily: SERIF,
                  fontSize: isMobile ? "24px" : "30px",
                  color: BRAND.navy,
                  margin: "0 0 10px 0",
                }}
              >
                Senior Private Markets Practitioners
              </h1>
              <p
                style={{
                  fontSize: "14px",
                  color: BRAND.muted,
                  maxWidth: "680px",
                  lineHeight: 1.6,
                  margin: "0 0 24px 0",
                }}
              >
                Select any principal below to view their full background and domain specialization.
              </p>

              {/* 6-Principal Directory Grid with Real Cropped Headshots */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
                  gap: "14px",
                  marginBottom: "24px",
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
                        padding: "14px",
                        borderRadius: "5px",
                        border: `1px solid ${selected ? BRAND.blue : BRAND.border}`,
                        backgroundColor: selected ? BRAND.blueSoft : BRAND.white,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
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
                  padding: "24px",
                  display: "flex",
                  flexDirection: isMobile ? "column" : "row",
                  gap: "24px",
                  alignItems: isMobile ? "flex-start" : "center",
                }}
              >
                <PrincipalAvatar member={TEAM_MEMBERS[selectedMemberIdx]} size={144} />
                <div>
                  <div style={{ fontSize: "12px", fontWeight: 700, color: BRAND.blue }}>
                    {TEAM_MEMBERS[selectedMemberIdx].role} ·{" "}
                    {TEAM_MEMBERS[selectedMemberIdx].focus}
                  </div>
                  <h2
                    style={{
                      fontFamily: SERIF,
                      fontSize: "22px",
                      color: BRAND.navy,
                      margin: "4px 0 8px 0",
                    }}
                  >
                    {TEAM_MEMBERS[selectedMemberIdx].name}
                  </h2>
                  <p style={{ fontSize: "14px", lineHeight: 1.65, color: BRAND.ink, margin: 0 }}>
                    {TEAM_MEMBERS[selectedMemberIdx].bio}
                  </p>
                </div>
              </div>
            </div>
          </main>
        )}

        {/* ==================== INSIGHTS PAGE ==================== */}
        {page === "insights" && (
          <main style={bandPad}>
            <div style={innerStyle}>
              <div style={eyebrowStyle}>Insights &amp; Research</div>
              <h1
                style={{
                  fontFamily: SERIF,
                  fontSize: isMobile ? "24px" : "30px",
                  color: BRAND.navy,
                  margin: "0 0 10px 0",
                }}
              >
                Institutional Perspectives on Private Markets Operations
              </h1>
              <p
                style={{
                  fontSize: "14px",
                  color: BRAND.muted,
                  maxWidth: "720px",
                  lineHeight: 1.65,
                  margin: "0 0 22px 0",
                }}
              >
                White papers and use cases from the Continuum Insights library.
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "24px" }}>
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
                        padding: "7px 14px",
                        borderRadius: "4px",
                        fontSize: "12.5px",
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

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "360px 1fr",
                  gap: "24px",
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
                          padding: "16px",
                          borderRadius: "5px",
                          border: `1px solid ${selected ? BRAND.blue : BRAND.border}`,
                          backgroundColor: selected ? BRAND.blueSoft : BRAND.white,
                          cursor: "pointer",
                        }}
                      >
                        <div
                          style={{
                            fontSize: "11px",
                            fontWeight: 700,
                            color: BRAND.blue,
                            marginBottom: "5px",
                          }}
                        >
                          {article.category} · {article.date}
                        </div>
                        <div
                          style={{
                            fontFamily: SERIF,
                            fontSize: "15px",
                            fontWeight: 700,
                            color: BRAND.navy,
                            lineHeight: 1.35,
                            marginBottom: "6px",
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
                      padding: isMobile ? "20px" : "28px",
                    }}
                  >
                    <div
                      style={{
                        display: "inline-block",
                        fontSize: "11px",
                        fontWeight: 700,
                        color: BRAND.blue,
                        backgroundColor: BRAND.blueSoft,
                        padding: "4px 10px",
                        borderRadius: "3px",
                        marginBottom: "12px",
                      }}
                    >
                      {activeInsight.category}
                    </div>
                    <h2
                      style={{
                        fontFamily: SERIF,
                        fontSize: isMobile ? "20px" : "24px",
                        color: BRAND.navy,
                        margin: "0 0 8px 0",
                        lineHeight: 1.3,
                      }}
                    >
                      {activeInsight.title}
                    </h2>
                    <div
                      style={{
                        fontSize: "12.5px",
                        color: BRAND.muted,
                        marginBottom: "18px",
                        paddingBottom: "14px",
                        borderBottom: `1px solid ${BRAND.border}`,
                      }}
                    >
                      Published {activeInsight.date} · PDF
                    </div>

                    {activeInsight.hosted ? (
                      <>
                        <p
                          style={{
                            fontSize: "14px",
                            lineHeight: 1.7,
                            color: BRAND.ink,
                            margin: "0 0 14px 0",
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
                            padding: "16px",
                            margin: "0 0 16px 0",
                          }}
                        >
                          <div
                            style={{
                              fontSize: "11.5px",
                              fontWeight: 700,
                              textTransform: "uppercase",
                              letterSpacing: "0.08em",
                              color: BRAND.navy,
                              marginBottom: "8px",
                            }}
                          >
                            Key Points
                          </div>
                          <ul
                            style={{
                              margin: 0,
                              paddingLeft: "18px",
                              fontSize: "13px",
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
                      </>
                    ) : (
                      <>
                        <p
                          style={{
                            fontSize: "14px",
                            lineHeight: 1.7,
                            color: BRAND.ink,
                            margin: "0 0 14px 0",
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
                          padding: "10px 18px",
                          fontSize: "13px",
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

        {/* ==================== CONTACT PAGE ==================== */}
        {page === "contact" && (
          <main style={bandPad}>
            <div style={innerStyle}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "1fr 1.25fr",
                  gap: "32px",
                  alignItems: "start",
                }}
              >
                <div>
                  <div style={eyebrowStyle}>Contact Us</div>
                  <h1
                    style={{
                      fontFamily: SERIF,
                      fontSize: isMobile ? "24px" : "30px",
                      color: BRAND.navy,
                      margin: "0 0 12px 0",
                    }}
                  >
                    Start a Conversation
                  </h1>
                  <p
                    style={{
                      fontSize: "14px",
                      lineHeight: 1.65,
                      color: BRAND.muted,
                      margin: "0 0 20px 0",
                    }}
                  >
                    Connect directly with Continuum Alternative Services to discuss operating model
                    transformation, fund administration oversight, treasury modernization, or AI
                    readiness.
                  </p>

                  <EngagementReadinessVisual />

                  <div
                    style={{
                      borderTop: `1px solid ${BRAND.border}`,
                      paddingTop: "14px",
                      fontSize: "13px",
                      color: BRAND.ink,
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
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
                    borderRadius: "6px",
                    padding: "24px",
                  }}
                >
                  {formSubmitted ? (
                    <div
                      style={{
                        backgroundColor: BRAND.successBg,
                        border: `1px solid ${BRAND.successBorder}`,
                        color: BRAND.successInk,
                        padding: "18px",
                        borderRadius: "4px",
                        fontSize: "13px",
                        lineHeight: 1.6,
                      }}
                    >
                      <strong>Inquiry received (Mock-up Preview).</strong> Thank you
                      {formName ? `, ${formName}` : ""}. A Continuum principal will follow up
                      regarding <em>{formTopic}</em>.
                      <div style={{ marginTop: "12px" }}>
                        <button
                          onClick={() => setFormSubmitted(false)}
                          style={{
                            backgroundColor: BRAND.white,
                            border: `1px solid ${BRAND.successBorder}`,
                            color: BRAND.successInk,
                            padding: "6px 12px",
                            borderRadius: "4px",
                            fontSize: "12px",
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
                      onSubmit={(e: { preventDefault: () => void }) => {
                        e.preventDefault();
                        setFormSubmitted(true);
                      }}
                      style={{ display: "flex", flexDirection: "column", gap: "12px" }}
                    >
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
                          gap: "12px",
                        }}
                      >
                        <div>
                          <label
                            style={{
                              display: "block",
                              fontSize: "12px",
                              fontWeight: 600,
                              color: BRAND.navy,
                              marginBottom: "4px",
                            }}
                          >
                            Full Name
                          </label>
                          <input
                            value={formName}
                            onChange={(e: { target: { value: string } }) => setFormName(e.target.value)}
                            placeholder="Jane Doe"
                            style={{
                              width: "100%",
                              boxSizing: "border-box",
                              padding: "9px 10px",
                              border: `1px solid ${BRAND.borderStrong}`,
                              borderRadius: "4px",
                              fontSize: "13px",
                              backgroundColor: BRAND.white,
                            }}
                          />
                        </div>
                        <div>
                          <label
                            style={{
                              display: "block",
                              fontSize: "12px",
                              fontWeight: 600,
                              color: BRAND.navy,
                              marginBottom: "4px",
                            }}
                          >
                            Work Email
                          </label>
                          <input
                            value={formEmail}
                            onChange={(e: { target: { value: string } }) => setFormEmail(e.target.value)}
                            placeholder="jane@fund.com"
                            style={{
                              width: "100%",
                              boxSizing: "border-box",
                              padding: "9px 10px",
                              border: `1px solid ${BRAND.borderStrong}`,
                              borderRadius: "4px",
                              fontSize: "13px",
                              backgroundColor: BRAND.white,
                            }}
                          />
                        </div>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
                          gap: "12px",
                        }}
                      >
                        <div>
                          <label
                            style={{
                              display: "block",
                              fontSize: "12px",
                              fontWeight: 600,
                              color: BRAND.navy,
                              marginBottom: "4px",
                            }}
                          >
                            Firm / Fund Name
                          </label>
                          <input
                            value={formFirm}
                            onChange={(e: { target: { value: string } }) => setFormFirm(e.target.value)}
                            placeholder="Example Capital Partners"
                            style={{
                              width: "100%",
                              boxSizing: "border-box",
                              padding: "9px 10px",
                              border: `1px solid ${BRAND.borderStrong}`,
                              borderRadius: "4px",
                              fontSize: "13px",
                              backgroundColor: BRAND.white,
                            }}
                          />
                        </div>
                        <div>
                          <label
                            style={{
                              display: "block",
                              fontSize: "12px",
                              fontWeight: 600,
                              color: BRAND.navy,
                              marginBottom: "4px",
                            }}
                          >
                            Area of Interest
                          </label>
                          <select
                            value={formTopic}
                            onChange={(e: { target: { value: string } }) => setFormTopic(e.target.value)}
                            style={{
                              width: "100%",
                              boxSizing: "border-box",
                              padding: "9px 10px",
                              border: `1px solid ${BRAND.borderStrong}`,
                              borderRadius: "4px",
                              fontSize: "13px",
                              backgroundColor: BRAND.white,
                            }}
                          >
                            {CAPABILITIES.map((c) => (
                              <option key={c.id} value={c.title}>
                                {c.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          style={{
                            display: "block",
                            fontSize: "12px",
                            fontWeight: 600,
                            color: BRAND.navy,
                            marginBottom: "4px",
                          }}
                        >
                          How can we help?
                        </label>
                        <textarea
                          rows={3}
                          value={formMessage}
                          onChange={(e: { target: { value: string } }) => setFormMessage(e.target.value)}
                          placeholder="Share brief context on your fund strategy, timeline, or operational priorities..."
                          style={{
                            width: "100%",
                            boxSizing: "border-box",
                            padding: "9px 10px",
                            border: `1px solid ${BRAND.borderStrong}`,
                            borderRadius: "4px",
                            fontSize: "13px",
                            backgroundColor: BRAND.white,
                            fontFamily: SANS,
                          }}
                        />
                      </div>

                      <button
                        type="submit"
                        style={{
                          backgroundColor: BRAND.navy,
                          color: BRAND.white,
                          border: "none",
                          borderRadius: "4px",
                          padding: "11px 18px",
                          fontSize: "13px",
                          fontWeight: 600,
                          cursor: "pointer",
                          alignSelf: "flex-start",
                        }}
                      >
                        Request Consultation
                      </button>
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
            paddingTop: isMobile ? "24px" : "28px",
            paddingBottom: isMobile ? "24px" : "28px",
            fontSize: "12px",
          }}
        >
          <div
            style={{
              ...innerStyle,
              display: "flex",
              flexDirection: isMobile ? "column" : "row",
              alignItems: isMobile ? "flex-start" : "center",
              justifyContent: "space-between",
              gap: "12px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <ContinuumEmblem size={24} inverted />
              <span>
                <strong style={{ color: BRAND.white }}>Continuum Alternative Services LLC</strong> ·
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
            <div>© 2026 Continuum Alternative Services LLC. All rights reserved.</div>
          </div>
        </footer>
      </div>
    </div>
  );
}
