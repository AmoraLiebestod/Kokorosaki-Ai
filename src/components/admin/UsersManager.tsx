"use client";

import { useEffect, useState } from "react";
import { StatusPill } from "@/components/ui/StatusPill";

type UserRow = {
  id: string;
  email: string;
  displayName: string;
  role: "USER" | "ADMIN";
  createdAt: string;
  _count: { fanArts: number; questions: number };
};

export function UsersManager() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/users");
    const data = await res.json().catch(() => ({}));
    if (res.ok) setUsers(data.users || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function changeRole(user: UserRow, role: string) {
    setError("");
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: user.id, role }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "操作失败");
      return;
    }
    load();
  }

  if (loading) return <p className="py-12 text-center text-xs text-ink/30">加载中···</p>;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between border-b border-ink/10 pb-3">
        <h2 className="font-display text-lg tracking-[0.08em]">注册用户</h2>
        <span className="text-[10px] text-ink/30">共 {users.length} 人</span>
      </div>

      {error ? <p className="mb-4 text-xs text-ink/70">✟ {error}</p> : null}

      {users.length === 0 ? (
        <p className="border border-dashed border-ink/20 px-5 py-10 text-center text-xs text-ink/35">
          还没有注册用户。
        </p>
      ) : (
        <div className="overflow-x-auto border border-ink/15">
          <table className="w-full min-w-[640px] text-left text-[12px]">
            <thead className="bg-ink/[0.03] text-[10px] tracking-[0.14em] text-ink/40">
              <tr>
                <th className="px-4 py-3 font-normal">用户</th>
                <th className="px-4 py-3 font-normal">注册时间</th>
                <th className="px-4 py-3 font-normal">投稿</th>
                <th className="px-4 py-3 font-normal">角色</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="text-ink/80">{u.displayName}</p>
                    <p className="text-[10px] text-ink/35">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 text-[10px] text-ink/35">
                    {new Date(u.createdAt).toLocaleDateString("zh-CN")}
                  </td>
                  <td className="px-4 py-3 text-[10px] text-ink/40">
                    二创 {u._count.fanArts} · 棉花糖 {u._count.questions}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <StatusPill status={u.role === "ADMIN" ? "APPROVED" : "PENDING"} label={u.role === "ADMIN" ? "管理员" : "普通用户"} />
                      <button
                        type="button"
                        onClick={() => changeRole(u, u.role === "ADMIN" ? "USER" : "ADMIN")}
                        className="text-[10px] text-ink/40 underline underline-offset-4 hover:text-ink"
                      >
                        {u.role === "ADMIN" ? "降为普通用户" : "设为管理员"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-[10px] leading-5 text-ink/30">
        管理员拥有全部后台权限，请谨慎授予。你不能取消自己的管理员身份。角色变更会记录在操作日志中。
      </p>
    </div>
  );
}
