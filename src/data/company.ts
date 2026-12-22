import type { ProjectRecord } from "@/lib/api/types";

export interface CapabilityItem {
  id: string;
  goalKey: string;
  goalLabel: string;
  tag: string;
  idealFor: string;
  title: string;
  summary: string;
  deliverables: string[];
  businessImpact: string;
  image: string;
  imageAlt: string;
}

export interface ProcessTab {
  id: string;
  tabLabel: string;
  label: string;
  headline: string;
  description: string;
  points: { title: string; detail: string }[];
  highlights: { label: string; value: string }[];
}

export interface FaqItem {
  id: string;
  category?: string;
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
  principalActivity: "Digital & IT Solutions, Software & Business Consultancy",
  address: "No 5, Owodunni Street, Onipanu, Lagos State, Nigeria",
  cityRegion: "Lagos State, Nigeria",
  email: "hello@0906tech.com",
  routingEmail: "peter4tech@gmail.com",
  phone: "+234 808 639 2101",
  phoneHref: "tel:+2348086392101",
  registrar: "Corporate Affairs Commission (CAC), Nigeria",
} as const;

export const SOCIAL_LINKS = [
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com" },
  { id: "x", label: "X (Twitter)", href: "https://x.com" },
  { id: "github", label: "GitHub", href: "https://github.com" },
  {
    id: "whatsapp",
    label: "WhatsApp",
    href: "https://wa.me/2348086392101",
  },
] as const;

export const NAV_ROUTES = [
  { label: "Overview", href: "/" },
  { label: "Services", href: "/capabilities" },
  { label: "Projects", href: "/projects" },
  { label: "How We Work", href: "/architecture" },
  { label: "Careers", href: "/careers" },
  { label: "Client Onboarding", href: "/onboarding" },
  { label: "About Us", href: "/company" },
  { label: "Contact", href: "/contact" },
] as const;

export const CAPABILITIES: CapabilityItem[] = [
  {
    id: "custom-software",
    goalKey: "customers",
    goalLabel: "Win & Serve Customers",
    tag: "Digital Platforms",
    idealFor: "For businesses ready to elevate customer trust and online conversion",
    title: "Win more customers with a modern online presence",
    summary:
      "Your website and client portals are often the first thing prospective customers and partners evaluate. We build fast, trustworthy platforms that turn visitors into clients.",
    deliverables: [
      "Stronger first impressions that earn immediate client trust",
      "Easy-to-use customer portals, booking flows & inquiry forms",
      "Consistent, responsive experience across mobile and desktop",
    ],
    businessImpact: "Higher client trust & smoother customer onboarding",
    image: "/images/studio-team.jpg",
    imageAlt: "0906 Technologies team designing modern business web platforms",
  },
  {
    id: "technical-consultancy",
    goalKey: "strategy",
    goalLabel: "Plan Smart Investments",
    tag: "IT Advisory",
    idealFor: "For leadership teams planning digital growth or system upgrades",
    title: "Make confident technology investments without costly detours",
    summary:
      "Growing businesses shouldn't waste budget on the wrong tools or fragmented vendors. We give leadership clear, practical guidance aligned with your commercial roadmap.",
    deliverables: [
      "Clear technology priorities aligned with your budget & timeline",
      "Honest evaluation of existing systems, software, and vendors",
      "Actionable digital roadmap your whole team can follow",
    ],
    businessImpact: "Smarter IT spending & faster executive alignment",
    image: "/images/advisory-session.jpg",
    imageAlt: "Executives and technology advisor reviewing a strategic roadmap",
  },
  {
    id: "cloud-systems",
    goalKey: "reliability",
    goalLabel: "Protect Uptime & Data",
    tag: "Cloud & Operations",
    idealFor: "For companies requiring dependable uptime and data protection",
    title: "Keep your business online, fast, and protected every day",
    summary:
      "Downtime and lost data hurt revenue and reputation. We manage reliable cloud hosting, automated backups, and continuous monitoring so your team stays focused on customers.",
    deliverables: [
      "Dependable uptime for customer-facing websites and portals",
      "Protected company data with automated daily backups",
      "Smooth updates without disrupting your team's daily work",
    ],
    businessImpact: "Business continuity & peace of mind",
    image: "/images/cloud-infrastructure.jpg",
    imageAlt: "Cloud operations and system uptime monitoring workspace",
  },
  {
    id: "automation",
    goalKey: "efficiency",
    goalLabel: "Save Team Time",
    tag: "Workflow Systems",
    idealFor: "For teams looking to eliminate repetitive manual work",
    title: "Eliminate repetitive manual work across your team",
    summary:
      "Stop losing hours to manual data entry, disconnected spreadsheets, and slow follow-ups. We connect your business tools so inquiries, reports, and approvals move automatically.",
    deliverables: [
      "Faster response times to customer inquiries and requests",
      "Connected business tools that reduce manual errors",
      "Hours saved every week across sales and operations",
    ],
    businessImpact: "More output from your team with less manual effort",
    image: "/images/workflow-systems.jpg",
    imageAlt: "Operations workspace showing streamlined business workflows",
  },
];

