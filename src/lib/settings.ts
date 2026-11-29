import { prisma } from "@/lib/prisma";

export type SocialLink = { label: string; url: string };
export type SiteSettings = { socialLinks: SocialLink[]; footerNote: string; heroImageUrl: string };

export const DEFAULT_SETTINGS: SiteSettings = { socialLinks: [], footerNote: "", heroImageUrl: "" };

export const SETTINGS_KEY = "site";

export async function getSiteSettings(): Promise<SiteSettings> {
  const row = await prisma.siteSetting.findUnique({ where: { key: SETTINGS_KEY } });
  if (!row) return DEFAULT_SETTINGS;
  try {
    const parsed = JSON.parse(row.value) as Partial<SiteSettings>;
    return {
      socialLinks: Array.isArray(parsed.socialLinks) ? parsed.socialLinks : [],
      footerNote: typeof parsed.footerNote === "string" ? parsed.footerNote : "",
      heroImageUrl: typeof parsed.heroImageUrl === "string" ? parsed.heroImageUrl : "",
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getProfile() {
  const profile = await prisma.profile.findUnique({ where: { id: "main" } });
  return profile ?? { id: "main", tagline: "", introMarkdown: "" };
}
