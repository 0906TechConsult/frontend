export interface CapabilityItem {
  id: string;
  index: string;
  file: string;
  title: string;
  summary: string;
  deliverables: string[];
}

export interface WorkspaceTab {
  id: string;
  filename: string;
  label: string;
  headline: string;
  description: string;
  codeLines: { line: number; code: string; accent?: "cyan" | "emerald" | "muted" }[];
  highlights: { label: string; value: string }[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const COMPANY_PROFILE = {
  name: "0906 TECHNOLOGIES",
  shortName: "0906 TECH",
  bnNumber: "10046051",
  registrationDate: "December 2, 2026",
  businessType: "Sole Proprietor",
  status: "ACTIVE",
  principalActivity: "Computer Programming, Consultancy and Related Activities",
  address: "No 5, Owodunni Street, Onipanu, Lagos State, Nigeria",
  cityRegion: "Lagos State, Nigeria",
  email: "peter4tech@gmail.com",
  phone: "+234 808 639 2101",
  phoneHref: "tel:+2348086392101",
  proprietor: "Peter Chima Ogba",
  registrar: "Corporate Affairs Commission (CAC), Nigeria",
} as const;

export const NAV_ROUTES = [
  { index: "01", label: "Overview", href: "/" },
  { index: "02", label: "Capabilities", href: "/capabilities" },
  { index: "03", label: "Architecture", href: "/architecture" },
  { index: "04", label: "Company", href: "/company" },
  { index: "05", label: "Contact", href: "/contact" },
] as const;

export const CAPABILITIES: CapabilityItem[] = [
  {
    id: "custom-software",
    index: "[01]",
    file: "Digital products",
    title: "Digital products for real business needs",
    summary:
      "We shape and build websites, platforms, and digital tools around the people who use them and the outcomes your business needs.",
    deliverables: [
      "Customer-facing websites and services",
      "Tools that help teams work better",
      "Connected, accessible digital experiences",
    ],
  },
  {
    id: "technical-consultancy",
    index: "[02]",
    file: "Business & technology advice",
    title: "Make confident technology decisions",
    summary:
      "Get clear, independent guidance to understand your options, avoid unnecessary complexity, and choose technology that fits your business.",
    deliverables: [
      "Technology opportunity reviews",
      "Practical recommendations and roadmaps",
      "Guidance for teams and decision-makers",
    ],
  },
  {
    id: "cloud-systems",
    index: "[03]",
    file: "Connected systems",
    title: "Bring your tools and processes together",
    summary:
      "Make the systems you rely on work better together, with dependable foundations that support your day-to-day operations and growth.",
    deliverables: [
      "Connect business tools and services",
      "Improve reliability and day-to-day operations",
      "Build foundations that can grow with you",
    ],
  },
  {
    id: "ai-automation",
    index: "[04]",
    file: "Automation",
    title: "Give your team time back",
    summary:
      "Simplify repetitive work with thoughtful automation and emerging technology, always focused on a real business need.",
    deliverables: [
      "Reduce repetitive manual tasks",
      "Make information easier to handle",
      "Keep people involved where judgment matters",
    ],
  },
];

export const WORKSPACE_TABS: WorkspaceTab[] = [
  {
    id: "stack",
    filename: "01_stack.config.ts",
    label: "Core Stack",
    headline: "Strict typing from database schema to UI component.",
    description:
      "We standardize on battle-tested, modern tooling that eliminates entire classes of runtime bugs and keeps long-term maintenance predictable.",
    codeLines: [
      { line: 1, code: "// 0906 Technologies — Production Stack", accent: "muted" },
      { line: 2, code: "export const engineeringStack = {", accent: "cyan" },
      { line: 3, code: '  frontend: ["TypeScript", "Next.js", "React", "Tailwind CSS"],' },
      { line: 4, code: '  backend:  ["Node.js", "Python", "PostgreSQL", "REST / GraphQL"],' },
      { line: 5, code: '  infra:    ["Docker", "CI/CD", "Cloudflare", "Vercel / AWS"],' },
      { line: 6, code: '  quality:  ["Strict TS", "ESLint", "Automated Testing", "WCAG AA"],', accent: "emerald" },
      { line: 7, code: "} as const;", accent: "cyan" },
    ],
    highlights: [
      { label: "Language Baseline", value: "TypeScript 5 (Strict)" },
      { label: "Web Framework", value: "Next.js App Router" },
      { label: "Accessibility", value: "WCAG 2.1 AA Aligned" },
    ],
  },
  {
    id: "delivery",
    filename: "02_delivery.workflow.ts",
    label: "Delivery Model",
    headline: "Direct engineering execution with zero handoff friction.",
    description:
      "Every engagement follows a transparent, milestone-driven lifecycle so stakeholders always know what is shipping and why.",
    codeLines: [
      { line: 1, code: "// Milestone-based execution lifecycle", accent: "muted" },
      { line: 2, code: "export const deliveryPhases = [", accent: "cyan" },
      { line: 3, code: '  { phase: "01_DISCOVERY",   focus: "Scope, constraints & architecture" },' },
      { line: 4, code: '  { phase: "02_PROTOTYPE",   focus: "Interactive UI & data contracts" },' },
      { line: 5, code: '  { phase: "03_ENGINEERING", focus: "Iterative builds & code review" },' },
      { line: 6, code: '  { phase: "04_HANDOVER",    focus: "Deployment, docs & IP transfer" },', accent: "emerald" },
      { line: 7, code: "] as const;", accent: "cyan" },
    ],
    highlights: [
      { label: "Communication", value: "Direct Principal Access" },
      { label: "Visibility", value: "Weekly Build Checkpoints" },
      { label: "Ownership", value: "100% Client IP Transfer" },
    ],
  },
  {
    id: "standards",
    filename: "03_standards.check.ts",
    label: "Quality Gates",
    headline: "Performance, security, and maintainability built in from day one.",
    description:
      "Shipping fast never means cutting corners. Every deliverable is verified against strict static analysis, responsive layout, and security checks.",
    codeLines: [
      { line: 1, code: "// Pre-release verification gates", accent: "muted" },
      { line: 2, code: "export async function verifyRelease(build: ReleaseCandidate) {", accent: "cyan" },
      { line: 3, code: "  await build.assertTypeSafety({ strict: true });" },
      { line: 4, code: "  await build.auditCoreWebVitals({ lcp: 'fast', cls: 0 });" },
      { line: 5, code: "  await build.verifyAccessibility({ keyboard: true, contrast: 'AA' });" },
      { line: 6, code: '  return { status: "READY_FOR_PRODUCTION" };', accent: "emerald" },
      { line: 7, code: "}", accent: "cyan" },
    ],
    highlights: [
      { label: "Motion Policy", value: "Compositor-Only + Reduced Motion" },
      { label: "Security", value: "Input Validation & Least Privilege" },
      { label: "Jurisdiction", value: "CAC Registered (BN 10046051)" },
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-services",
    question: "What services does 0906 Technologies provide?",
    answer:
      "We help businesses find useful ways to apply technology, make confident decisions, build digital products, connect their tools, and simplify everyday work.",
  },
  {
    id: "faq-engagement",
    question: "How do we start a project or consultancy engagement?",
    answer:
      "Use the form below or email peter4tech@gmail.com. Tell us what you want to improve or create. You do not need to have a technical plan ready before getting in touch.",
  },
  {
    id: "faq-ownership",
    question: "Who owns the source code and intellectual property?",
    answer:
      "Ownership is agreed as part of each engagement. We will make those terms clear before work begins.",
  },
  {
    id: "faq-location",
    question: "Where is 0906 Technologies based, and do you work remotely?",
    answer:
      "We are based in Onipanu, Lagos State, Nigeria, and can work with businesses in Nigeria and beyond.",
  },
];
