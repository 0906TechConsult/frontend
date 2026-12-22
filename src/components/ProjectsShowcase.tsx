"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { TiltMotionCard } from "@/components/ui/TiltMotionCard";
import type { ProjectRecord } from "@/lib/api/types";
import { cn } from "@/lib/cn";

const FALLBACK_IMAGES = [
  "/images/studio-team.jpg",
  "/images/advisory-session.jpg",
  "/images/cloud-infrastructure.jpg",
  "/images/workflow-systems.jpg",
];

function getProjectImage(project: ProjectRecord, idx: number): string {
  if (project.cover_s3_key && project.cover_s3_key.startsWith("/")) {
    return project.cover_s3_key;
  }
  return FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length];
}

export function ProjectsShowcase({ projects }: { projects: ProjectRecord[] }) {
  const [selectedIndustry, setSelectedIndustry] = useState<string>("All");

  const industries = useMemo(() => {
    const unique = Array.from(
      new Set(
        projects
          .map((p) => p.industry?.trim())
          .filter((v): v is string => Boolean(v))
      )
    );
    return ["All", ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedIndustry === "All") return projects;
    return projects.filter((p) => p.industry?.trim() === selectedIndustry);
  }, [projects, selectedIndustry]);

  const featured =
    selectedIndustry === "All"
      ? filtered.find((p) => p.is_featured) ?? filtered[0]
      : null;

  const gridProjects = featured
    ? filtered.filter((p) => p.id !== featured.id)
    : filtered;

  return (
    <div className="space-y-8">
      {/* Compact Industry Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter projects by industry"
          className="flex flex-wrap items-center gap-2"
        >
          {industries.map((industry) => {
            const active = selectedIndustry === industry;
            return (
              <button
                key={industry}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedIndustry(industry)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium transition-all duration-200",
                  active
                    ? "border-contrast-bg bg-contrast-bg font-semibold text-contrast-text"
                    : "border-line bg-surface text-light-muted hover:border-signal hover:text-light"
                )}
              >
                {industry === "All" ? `All Work (${projects.length})` : industry}
              </button>
            );
          })}
        </div>

        <p className="font-mono text-xs text-light-muted">
          {filtered.length}{" "}
          {filtered.length === 1 ? "engagement" : "engagements"}
        </p>
      </div>

      {/* Featured 3D Motion Spotlight */}
      {featured && (
        <Reveal>
          <TiltMotionCard maxTilt={4} className="p-4 sm:p-6">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
              {/* Video-feel Motion Visual */}
              <Link
                href={`/projects/${featured.slug}`}
                className="relative aspect-video overflow-hidden rounded-xl border border-line bg-canvas lg:col-span-6"
                style={{ position: "relative" }}
              >
                <Image
                  src={getProjectImage(featured, 0)}
                  alt={`${featured.client_name || featured.title} showcase`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="video-reel-motion object-cover"
                  priority
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-t from-ink/80 via-ink/20 to-transparent"
                />
                <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-white/20 bg-ink/75 px-3 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-md">
                    {featured.industry || "Client Work"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-ink/75 px-2.5 py-1 font-mono text-[10px] text-emerald backdrop-blur-md">
                    <span className="status-dot-pulse h-1.5 w-1.5 rounded-full bg-emerald" />
                    LIVE WORK
                  </span>
                </div>
                <div className="absolute right-4 bottom-3 left-4 flex items-end justify-between gap-3">
                  <p className="font-mono text-xs font-semibold tracking-wider text-white uppercase">
                    {featured.client_name || "Featured Client"}
                  </p>
                  <span className="font-mono text-[11px] text-white/80">
                    View Project &rarr;
                  </span>
                </div>
              </Link>

              {/* Concise Business Summary */}
              <div className="flex flex-col justify-between lg:col-span-6 lg:pl-2">
                <div>
                  <span className="font-mono text-[11px] tracking-widest text-emerald uppercase">
                    Featured Engagement
                  </span>
                  <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-light sm:text-2xl">
                    {featured.title}
                  </h3>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-light-muted">
                    {featured.summary}
                  </p>

                  {Array.isArray(featured.outcomes) &&
                    featured.outcomes.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {featured.outcomes.slice(0, 3).map((outcome) => (
                          <li
                            key={outcome}
                            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-3 py-1 font-mono text-[11px] text-light"
                          >
                            <CheckIcon className="h-3.5 w-3.5 text-emerald" />
                            <span>{outcome}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-line pt-4">
                  <ButtonLink
                    href={`/projects/${featured.slug}`}
                    variant="primary"
                    size="sm"
                    rightIcon={<ArrowRightIcon className="h-3.5 w-3.5" />}
                    className="font-mono"
                  >
                    View Project
                  </ButtonLink>
                  <Link
                    href="/contact"
                    className="font-mono text-xs font-medium text-light-muted transition-colors hover:text-light"
                  >
                    Start something similar &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </TiltMotionCard>
        </Reveal>
      )}

      {/* Compact 3D Motion Projects Row */}
      {gridProjects.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {gridProjects.map((project, idx) => (
            <Reveal key={project.id} delayMs={idx * 70}>
              <TiltMotionCard
                maxTilt={6}
                className="flex h-full flex-col justify-between p-4"
              >
                <div>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="relative block aspect-video overflow-hidden rounded-xl border border-line bg-canvas"
                    style={{ position: "relative" }}
                  >
                    <Image
                      src={getProjectImage(project, idx + 1)}
                      alt={`${project.client_name || project.title} preview`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="video-reel-motion object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-linear-to-t from-ink/80 via-ink/15 to-transparent"
                    />
                    <div className="absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2">
                      <span className="rounded-full border border-white/20 bg-ink/75 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur-md">
                        {project.industry || "Client Work"}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-ink/75 px-2 py-0.5 font-mono text-[9px] text-white/90 backdrop-blur-md">
                        <span className="status-dot-pulse h-1.5 w-1.5 rounded-full bg-signal" />
                        REEL
                      </span>
                    </div>
                    {project.client_name && (
                      <p className="absolute right-3 bottom-2.5 left-3 font-mono text-xs font-semibold tracking-wider text-white uppercase">
                        {project.client_name}
                      </p>
                    )}
                  </Link>

                  <h3 className="mt-4 text-lg font-semibold tracking-tight text-light">
                    {project.title}
                  </h3>

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-light-muted">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="group/link inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-signal transition-colors hover:text-light"
                  >
                    <span>View Project</span>
                    <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5" />
                  </Link>
                  {project.outcomes?.[0] && (
                    <span className="truncate pl-3 font-mono text-[10px] text-light-muted">
                      {project.outcomes[0]}
                    </span>
                  )}
                </div>
              </TiltMotionCard>
            </Reveal>
          ))}
        </div>
      )}

      {/* Slim Conversion Bar */}
      <Reveal delayMs={100}>
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:px-7">
          <div>
            <h3 className="text-lg font-semibold tracking-tight text-light">
              Have a similar goal for your organization?
            </h3>
            <p className="mt-0.5 text-sm text-light-muted">
              From modern websites and portals to workflow automation—let&apos;s
              discuss your next step.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <ButtonLink href="/contact" variant="primary" size="md">
              Start a Project &rarr;
            </ButtonLink>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
