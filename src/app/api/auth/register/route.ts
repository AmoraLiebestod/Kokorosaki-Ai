import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { jsonError, ok, sameOrigin, getClientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validate";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);

  const ip = getClientIp(req);
  const limit = await rateLimit("register", ip, 5, 60 * 60);
  if (!limit.ok) {
    return jsonError("注册过于频繁，请稍后再试", 429);
  }

  const body = await req.json().catch(() => null);
  if (!body) return jsonError("请求格式不正确");

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "参数不正确");
  }

  const { email, password, displayName } = parsed.data;

  const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (exists) return jsonError("该邮箱已注册，请直接登录", 409);

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const user = await prisma.user.create({
      data: { email, passwordHash, displayName, role: "USER" },
      select: { id: true, email: true, displayName: true },
    });
    return ok({ user }, 201);
  } catch {
    return jsonError("注册失败，请稍后再试", 500);
  }
}