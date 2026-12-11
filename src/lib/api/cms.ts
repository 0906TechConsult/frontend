import {
  CAPABILITIES,
  CASE_STUDIES,
  COMPANY_PROFILE,
  FAQ_ITEMS,
  type CapabilityItem,
  type FaqItem,
} from "@/data/company";
import { backendFetch } from "./client";
import type {
  CompanySetting,
  HeroSetting,
  ProjectRecord,
  PublicBootstrapData,
  ServiceRecord,
  TeamMemberRecord,
} from "./types";

const SERVICE_VISUAL_PRESETS: Record<
  string,
  Partial<CapabilityItem>
> = {
  "enterprise-architecture": {
    goalKey: "customers",
    goalLabel: "Enterprise Architecture",
    tag: "Cloud & Core Systems",
    idealFor: "For organizations scaling high-throughput platforms",
    businessImpact: "99.99% reliability & clean horizontal scale",
    image: "/images/cloud-infrastructure.jpg",
    imageAlt: "0906 Technologies enterprise cloud and backend architecture",
  },
  "ai-data-platforms": {
    goalKey: "efficiency",
    goalLabel: "AI & Data Platforms",
    tag: "Data & Automation",
    idealFor: "For teams building secure, event-driven data pipelines",
    businessImpact: "Faster decisions & automated operational workflows",
    image: "/images/workflow-systems.jpg",
    imageAlt: "0906 Technologies AI and data engineering workspace",
  },
  "fractional-cto-advisory": {
    goalKey: "strategy",
    goalLabel: "Technical Advisory",
    tag: "IT & CTO Advisory",
    idealFor: "For founders & investors planning high-stakes technical roadmaps",
    businessImpact: "Confident technology investments & executive alignment",
    image: "/images/advisory-session.jpg",
    imageAlt: "0906 Technologies technical due diligence and advisory session",
  },
};

const FALLBACK_IMAGES = [
  "/images/studio-team.jpg",
  "/images/advisory-session.jpg",
  "/images/cloud-infrastructure.jpg",
  "/images/workflow-systems.jpg",
];

export function mapServicesToCapabilities(
  services: ServiceRecord[] | undefined
): CapabilityItem[] {
  if (!services || services.length === 0) {
    return CAPABILITIES;
  }

  return services.map((svc, idx) => {
    const preset = SERVICE_VISUAL_PRESETS[svc.slug] ?? {};
    return {
      id: svc.slug || svc.id,
      goalKey: preset.goalKey ?? svc.slug ?? `svc-${idx}`,
      goalLabel: preset.goalLabel ?? svc.title,
      tag: preset.tag ?? "Enterprise Solution",
      idealFor:
        preset.idealFor ??
        "For organizations seeking dependable digital execution",
      title: svc.title,
      summary: svc.summary,
      deliverables:
        Array.isArray(svc.deliverables) && svc.deliverables.length > 0
          ? svc.deliverables
          : ["Tailored architecture & delivery plan"],
      businessImpact:
        preset.businessImpact ?? "Measurable operational clarity & scale",
      image: preset.image ?? FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length],
      imageAlt: preset.imageAlt ?? `${svc.title} — 0906 Technologies`,
    };
  });
}

export interface HydratedSiteContent {
  source: "backend" | "fallback";
  hero: HeroSetting;
  company: CompanySetting;
  capabilities: CapabilityItem[];
  projects: ProjectRecord[];
  team: TeamMemberRecord[];
  faqs: FaqItem[];
}

export async function getPublicBootstrap(): Promise<HydratedSiteContent> {
  try {
    const data = await backendFetch<PublicBootstrapData>(
      "/api/v1/public/bootstrap",
      {
        method: "GET",
        timeoutMs: 3500,
        cache: "no-store",
      }
    );

    const faqs: FaqItem[] =
      data.faqs && data.faqs.length > 0
        ? data.faqs.map((f) => ({
            id: f.id,
            question: f.question,
            answer: f.answer,
          }))
        : FAQ_ITEMS;

    return {
      source: "backend",
      hero: (data.settings?.hero as HeroSetting) ?? {},
      company: (data.settings?.company as CompanySetting) ?? {
        name: COMPANY_PROFILE.name,
        email: COMPANY_PROFILE.email,
      },
      capabilities: mapServicesToCapabilities(data.services),
      projects: data.projects ?? [],
      team: data.team ?? [],
      faqs,
    };
  } catch {
    return {
      source: "fallback",
      hero: {},
      company: {
        name: COMPANY_PROFILE.name,
        email: COMPANY_PROFILE.email,
      },
      capabilities: CAPABILITIES,
      projects: [],
      team: [],
      faqs: FAQ_ITEMS,
    };
  }
}

export async function getPublishedProjects(): Promise<ProjectRecord[]> {
  try {
    const res = await backendFetch<{ projects: ProjectRecord[] }>(
      "/api/v1/projects",
      {
        method: "GET",
        timeoutMs: 3500,
        cache: "no-store",
      }
    );
    const liveProjects = res.projects ?? [];
    if (liveProjects.length === 0) {
      return CASE_STUDIES;
    }
    const seenSlugs = new Set(liveProjects.map((p) => p.slug));
    const merged = [
      ...liveProjects,
      ...CASE_STUDIES.filter((c) => !seenSlugs.has(c.slug)),
    ];
    return merged;
  } catch {
    return CASE_STUDIES;
  }
}

export async function getProjectBySlug(
  slug: string
): Promise<ProjectRecord | null> {
  try {
    const project = await backendFetch<ProjectRecord>(
      `/api/v1/projects/${encodeURIComponent(slug)}`,
      {
        method: "GET",
        timeoutMs: 3500,
        cache: "no-store",
      }
    );
    if (project) return project;
  } catch {
    // Fall back to curated client projects below
  }
  return CASE_STUDIES.find((c) => c.slug === slug) ?? null;
}