export const PROCESS_TABS: ProcessTab[] = [
  {
    id: "approach",
    tabLabel: "Our Approach",
    label: "Business-First Delivery",
    headline: "Technology built around your business goals, not hype.",
    description:
      "We start by understanding your customers, team workflow, and commercial targets—then build the simplest, most reliable digital solution that gets you there.",
    points: [
      {
        title: "Plain-English Communication",
        detail:
          "Clear weekly updates and strategic decisions framed around your business priorities.",
      },
      {
        title: "Built for Real Users",
        detail:
          "Fast loading on mobile and desktop so your clients and staff can get things done effortlessly.",
      },
      {
        title: "Scalable Foundation",
        detail:
          "Systems designed to grow cleanly as your customer base, team, and transactions expand.",
      },
    ],
    highlights: [
      { label: "Primary Focus", value: "Business Outcomes" },
      { label: "Delivery", value: "End-to-End" },
      { label: "Communication", value: "Direct Leadership" },
    ],
  },
  {
    id: "partnership",
    tabLabel: "Client Partnership",
    label: "Dedicated IT Partner",
    headline: "A dedicated digital & IT partner you can rely on.",
    description:
      "We work alongside growing companies and established organizations as an extension of your team—from initial concept through launch and ongoing support.",
    points: [
      {
        title: "Direct Access, Zero Middlemen",
        detail:
          "You work directly with the people building your platform, ensuring fast turnarounds.",
      },
      {
        title: "Milestone Transparency",
        detail:
          "Every phase has a clear deliverable, timeline, and review checkpoint before moving forward.",
      },
      {
        title: "Long-Term Support",
        detail:
          "We stay available after launch to maintain, update, and expand your systems as your business evolves.",
      },
    ],
    highlights: [
      { label: "Engagement", value: "Project or Retainer" },
      { label: "Visibility", value: "Weekly Checkpoints" },
      { label: "Coverage", value: "Lagos & Remote" },
    ],
  },
  {
    id: "guarantees",
    tabLabel: "Business Guarantees",
    label: "Trust & Ownership",
    headline: "Full ownership, registered accountability, and dependable quality.",
    description:
      "When you invest in your digital presence with 0906 Technologies, you get complete clarity on ownership, security, and corporate accountability.",
    points: [
      {
        title: "Full Client Ownership",
        detail:
          "Your brand, website, accounts, and all custom assets built for your business belong completely to you.",
      },
      {
        title: "Security & Reliability",
        detail:
          "Industry-standard protection for customer data, forms, and business operations from day one.",
      },
      {
        title: "Registered Nigerian Entity",
        detail:
          "Officially registered with the Corporate Affairs Commission (CAC BN 10046051) for formal business engagements.",
      },
    ],
    highlights: [
      { label: "Asset Ownership", value: "Completely Yours" },
      { label: "Corporate Status", value: "CAC Active" },
      { label: "Response", value: "Prompt Business Review" },
    ],
  },
];

export interface ShowcasePillar {
  id: string;
  headline: string;
  subtitle: string;
  detail: string;
  image: string;
  imageAlt: string;
}

export interface DeliveryStep {
  name: string;
  detail: string;
}

export interface OperatingPrinciple {
  tag: string;
  title: string;
  description: string;
}

