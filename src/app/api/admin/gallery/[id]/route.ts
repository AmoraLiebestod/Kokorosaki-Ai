import { prisma } from "@/lib/prisma";
import { jsonError, ok, requireAdmin, sameOrigin } from "@/lib/http";
import { gallerySchema } from "@/lib/validate";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

type Params = { params: { id: string } };

export async function PATCH(req: Request, { params }: Params) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const body = await req.json().catch(() => null);
  if (!body) return jsonError("请求格式不正确");

  const parsed = gallerySchema.partial().safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "参数不正确");

  const d = parsed.data;

  const item = await prisma.galleryItem
    .update({
      where: { id: params.id },
      data: {
        ...(d.title !== undefined ? { title: d.title || null } : {}),
        ...(d.description !== undefined ? { description: d.description || null } : {}),
        ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
        ...(d.published !== undefined ? { published: d.published } : {}),
        ...(d.imageUrl !== undefined ? { imageUrl: d.imageUrl } : {}),
        ...(d.imageKey !== undefined ? { imageKey: d.imageKey } : {}),
      },
    })
    .catch(() => null);

  if (!item) return jsonError("图集条目不存在", 404);

  await audit({
    actorId: admin.id,
    action: "gallery.update",
    targetType: "GalleryItem",
    targetId: item.id,
    meta: { sortOrder: item.sortOrder, published: item.published },
  });

  return ok({ item });
}

export async function DELETE(req: Request, { params }: Params) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const item = await prisma.galleryItem.delete({ where: { id: params.id } }).catch(() => null);
  if (!item) return jsonError("图集条目不存在", 404);

  await audit({
    actorId: admin.id,
    action: "gallery.delete",
    targetType: "GalleryItem",
    targetId: item.id,
  });

  return ok({ deleted: true });
}