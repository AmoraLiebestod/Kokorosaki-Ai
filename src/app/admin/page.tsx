import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const [pendingFanArt, pendingQuestions, galleryCount, personaCount, userCount, logs] =
    await Promise.all([
      prisma.fanArt.count({ where: { status: "PENDING" } }),
      prisma.marshmallow.count({ where: { status: "PENDING" } }),
      prisma.galleryItem.count(),
      prisma.personaEntry.count(),
      prisma.user.count(),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 12,
        include: { actor: { select: { displayName: true, email: true } } },
      }),
    ]);

  const stats = [
    { label: "待审核二创", value: pendingFanArt, href: "/admin/fanart?status=PENDING", hint: "需要处理" },
    { label: "待回答棉花糖", value: pendingQuestions, href: "/admin/marshmallow?status=PENDING", hint: "等待回答" },
    { label: "官方图集", value: galleryCount, href: "/admin/gallery", hint: "张" },
    { label: "形象设定", value: personaCount, href: "/admin/persona", hint: "条" },
    { label: "注册用户", value: userCount, href: "/admin/settings", hint: "人" },
  ];

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="group border border-ink/15 bg-paper/80 p-4 transition hover:border-ink/50"
          >
            <p className="text-[10px] tracking-[0.16em] text-ink/40">{s.label}</p>
            <p className="mt-3 font-display text-3xl text-ink">{s.value}</p>
            <p className="mt-1 text-[10px] text-ink/25">{s.hint}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 border border-ink/15 bg-paper/70">
        <div className="border-b border-ink/10 px-5 py-3">
          <p className="text-[11px] tracking-[0.2em] text-ink/50">最近操作日志</p>
        </div>
        {logs.length === 0 ? (
          <p className="px-5 py-10 text-center text-xs text-ink/30">还没有操作记录。</p>
        ) : (
          <ul className="divide-y divide-ink/5">
            {logs.map((log) => (
              <li key={log.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] tracking-[0.14em] text-ink/70">{log.action}</span>
                  <span className="text-[10px] text-ink/30">
                    {log.targetType}
                    {log.targetId ? " · " + log.targetId.slice(0, 8) : ""}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[10px] text-ink/30">
                  <span>{log.actor?.displayName || log.actor?.email || "系统"}</span>
                  <span>{new Date(log.createdAt).toLocaleString("zh-CN")}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <Link href="/admin/profile" className="border border-ink/15 p-5 transition hover:border-ink/50">
          <p className="font-display text-base tracking-[0.06em]">写一段自我介绍</p>
          <p className="mt-2 text-[11px] leading-6 text-ink/40">支持 Markdown，前台首页即时更新。</p>
        </Link>
        <Link href="/admin/gallery" className="border border-ink/15 p-5 transition hover:border-ink/50">
          <p className="font-display text-base tracking-[0.06em]">上传官方图集</p>
          <p className="mt-2 text-[11px] leading-6 text-ink/40">仅管理员可上传，支持排序与隐藏。</p>
        </Link>
      </div>
    </div>
  );
}
