import type { MetadataRoute } from "next";

const PATHS: Array<{ path: string; priority: number; freq: "weekly" | "daily" }> = [
  { path: "", priority: 1, freq: "weekly" },
  { path: "/profile", priority: 0.8, freq: "weekly" },
  { path: "/persona", priority: 0.8, freq: "weekly" },
  { path: "/gallery", priority: 0.8, freq: "daily" },
  { path: "/fanart", priority: 0.8, freq: "daily" },
  { path: "/marshmallow", priority: 0.7, freq: "daily" },
  { path: "/login", priority: 0.3, freq: "weekly" },
  { path: "/register", priority: 0.3, freq: "weekly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const now = new Date();

  return PATHS.map((item) => ({
    url: base + item.path,
    lastModified: now,
    changeFrequency: item.freq,
    priority: item.priority,
  }));
}