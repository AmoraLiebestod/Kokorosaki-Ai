import { prisma } from "@/lib/prisma";
import { jsonError, ok, requireAdmin, sameOrigin } from "@/lib/http";
import { personaSchema } from "@/lib/validate";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

type Params = { params: { id: string } };

export async function PATCH(req: Request, { params }: Params) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const body = await req.json().catch(() => null);
  if (!body) return jsonError("请求格式不正确");

  const parsed = personaSchema.partial().safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "参数不正确");

  const d = parsed.data;

  const item = await prisma.personaEntry
    .update({
      where: { id: params.id },
      data: {
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.body !== undefined ? { body: d.body } : {}),
        ...(d.imageUrl !== undefined ? { imageUrl: d.imageUrl || null } : {}),
        ...(d.imageKey !== undefined ? { imageKey: d.imageKey || null } : {}),
        ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
        ...(d.published !== undefined ? { published: d.published } : {}),
      },
    })
    .catch(() => null);

  if (!item) return jsonError("设定条目不存在", 404);

  await audit({
    actorId: admin.id,
    action: "persona.update",
    targetType: "PersonaEntry",
    targetId: item.id,
  });

  return ok({ item });
}

export async function DELETE(req: Request, { params }: Params) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const item = await prisma.personaEntry.delete({ where: { id: params.id } }).catch(() => null);
  if (!item) return jsonError("设定条目不存在", 404);

  await audit({
    actorId: admin.id,
    action: "persona.delete",
    targetType: "PersonaEntry",
    targetId: item.id,
  });

  return ok({ deleted: true });
}