export const HERO_PILLARS = [
  { label: "SERVICES", value: "Digital & IT Solutions" },
  { label: "FOCUS", value: "Reliable & Scalable" },
  { label: "APPROACH", value: "Direct & Transparent" },
  { label: "LOCATION", value: "Lagos • Global" },
] as const;

export const SHOWCASE_PILLARS: ShowcasePillar[] = [
  {
    id: "platforms",
    headline: "Web & Portals",
    subtitle: "Websites & client platforms built to earn trust",
    detail:
      "Fast, mobile-ready company websites, customer portals, and booking systems tailored to how your business operates.",
    image: "/images/studio-team.jpg",
    imageAlt: "0906 Technologies team collaborating on business web platforms",
  },
  {
    id: "advisory",
    headline: "IT Advisory",
    subtitle: "Practical digital strategy without guesswork",
    detail:
      "Clear, executive-level technology guidance so your business invests in tools that deliver measurable return.",
    image: "/images/advisory-session.jpg",
    imageAlt: "Technology advisory session reviewing a business digital roadmap",
  },
  {
    id: "cloud",
    headline: "Cloud & Uptime",
    subtitle: "Secure hosting, backups & daily reliability",
    detail:
      "Protected company data, automated backups, and dependable uptime so your operations run smoothly every day.",
    image: "/images/cloud-infrastructure.jpg",
    imageAlt: "Modern cloud infrastructure and reliability monitoring workspace",
  },
  {
    id: "automation",
    headline: "Workflow Systems",
    subtitle: "Connected workflows that save hours weekly",
    detail:
      "Streamlined inquiries, automated reporting, and connected business tools integrated cleanly into your operations.",
    image: "/images/workflow-systems.jpg",
    imageAlt: "Streamlined business workflow and analytics dashboard workspace",
  },
];

export interface PartnerItem {
  name: string;
  category: string;
  summary: string;
}

export const CLIENT_PARTNERS: PartnerItem[] = [
  {
    name: "Dexta Africa",
    category: "Real Estate",
    summary:
      "Modern website redesign, email marketing integration, client portals, and streamlined internal operations.",
  },
  {
    name: "ClaudyGod Music & Ministry",
    category: "Media & Ministry",
    summary:
      "Official web platform, dedicated mobile app, and expanded digital visibility.",
  },
  {
    name: "Wisdom Church",
    category: "Faith & Community",
    summary:
      "Digital presence, member engagement channels, and online communication systems.",
  },
  {
    name: "MERP Services",
    category: "Training & Services",
    summary:
      "Custom E-Learning Portal built for structured online training and learner delivery.",
  },
];

export interface TrustHighlight {
  quote: string;
  attribution: string;
  role: string;
  tag: string;
}

export const TRUST_HIGHLIGHTS: TrustHighlight[] = [
  {
    quote:
      "0906 Technologies redesigned our website into a modern, user-centered real estate platform, integrated our email marketing, and built digital portals that made client communication and internal workflows much smoother.",
    attribution: "Dexta Africa",
    role: "Real Estate • Client Portal & Web Platform",
    tag: "Real Estate",
  },
  {
    quote:
      "Working with 0906 Technologies gave us a cohesive official website and a dedicated mobile app—making it effortless for our global audience to discover our music, follow ministry updates, and stay connected.",
    attribution: "ClaudyGod Music & Ministry",
    role: "Media & Ministry • Website & Mobile App",
    tag: "Web & Mobile App",
  },
  {
    quote:
      "0906 Technologies elevated our online presence and gave our church clearer, more dependable digital channels—keeping members engaged and making it easy for first-time visitors to connect with us.",
    attribution: "Wisdom Church",
    role: "Faith & Community • Digital Presence",
    tag: "Community Systems",
  },
  {
    quote:
      "Building our custom E-Learning Portal with 0906 Technologies has given us a structured, reliable way to onboard learners and deliver corporate training online without technical friction.",
    attribution: "MERP Services",
    role: "Corporate Training • E-Learning Portal",
    tag: "E-Learning Portal",
  },
];

