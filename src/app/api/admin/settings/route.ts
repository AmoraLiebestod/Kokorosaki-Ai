import { prisma } from "@/lib/prisma";
import { jsonError, ok, requireAdmin, sameOrigin } from "@/lib/http";
import { settingsSchema } from "@/lib/validate";
import { audit } from "@/lib/audit";
import { getSiteSettings, SETTINGS_KEY, type SiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const settings = await getSiteSettings();
  return ok({ settings });
}

export async function PUT(req: Request) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const body = await req.json().catch(() => null);
  if (!body) return jsonError("请求格式不正确");

  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "参数不正确");

  const current = await getSiteSettings();
  const next: SiteSettings = {
    socialLinks: parsed.data.socialLinks ?? current.socialLinks,
    footerNote: parsed.data.footerNote ?? current.footerNote,
    heroImageUrl: parsed.data.heroImageUrl !== undefined ? parsed.data.heroImageUrl : current.heroImageUrl,
  };

  await prisma.siteSetting.upsert({
    where: { key: SETTINGS_KEY },
    create: { key: SETTINGS_KEY, value: JSON.stringify(next) },
    update: { value: JSON.stringify(next) },
  });

  await audit({
    actorId: admin.id,
    action: "settings.update",
    targetType: "SiteSetting",
    targetId: SETTINGS_KEY,
  });

  return ok({ settings: next });
}