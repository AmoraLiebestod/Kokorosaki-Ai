"use client";

import { useEffect, useState } from "react";
import { btnGhost, btnPrimary, inputCls, labelCls } from "@/lib/ui";
import { StatusPill } from "@/components/ui/StatusPill";

type Link = { label: string; url: string };
type UserRow = {
  id: string;
  email: string;
  displayName: string;
  role: "USER" | "ADMIN";
  createdAt: string;
  _count: { fanArts: number; questions: number };
};

export function SettingsForm() {
  const [footerNote, setFooterNote] = useState("");
  const [links, setLinks] = useState<Link[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const [sRes, uRes] = await Promise.all([fetch("/api/admin/settings"), fetch("/api/admin/users")]);
    const sData = await sRes.json().catch(() => ({}));
    const uData = await uRes.json().catch(() => ({}));
    if (sRes.ok) {
      setFooterNote(sData.settings?.footerNote || "");
      setLinks(sData.settings?.socialLinks || []);
    }
    if (uRes.ok) setUsers(uData.users || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function save() {
    setBusy(true);
    setMsg("");
    setError("");
    const cleaned = links.filter((l) => l.label.trim() && l.url.trim());
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ footerNote, socialLinks: cleaned }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "保存失败");
      return;
    }
    setMsg("站点设置已保存♡");
  }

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
    <div className="space-y-10">
      <section>
        <div className="mb-4 flex items-center justify-between border-b border-ink/10 pb-3">
          <h2 className="font-display text-lg tracking-[0.08em]">社交链接 / 页脚</h2>
        </div>

        <div className="space-y-4">
          <div>
            <label className={labelCls} htmlFor="footer">
              页脚补充说明（选填）
            </label>
            <input
              id="footer"
              value={footerNote}
              maxLength={200}
              onChange={(e) => setFooterNote(e.target.value)}
              className={inputCls}
              placeholder="例如：本站内容未经许可请勿转载"
            />
          </div>

          <div>
            <span className={labelCls}>社交链接（最多 10 条）</span>
            <div className="space-y-2">
              {links.map((link, i) => (
                <div key={i} className="flex flex-col gap-2 sm:flex-row">
                  <input
                    value={link.label}
                    maxLength={20}
                    onChange={(e) => {
                      const next = [...links];
                      next[i] = { ...next[i], label: e.target.value };
                      setLinks(next);
                    }}
                    placeholder="名称，如 Bilibili"
                    className={inputCls + " sm:w-40"}
                  />
                  <input
                    value={link.url}
                    maxLength={300}
                    onChange={(e) => {
                      const next = [...links];
                      next[i] = { ...next[i], url: e.target.value };
                      setLinks(next);
                    }}
                    placeholder="https://"
                    className={inputCls + " flex-1"}
                  />
                  <button
                    type="button"
                    onClick={() => setLinks(links.filter((_, idx) => idx !== i))}
                    className="border border-ink/15 px-3 text-[11px] text-ink/40 hover:border-ink/50"
                  >
                    移除
                  </button>
                </div>
              ))}
            </div>
            {links.length < 10 ? (
              <button
                type="button"
                onClick={() => setLinks([...links, { label: "", url: "" }])}
                className={btnGhost + " mt-3"}
              >
                添加一条
              </button>
            ) : null}
          </div>
        </div>

        {error ? <p className="mt-4 text-xs text-ink/70">✟ {error}</p> : null}
        {msg ? <p className="mt-4 text-xs text-ink/55">{msg}</p> : null}

        <button type="button" onClick={save} disabled={busy} className={btnPrimary + " mt-5"}>
          {busy ? "保存中···" : "保存站点设置"}
        </button>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between border-b border-ink/10 pb-3">
          <h2 className="font-display text-lg tracking-[0.08em]">用户管理</h2>
          <span className="text-[10px] text-ink/30">共 {users.length} 人</span>
        </div>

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
          管理员拥有全部后台权限，请谨慎授予。你不能取消自己的管理员身份。
        </p>
      </section>
    </div>
  );
}