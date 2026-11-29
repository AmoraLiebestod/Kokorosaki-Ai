"use client";

import { useCallback, useEffect, useState } from "react";
import { StatusPill } from "@/components/ui/StatusPill";
import { btnGhost, btnPrimary, inputCls } from "@/lib/ui";

type Item = {
  id: string;
  question: string;
  answer: string | null;
  status: "PENDING" | "ANSWERED" | "HIDDEN";
  isAnonymous: boolean;
  nickname: string | null;
  createdAt: string;
  answeredAt: string | null;
  user: { email: string; displayName: string } | null;
};

export function MarshmallowManager({ initialStatus = "PENDING" }: { initialStatus?: string }) {
  const [status, setStatus] = useState<string>(
    ["PENDING", "ANSWERED", "HIDDEN"].includes(initialStatus) ? initialStatus : "PENDING"
  );
  const [items, setItems] = useState<Item[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/marshmallow?status=" + status);
    const data = await res.json().catch(() => ({}));
    if (res.ok) setItems(data.items || []);
    else setError(data.error || "加载失败");
    setLoading(false);
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  async function save(item: Item, nextStatus?: string) {
    const answer = drafts[item.id] ?? item.answer ?? "";
    setError("");
    setMsg("");
    const res = await fetch("/api/admin/marshmallow/" + item.id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer, ...(nextStatus ? { status: nextStatus } : {}) }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "保存失败");
      return;
    }
    setMsg("已保存♡");
    load();
  }

  async function remove(item: Item) {
    if (!confirm("删除这颗棉花糖？")) return;
    const res = await fetch("/api/admin/marshmallow/" + item.id, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "删除失败");
      return;
    }
    load();
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-ink/10 pb-3">
        {[
          { key: "PENDING", label: "待回答" },
          { key: "ANSWERED", label: "已公开" },
          { key: "HIDDEN", label: "已隐藏" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatus(tab.key)}
            className={
              "px-3 py-1.5 text-[11px] tracking-[0.12em] transition " +
              (status === tab.key ? "bg-ink text-paper" : "text-ink/45 hover:text-ink")
            }
          >
            {tab.label}
          </button>
        ))}
        <button type="button" onClick={load} className="ml-auto text-[11px] text-ink/40 underline underline-offset-4">
          刷新
        </button>
      </div>

      {error ? <p className="mb-3 text-xs text-ink/70">✟ {error}</p> : null}
      {msg ? <p className="mb-3 text-xs text-ink/55">{msg}</p> : null}

      {loading ? (
        <p className="py-12 text-center text-xs text-ink/30">加载中···</p>
      ) : items.length === 0 ? (
        <p className="border border-dashed border-ink/20 px-5 py-14 text-center text-xs text-ink/35">
          这里暂时空空的。
        </p>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <article key={item.id} className="border border-ink/15 bg-paper/80 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill status={item.status} />
                  <span className="text-[10px] tracking-[0.1em] text-ink/40">
                    {item.isAnonymous ? "匿名" : item.nickname || "访客"}
                  </span>
                  {item.user ? (
                    <span className="text-[10px] text-ink/25">（{item.user.email}）</span>
                  ) : (
                    <span className="text-[10px] text-ink/25">（未登录投递）</span>
                  )}
                </div>
                <span className="text-[10px] text-ink/25">
                  {new Date(item.createdAt).toLocaleString("zh-CN")}
                </span>
              </div>

              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink/80">{item.question}</p>

              <div className="mt-4">
                <label className="mb-2 block text-[10px] tracking-[0.2em] text-ink/35">回答</label>
                <textarea
                  rows={4}
                  value={drafts[item.id] ?? item.answer ?? ""}
                  onChange={(e) => setDrafts({ ...drafts, [item.id]: e.target.value })}
                  placeholder="写下你的回答，保存并公开后会显示在前台。"
                  className={inputCls + " resize-y leading-7"}
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => save(item)} className={btnGhost}>
                  仅保存草稿
                </button>
                <button type="button" onClick={() => save(item, "ANSWERED")} className={btnPrimary}>
                  保存并公开
                </button>
                {item.status !== "HIDDEN" ? (
                  <button type="button" onClick={() => save(item, "HIDDEN")} className={btnGhost}>
                    隐藏
                  </button>
                ) : (
                  <button type="button" onClick={() => save(item, "PENDING")} className={btnGhost}>
                    恢复待回答
                  </button>
                )}
                <button type="button" onClick={() => remove(item)} className="px-2 py-2 text-[11px] text-ink/35 underline underline-offset-4 hover:text-ink">
                  删除
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}