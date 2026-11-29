import type { Metadata } from "next";
import { UsersManager } from "@/components/admin/UsersManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "用户管理", robots: { index: false, follow: false } };

export default function AdminUsersPage() {
  return (
    <div>
      <div className="mb-6 border-b border-ink/10 pb-3">
        <h2 className="font-display text-lg tracking-[0.08em]">用户管理</h2>
        <p className="mt-1 text-[11px] text-ink/40">查看注册用户、投稿数量，管理角色权限。</p>
      </div>
      <UsersManager />
    </div>
  );
}
