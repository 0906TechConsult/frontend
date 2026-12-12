import type { MetadataRoute } from "next";
import { getPublishedProjects } from "@/lib/api/cms";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://0906tech.com"
  ).replace(/\/+$/, "");

  const staticRoutes = [
    "",
    "/capabilities",
    "/projects",
    "/architecture",
    "/company",
    "/careers",
    "/contact",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const projects = await getPublishedProjects();
  const projectRoutes = projects.map((p) => ({
    url: `${siteUrl}/projects/${p.slug}`,
    lastModified: new Date(p.updated_at || p.created_at),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...projectRoutes];
}
