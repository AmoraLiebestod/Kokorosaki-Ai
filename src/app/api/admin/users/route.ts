import { prisma } from "@/lib/prisma";
import { jsonError, ok, requireAdmin, sameOrigin } from "@/lib/http";
import { audit } from "@/lib/audit";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      id: true,
      email: true,
      displayName: true,
      role: true,
      createdAt: true,
      _count: { select: { fanArts: true, questions: true } },
    },
  });

  return ok({ users });
}

const patchSchema = z.object({ role: z.enum(["USER", "ADMIN"]) });

export async function PATCH(req: Request) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return jsonError("请求格式不正确");

  const { id, role } = body as { id?: string; role?: string };
  if (!id || !role) return jsonError("缺少参数");

  const parsed = patchSchema.safeParse({ role });
  if (!parsed.success) return jsonError("角色不合法");

  if (id === admin.id && parsed.data.role !== "ADMIN") {
    return jsonError("不能取消自己的管理员权限");
  }

  const user = await prisma.user
    .update({
      where: { id },
      data: { role: parsed.data.role },
      select: { id: true, email: true, role: true },
    })
    .catch(() => null);

  if (!user) return jsonError("用户不存在", 404);

  await audit({
    actorId: admin.id,
    action: "user.role",
    targetType: "User",
    targetId: user.id,
    meta: { role: user.role },
  });

  return ok({ user });
}