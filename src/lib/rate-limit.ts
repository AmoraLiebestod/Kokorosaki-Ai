import { prisma } from "@/lib/prisma";

export type RateLimitResult = { ok: boolean; remaining: number };

/**
 * 数据库滑动窗口限流（Serverless 多实例下依然全局有效）。
 * @param scope    业务名，如 "register" / "upload" / "marshmallow:ip"
 * @param identity 用户 id 或 IP
 * @param limit    窗口内最大次数
 * @param windowSeconds 窗口长度（秒）
 */
export async function rateLimit(
  scope: string,
  identity: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const key = `${scope}:${identity}`;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + windowSeconds * 1000);

  try {
    const row = await prisma.rateLimit.findUnique({ where: { key } });

    if (!row || row.expiresAt <= now) {
      await prisma.rateLimit.upsert({
        where: { key },
        create: { key, count: 1, expiresAt },
        update: { count: 1, expiresAt },
      });
      // 低频顺手清理过期记录
      if (Math.random() < 0.02) {
        await prisma.rateLimit.deleteMany({ where: { expiresAt: { lt: now } } }).catch(() => {});
      }
      return { ok: true, remaining: limit - 1 };
    }

    if (row.count >= limit) return { ok: false, remaining: 0 };

    const updated = await prisma.rateLimit.update({
      where: { key },
      data: { count: { increment: 1 } },
    });
    return { ok: true, remaining: Math.max(0, limit - updated.count) };
  } catch {
    // 限流基础设施故障不应阻断正常业务
    return { ok: true, remaining: 0 };
  }
}
