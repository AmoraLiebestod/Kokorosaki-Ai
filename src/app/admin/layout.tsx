import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "管理后台",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login?callbackUrl=/admin");
  if (session.user.role !== "ADMIN") redirect("/");

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-10 sm:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-ink/15 pb-5">
        <div>
          <p className="text-[10px] tracking-[0.36em] text-ink/35">ADMIN CONSOLE</p>
          <h1 className="mt-2 font-display text-2xl tracking-[0.1em]">
            管理后台<span className="ml-2 text-sm text-sakura">✟</span>
          </h1>
        </div>
        <p className="text-[11px] text-ink/35">
          当前身份：{session.user.name || session.user.email} · 管理员
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[190px_1fr]">
        <AdminNav />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}