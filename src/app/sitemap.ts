import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const routes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "", changeFrequency: "weekly", priority: 1.0 },
    { path: "/events", changeFrequency: "weekly", priority: 0.9 },
    { path: "/events/fests/vectors", changeFrequency: "monthly", priority: 0.9 },
    { path: "/events/fests/kurukshetra", changeFrequency: "monthly", priority: 0.9 },
    { path: "/events/fests/rhythms", changeFrequency: "monthly", priority: 0.9 },
    { path: "/about", changeFrequency: "monthly", priority: 0.8 },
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

  return routes.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
