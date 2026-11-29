import { prisma } from "@/lib/prisma";
import { jsonError, ok, requireAdmin, sameOrigin } from "@/lib/http";
import { answerSchema } from "@/lib/validate";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

type Params = { params: { id: string } };

export async function PATCH(req: Request, { params }: Params) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const body = await req.json().catch(() => null);
  if (!body) return jsonError("请求格式不正确");

  const parsed = answerSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "参数不正确");

  const d = parsed.data;
  const existing = await prisma.marshmallow.findUnique({ where: { id: params.id } });
  if (!existing) return jsonError("棉花糖不存在", 404);

  const answer = d.answer !== undefined ? d.answer.trim() : existing.answer;

  let status = d.status;
  if (!status) {
    if (answer) status = "ANSWERED";
    else if (existing.status === "ANSWERED") status = "PENDING";
  }

  if (status === "ANSWERED" && !answer) {
    return jsonError("回答后才能公开");
  }

  const item = await prisma.marshmallow.update({
    where: { id: params.id },
    data: {
      answer: answer || null,
      ...(status ? { status } : {}),
      answeredAt: answer ? existing.answeredAt ?? new Date() : null,
    },
  });

  await audit({
    actorId: admin.id,
    action: "marshmallow.answer",
    targetType: "Marshmallow",
    targetId: item.id,
    meta: { status: item.status },
  });

  return ok({ item });
}

export async function DELETE(req: Request, { params }: Params) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const item = await prisma.marshmallow.delete({ where: { id: params.id } }).catch(() => null);
  if (!item) return jsonError("棉花糖不存在", 404);

  await audit({
    actorId: admin.id,
    action: "marshmallow.delete",
    targetType: "Marshmallow",
    targetId: item.id,
  });

  return ok({ deleted: true });
}