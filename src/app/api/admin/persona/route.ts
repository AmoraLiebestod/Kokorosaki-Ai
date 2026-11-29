import { prisma } from "@/lib/prisma";
import { jsonError, ok, requireAdmin, sameOrigin } from "@/lib/http";
import { personaSchema } from "@/lib/validate";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const items = await prisma.personaEntry.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return ok({ items });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const body = await req.json().catch(() => null);
  if (!body) return jsonError("请求格式不正确");

  const parsed = personaSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "参数不正确");

  const d = parsed.data;
  const item = await prisma.personaEntry.create({
    data: {
      title: d.title,
      body: d.body,
      imageUrl: d.imageUrl || null,
      imageKey: d.imageKey || null,
      sortOrder: d.sortOrder,
      published: d.published,
    },
  });

  await audit({
    actorId: admin.id,
    action: "persona.create",
    targetType: "PersonaEntry",
    targetId: item.id,
  });

  return ok({ item }, 201);
}