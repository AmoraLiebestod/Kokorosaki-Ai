import { prisma } from "@/lib/prisma";
import { jsonError, ok, requireAdmin, sameOrigin } from "@/lib/http";
import { gallerySchema } from "@/lib/validate";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const items = await prisma.galleryItem.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return ok({ items });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const body = await req.json().catch(() => null);
  if (!body) return jsonError("请求格式不正确");

  const parsed = gallerySchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "参数不正确");

  const d = parsed.data;

  // 新图默认排在最后
  const last = await prisma.galleryItem.findFirst({
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });

  const item = await prisma.galleryItem.create({
    data: {
      title: d.title || null,
      description: d.description || null,
      imageUrl: d.imageUrl,
      imageKey: d.imageKey,
      width: d.width ?? null,
      height: d.height ?? null,
      sortOrder: d.sortOrder || (last?.sortOrder ?? 0) + 10,
      published: d.published,
    },
  });

  await audit({
    actorId: admin.id,
    action: "gallery.create",
    targetType: "GalleryItem",
    targetId: item.id,
  });

  return ok({ item }, 201);
}