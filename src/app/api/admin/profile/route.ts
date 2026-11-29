import { prisma } from "@/lib/prisma";
import { jsonError, ok, requireAdmin, sameOrigin } from "@/lib/http";
import { profileSchema } from "@/lib/validate";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function PUT(req: Request) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const body = await req.json().catch(() => null);
  if (!body) return jsonError("请求格式不正确");

  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "参数不正确");

  const { tagline, introMarkdown } = parsed.data;

  const profile = await prisma.profile.upsert({
    where: { id: "main" },
    create: { id: "main", tagline, introMarkdown },
    update: { tagline, introMarkdown },
  });

  await audit({
    actorId: admin.id,
    action: "profile.update",
    targetType: "Profile",
    targetId: "main",
  });

  return ok({ profile });
}