export const DELIVERY_STEPS: DeliveryStep[] = [
  {
    name: "Discovery",
    detail: "We listen to your goals, customer needs, and business priorities.",
  },
  {
    name: "Blueprint",
    detail: "You receive a clear plan, timeline, and design before we build.",
  },
  {
    name: "Delivery",
    detail: "Weekly progress updates with real previews you can test anytime.",
  },
  {
    name: "Launch & Care",
    detail: "Smooth go-live, full ownership handover, and ongoing support.",
  },
];

export const OPERATING_PRINCIPLES: OperatingPrinciple[] = [
  {
    tag: "Clarity",
    title: "Business Outcomes First",
    description:
      "Every technology recommendation is anchored in measurable commercial value—helping your team serve customers faster, reduce manual friction, and scale with confidence.",
  },
  {
    tag: "Accountability",
    title: "Direct, Transparent Delivery",
    description:
      "You receive clear timelines, weekly milestone visibility, and direct access to the team delivering your platform.",
  },
  {
    tag: "Ownership",
    title: "Built for Long-Term Value",
    description:
      "We engineer dependable, maintainable digital systems with full client ownership—ensuring your business retains complete control over its assets and growth.",
  },
];

export interface TrainingProgram {
  id: string;
  audience: string;
  title: string;
  summary: string;
  outcomes: string[];
}

