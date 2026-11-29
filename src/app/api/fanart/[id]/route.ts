import { prisma } from "@/lib/prisma";
import { jsonError, ok, requireUser, sameOrigin } from "@/lib/http";
import { fanArtEditSchema } from "@/lib/validate";

export const dynamic = "force-dynamic";

type Params = { params: { id: string } };

async function loadOwned(id: string, userId: string) {
  const item = await prisma.fanArt.findUnique({ where: { id } });
  if (!item) return { error: jsonError("作品不存在", 404) } as const;
  if (item.userId !== userId) return { error: jsonError("没有权限操作这件作品", 403) } as const;
  return { item } as const;
}

export async function PATCH(req: Request, { params }: Params) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);

  const user = await requireUser();
  if (!user) return jsonError("请先登录", 401);

  const loaded = await loadOwned(params.id, user.id);
  if ("error" in loaded) return loaded.error;

  const body = await req.json().catch(() => null);
  if (!body) return jsonError("请求格式不正确");

  const parsed = fanArtEditSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "参数不正确");
  }

  const input = parsed.data;

  if (input.action === "unpublish") {
    if (loaded.item.status !== "APPROVED") return jsonError("只有已公开的作品可以下架");
    const item = await prisma.fanArt.update({
      where: { id: loaded.item.id },
      data: { status: "HIDDEN" },
      select: { id: true, status: true },
    });
    return ok({ item });
  }

  if (input.action === "resubmit") {
    if (loaded.item.status === "APPROVED") return jsonError("该作品已公开，无需重新提交");
    const item = await prisma.fanArt.update({
      where: { id: loaded.item.id },
      data: { status: "PENDING", reviewNote: null },
      select: { id: true, status: true },
    });
    return ok({ item });
  }

  const item = await prisma.fanArt.update({
    where: { id: loaded.item.id },
    data: {
      title: input.title ?? loaded.item.title,
      description: input.description ?? loaded.item.description,
      authorName: input.authorName ?? loaded.item.authorName,
      externalUrl: input.externalUrl === undefined ? loaded.item.externalUrl : input.externalUrl ?? null,
      imageUrl: input.imageUrl ?? loaded.item.imageUrl,
      imageKey: input.imageKey ?? loaded.item.imageKey,
      status: "PENDING",
      reviewNote: null,
    },
    select: { id: true, status: true },
  });

  return ok({ item });
}

export async function DELETE(req: Request, { params }: Params) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);

  const user = await requireUser();
  if (!user) return jsonError("请先登录", 401);

  const loaded = await loadOwned(params.id, user.id);
  if ("error" in loaded) return loaded.error;

  await prisma.fanArt.delete({ where: { id: loaded.item.id } });
  return ok({ deleted: true });
}
