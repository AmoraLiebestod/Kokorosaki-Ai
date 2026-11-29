import { prisma } from "@/lib/prisma";
import { jsonError, ok, getClientIp, sameOrigin, currentUser } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { marshmallowSchema } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);

  const ip = getClientIp(req);
  const ipLimit = await rateLimit("marshmallow:ip", ip, 3, 60 * 60);
  if (!ipLimit.ok) {
    return jsonError("投递太频繁啦，休息一下再来吧（每小时 3 颗）", 429);
  }

  const user = await currentUser();
  if (user) {
    const userLimit = await rateLimit("marshmallow:user", user.id, 5, 60 * 60);
    if (!userLimit.ok) return jsonError("今天说得有点多啦，晚点再来吧", 429);
  }

  const body = await req.json().catch(() => null);
  if (!body) return jsonError("请求格式不正确");

  const parsed = marshmallowSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "参数不正确");
  }

  const { question, nickname, isAnonymous } = parsed.data;

  const item = await prisma.marshmallow.create({
    data: {
      userId: user?.id ?? null,
      isAnonymous,
      nickname: isAnonymous ? null : nickname || user?.name || "访客",
      question,
      status: "PENDING",
    },
    select: { id: true },
  });

  return ok({ item }, 201);
}
