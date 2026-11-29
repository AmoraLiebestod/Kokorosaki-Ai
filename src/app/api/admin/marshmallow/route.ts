import { prisma } from "@/lib/prisma";
import { jsonError, ok, requireAdmin } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("没有权限", 403);

  const url = new URL(req.url);
  const status = url.searchParams.get("status");
  const allowed = ["PENDING", "ANSWERED", "HIDDEN"];

  const items = await prisma.marshmallow.findMany({
    where: status && allowed.includes(status) ? { status: status as "PENDING" | "ANSWERED" | "HIDDEN" } : {},
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 200,
    include: { user: { select: { email: true, displayName: true } } },
  });

  return ok({ items });
}