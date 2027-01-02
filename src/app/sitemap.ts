import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { getCachedPublicContent } from "@/lib/server-content";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  const staticRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "", changeFrequency: "weekly", priority: 1.0 },
    { path: "/events", changeFrequency: "weekly", priority: 0.9 },
    { path: "/events/fests/vectors", changeFrequency: "monthly", priority: 0.9 },
    { path: "/events/fests/kurukshetra", changeFrequency: "monthly", priority: 0.9 },
    { path: "/events/fests/rhythms", changeFrequency: "monthly", priority: 0.9 },
    { path: "/about/overview", changeFrequency: "monthly", priority: 0.8 },
    { path: "/about/messages", changeFrequency: "monthly", priority: 0.8 },
    { path: "/about/achievements", changeFrequency: "monthly", priority: 0.8 },
    { path: "/about/achievements/highlights", changeFrequency: "monthly", priority: 0.8 },
    { path: "/about/achievements/nptel", changeFrequency: "monthly", priority: 0.8 },
    { path: "/about/achievements/projects", changeFrequency: "monthly", priority: 0.8 },
    { path: "/resources", changeFrequency: "monthly", priority: 0.8 },
    { path: "/team", changeFrequency: "monthly", priority: 0.8 },
    { path: "/staff", changeFrequency: "monthly", priority: 0.8 },
    { path: "/privacy", changeFrequency: "monthly", priority: 0.8 },
    { path: "/terms", changeFrequency: "monthly", priority: 0.8 },
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const snapshot = await getCachedPublicContent();
  if (!snapshot) {
    return staticEntries;
  }

  const toDynamic = (
    prefix: string,
    items: Array<{ id: string }>,
    priority: number
  ): MetadataRoute.Sitemap =>
    items
      .filter((item) => Boolean(item?.id))
      .map((item) => ({
        url: `${SITE_URL}${prefix}/${encodeURIComponent(item.id)}`,
        lastModified,
        changeFrequency: "monthly",
        priority,
      }));

  return [
    ...staticEntries,
    ...toDynamic("/events", snapshot.events, 0.8),
    ...toDynamic("/team", snapshot.team, 0.7),
    ...toDynamic("/staff", snapshot.staff, 0.7),
    ...toDynamic("/resources", snapshot.resources, 0.7),
  ];
}
