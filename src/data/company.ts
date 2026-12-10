export interface CapabilityItem {
  id: string;
  tag: string;
  idealFor: string;
  title: string;
  summary: string;
  deliverables: string[];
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
  email: "peter4tech@gmail.com",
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
  { label: "How We Work", href: "/architecture" },
  { label: "About Us", href: "/company" },
  { label: "Contact", href: "/contact" },
] as const;

export const CAPABILITIES: CapabilityItem[] = [
  {
    id: "custom-software",
    tag: "Digital Platforms",
    idealFor: "Ideal for businesses launching or modernizing their online presence",
    title: "Websites, Portals & Custom Business Apps",
    summary:
      "We design and build fast, reliable websites, customer portals, and internal business tools tailored to how your company actually operates.",
    deliverables: [
      "Modern, mobile-ready company websites & web apps",
      "Customer portals, dashboards & booking systems",
      "Clean user experience built for trust and conversion",
    ],
    image: "/images/studio-team.jpg",
    imageAlt: "0906 Technologies team designing modern business web platforms",
  },
  {
    id: "technical-consultancy",
    tag: "IT Advisory",
    idealFor: "Ideal for leadership teams planning digital growth or system upgrades",
    title: "Digital Strategy & IT Consultancy",
    summary:
      "Clear, practical guidance for business leaders making technology decisions—helping you choose the right tools, avoid costly mistakes, and scale smoothly.",
    deliverables: [
      "Technology roadmap & digital transformation planning",
      "Independent review of existing systems & vendors",
      "Clear IT advisory aligned with your commercial goals",
    ],
    image: "/images/advisory-session.jpg",
    imageAlt: "Executives and technology advisor reviewing a strategic roadmap",
  },
  {
    id: "cloud-systems",
    tag: "Cloud & Operations",
    idealFor: "Ideal for companies requiring dependable uptime and data protection",
    title: "Reliable Cloud Hosting & System Uptime",
    summary:
      "We set up secure, dependable hosting and automated backups so your business platforms stay fast, protected, and online around the clock.",
    deliverables: [
      "Managed cloud setup & smooth domain/site launches",
      "Automated backups, security & performance monitoring",
      "Predictable, low-maintenance ongoing operations",
    ],
    image: "/images/cloud-infrastructure.jpg",
    imageAlt: "Cloud operations and system uptime monitoring workspace",
  },
  {
    id: "automation",
    tag: "Workflow Systems",
    idealFor: "Ideal for teams looking to eliminate repetitive manual work",
    title: "Business Process & Workflow Automation",
    summary:
      "Save hours of repetitive manual work by connecting your existing tools, automating routine reports, and streamlining customer follow-ups.",
    deliverables: [
      "Automated customer inquiries, forms & notifications",
      "Streamlined document handling & internal workflows",
      "Seamless integration between your existing business tools",
    ],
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
      "We redeveloped Dexta Africa's website into a modern, user-centered real estate platform, integrated email marketing, and built digital portals that simplified client communication and internal workflows.",
    attribution: "Dexta Africa",
    role: "Real Estate • Web, Portals & Email Marketing",
    tag: "Real Estate",
  },
  {
    quote:
      "For ClaudyGod Music & Ministry, we developed their official website, built a dedicated mobile application, and strengthened their digital visibility to connect with a wider global audience.",
    attribution: "ClaudyGod Music & Ministry",
    role: "Media & Ministry • Website, Mobile App & Growth",
    tag: "Web & Mobile App",
  },
  {
    quote:
      "We partnered with Wisdom Church to elevate their digital presence, streamline member communication, and create reliable online channels that keep their community connected.",
    attribution: "Wisdom Church",
    role: "Faith & Community • Digital Presence & Systems",
    tag: "Community Systems",
  },
  {
    quote:
      "We are developing a tailored E-Learning Portal for MERP Services—enabling structured course delivery, smooth learner onboarding, and scalable digital training.",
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

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-services",
    question: "How can 0906 Technologies help my business?",
    answer:
      "We help companies build and upgrade their digital presence and IT systems—from modern websites and customer portals to workflow automation, cloud hosting, and ongoing IT consultancy.",
  },
  {
    id: "faq-clients",
    question: "What types of organizations do you work with?",
    answer:
      "We work with growing businesses, startups, and established enterprises across industries. Whether you need a new digital platform or reliable IT guidance, we tailor our engagement to your stage.",
  },
  {
    id: "faq-engagement",
    question: "How do we get started on a project?",
    answer:
      "Send us a short message through our Contact page or email peter4tech@gmail.com. We will schedule a brief discovery conversation to understand your goals and share a clear plan, timeline, and quote.",
  },
  {
    id: "faq-ownership",
    question: "Do we own everything you build for our company?",
    answer:
      "Yes. Once agreed milestones are completed, all website, software, accounts, and business assets created for your project belong entirely to your company.",
  },
];
