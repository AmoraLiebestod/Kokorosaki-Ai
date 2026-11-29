import { prisma } from "@/lib/prisma";
import { jsonError, ok, requireAdmin, sameOrigin } from "@/lib/http";
import { fanArtModerationSchema } from "@/lib/validate";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

type Params = { params: { id: string } };

export async function PATCH(req: Request, { params }: Params) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const body = await req.json().catch(() => null);
  if (!body) return jsonError("请求格式不正确");

  const parsed = fanArtModerationSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "参数不正确");

  const d = parsed.data;

  const item = await prisma.fanArt
    .update({
      where: { id: params.id },
      data: {
        ...(d.status !== undefined ? { status: d.status } : {}),
        ...(d.reviewNote !== undefined ? { reviewNote: d.reviewNote || null } : {}),
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.description !== undefined ? { description: d.description } : {}),
        ...(d.authorName !== undefined ? { authorName: d.authorName } : {}),
      },
    })
    .catch(() => null);

  if (!item) return jsonError("作品不存在", 404);

  await audit({
    actorId: admin.id,
    action: "fanart.moderate",
    targetType: "FanArt",
    targetId: item.id,
    meta: { status: item.status, note: d.reviewNote ?? null },
  });

  return ok({ item });
}

export async function DELETE(req: Request, { params }: Params) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const item = await prisma.fanArt.delete({ where: { id: params.id } }).catch(() => null);
  if (!item) return jsonError("作品不存在", 404);

  await audit({
    actorId: admin.id,
    action: "fanart.delete",
    targetType: "FanArt",
    targetId: item.id,
  });

  return ok({ deleted: true });
}