export const TRAINING_PROGRAMS: TrainingProgram[] = [
  {
    id: "workplace-productivity",
    audience: "Operations & Admin Teams",
    title: "Digital Workplace & Productivity",
    summary:
      "Practical training to help your staff work faster with modern cloud tools, shared documentation, and organized daily workflows.",
    outcomes: [
      "Confident everyday use of cloud & collaboration tools",
      "Cleaner internal communication and file organization",
      "Fewer bottlenecks across day-to-day business tasks",
    ],
  },
  {
    id: "web-digital-growth",
    audience: "Marketing & Client Teams",
    title: "Web Platforms & Digital Visibility",
    summary:
      "Hands-on guidance for teams managing company websites, client portals, email marketing, and online customer engagement.",
    outcomes: [
      "Manage website updates and content independently",
      "Run structured email marketing & client follow-ups",
      "Improve digital visibility and customer experience",
    ],
  },
  {
    id: "custom-workshops",
    audience: "Tailored for Your Business",
    title: "Custom Corporate IT Workshops",
    summary:
      "Bespoke on-site or remote training sessions built around your company's exact tools, goals, and team experience level.",
    outcomes: [
      "Curriculum tailored to your industry and team",
      "Live Q&A and practical hands-on exercises",
      "Post-workshop reference guides for your staff",
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-services",
    category: "Services",
    question: "How can 0906 Technologies help my business?",
    answer:
      "We design and build websites, client portals, standalone mobile apps, workflow automations, and managed cloud systems—giving growing organizations one dependable partner from strategy to launch.",
  },
  {
    id: "faq-mobile",
    category: "Mobile Apps",
    question:
      "Can you build a standalone mobile app without redesigning our website?",
    answer:
      "Yes. We build standalone iOS and Android apps with their own cloud backend, authentication, and App Store/Google Play release—or connect them directly to your existing website, CRM, or database.",
  },
  {
    id: "faq-clients",
    category: "Clients",
    question: "What types of organizations do you work with?",
    answer:
      "We partner with ambitious businesses, startups, ministries, and training institutions across real estate, media, education, and services—tailoring every system to your team and customers.",
  },
  {
    id: "faq-timelines",
    category: "Timeline & Pricing",
    question: "How long does a project take, and how is pricing structured?",
    answer:
      "After a short discovery call, you receive a fixed milestone plan, timeline, and transparent quote upfront. Most web platforms launch in weeks, with weekly live previews so your team stays in control.",
  },
  {
    id: "faq-ownership",
    category: "Ownership",
    question: "Do we own everything you build for our company?",
    answer:
      "Yes. Once agreed milestones are completed, all source code, domains, cloud accounts, and digital assets created for your project belong 100% to your organization.",
  },
  {
    id: "faq-engagement",
    category: "Getting Started",
    question: "How do we get started on a project?",
    answer:
      "Select your scope above, send a short note on our Contact page, or register your organization on our Client Onboarding page. We respond within one business day with clear next steps.",
  },
];

export const CASE_STUDIES: ProjectRecord[] = [
  {
    id: "case-dexta-africa",
    slug: "dexta-africa",
    title: "Modern Real Estate Website, Client Portals & Email Marketing",
    client_name: "Dexta Africa",
    industry: "Real Estate",
    summary:
      "Redeveloped Dexta Africa's website into a modern, user-centered real estate platform, integrated structured email marketing, and introduced digital portals to simplify client communication and internal workflows.",
    challenge:
      "Prospective property buyers and partners needed a clearer, more trustworthy digital experience, while internal teams spent significant time handling manual client follow-ups and scattered property inquiries.",
    solution:
      "We redesigned the company website around buyer clarity and mobile speed, integrated automated email marketing journeys, and built dedicated digital portals that connect client requests directly to internal team workflows.",
    outcomes: [
      "User-centered real estate website",
      "Integrated email marketing",
      "Client communication portals",
      "Streamlined internal processes",
    ],
    cover_s3_key: "/images/studio-team.jpg",
    is_featured: true,
    is_published: true,
    sort_order: 1,
    created_at: "2026-01-15T00:00:00Z",
    updated_at: "2026-01-15T00:00:00Z",
  },
  {
    id: "case-claudygod",
    slug: "claudygod-music-ministry",
    title: "Official Web Platform, Mobile App & Digital Visibility",
    client_name: "ClaudyGod Music & Ministry",
    industry: "Media & Ministry",
    summary:
      "Built the official website and dedicated mobile application for ClaudyGod Music & Ministry, strengthening digital visibility and connecting their content seamlessly with a global audience.",
    challenge:
      "Audiences across regions needed one dependable home to discover releases, follow ministry updates, and engage on both web and mobile without fragmented links.",
    solution:
      "We designed and delivered a cohesive web platform paired with a dedicated mobile application, structured content publishing, and search-ready visibility across key digital channels.",
    outcomes: [
      "Official web platform launch",
      "Dedicated mobile application",
      "Expanded global digital visibility",
    ],
    cover_s3_key: "/images/advisory-session.jpg",
    is_featured: true,
    is_published: true,
    sort_order: 2,
    created_at: "2026-01-20T00:00:00Z",
    updated_at: "2026-01-20T00:00:00Z",
  },
  {
    id: "case-wisdom-church",
    slug: "wisdom-church",
    title: "Digital Presence & Connected Member Communication Systems",
    client_name: "Wisdom Church",
    industry: "Faith & Community",
    summary:
      "Elevated Wisdom Church's digital presence and introduced reliable online communication channels that keep members and newcomers connected throughout the week.",
    challenge:
      "Important announcements, events, and community updates needed a clearer, more accessible online channel so members and first-time visitors could stay informed effortlessly.",
    solution:
      "We refreshed their digital presence with an approachable web experience, clear visitor pathways, and structured online communication tools built for consistent weekly engagement.",
    outcomes: [
      "Modern community web presence",
      "Clearer member communication",
      "Accessible visitor pathways",
    ],
    cover_s3_key: "/images/cloud-infrastructure.jpg",
    is_featured: false,
    is_published: true,
    sort_order: 3,
    created_at: "2026-01-25T00:00:00Z",
    updated_at: "2026-01-25T00:00:00Z",
  },
  {
    id: "case-merp-services",
    slug: "merp-services",
    title: "Custom E-Learning Portal for Structured Digital Training",
    client_name: "MERP Services",
    industry: "Corporate Training",
    summary:
      "Designing and building a tailored E-Learning Portal for MERP Services to support structured course delivery, smooth learner onboarding, and scalable online training.",
    challenge:
      "Delivering structured corporate and professional training online required a dependable portal where learners could enroll, access course materials cleanly, and progress without technical friction.",
    solution:
      "We are engineering a dedicated E-Learning Portal tailored to MERP Services' curriculum—combining intuitive learner onboarding, organized course modules, and simple administrative management.",
    outcomes: [
      "Custom E-Learning Portal",
      "Smooth learner onboarding",
      "Scalable course delivery",
    ],
    cover_s3_key: "/images/workflow-systems.jpg",
    is_featured: false,
    is_published: true,
    sort_order: 4,
    created_at: "2026-02-01T00:00:00Z",
    updated_at: "2026-02-01T00:00:00Z",
  },
];
