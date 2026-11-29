import { prisma } from "@/lib/prisma";
import { jsonError, ok, requireUser, sameOrigin } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { fanArtSchema } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);

  const user = await requireUser();
  if (!user) return jsonError("请先登录后再投稿", 401);

  const limit = await rateLimit("fanart:create", user.id, 5, 60 * 60);
  if (!limit.ok) return jsonError("投稿过于频繁，请过一会儿再试", 429);

  const body = await req.json().catch(() => null);
  if (!body) return jsonError("请求格式不正确");

  const parsed = fanArtSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "参数不正确");
  }

  const data = parsed.data;

  const item = await prisma.fanArt.create({
    data: {
      userId: user.id,
      title: data.title,
      description: data.description,
      authorName: data.authorName,
      externalUrl: data.externalUrl ?? null,
      imageUrl: data.imageUrl,
      imageKey: data.imageKey,
      status: "PENDING",
    },
    select: { id: true, status: true },
  });

  return ok({ item }, 201);
}
