"use client";

import { useCallback, useEffect, useState } from "react";
import { StatusPill } from "@/components/ui/StatusPill";
import { btnGhost, btnSakura, inputCls } from "@/lib/ui";

type Item = {
  id: string;
  title: string;
  description: string;
  authorName: string;
  externalUrl: string | null;
  imageUrl: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "HIDDEN";
  reviewNote: string | null;
  createdAt: string;
  user: { email: string; displayName: string };
};

const TABS = [
  { key: "PENDING", label: "待审核" },
  { key: "APPROVED", label: "已通过" },
  { key: "REJECTED", label: "未通过" },
  { key: "HIDDEN", label: "已隐藏" },
] as const;

export function FanArtModeration({ initialStatus = "PENDING" }: { initialStatus?: string }) {
  const [status, setStatus] = useState<string>(
    TABS.some((t) => t.key === initialStatus) ? initialStatus : "PENDING"
  );
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/fanart?status=" + status);
    const data = await res.json().catch(() => ({}));
    if (res.ok) setItems(data.items || []);
    else setError(data.error || "加载失败");
    setLoading(false);
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  async function moderate(id: string, payload: Record<string, unknown>) {
    setError("");
    const res = await fetch("/api/admin/fanart/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "操作失败");
      return;
    }
    load();
  }

  async function remove(item: Item) {
    if (!confirm("彻底删除「" + item.title + "」？此操作不可恢复。")) return;
    const res = await fetch("/api/admin/fanart/" + item.id, { method: "DELETE" });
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
        {TABS.map((tab) => (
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

      {error ? <p className="mb-4 text-xs text-ink/70">✟ {error}</p> : null}

      {loading ? (
        <p className="py-12 text-center text-xs text-ink/30">加载中···</p>
      ) : items.length === 0 ? (
        <p className="border border-dashed border-ink/20 px-5 py-14 text-center text-xs text-ink/35">
          这个分类下暂时没有作品。
        </p>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <article key={item.id} className="border border-ink/15 bg-paper/80">
              <div className="flex flex-col gap-4 p-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setPreview(item.imageUrl)}
                  className="h-40 w-full shrink-0 overflow-hidden border border-ink/10 bg-sakura/20 sm:h-32 sm:w-32"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm text-ink/85">{item.title}</p>
                    <StatusPill status={item.status} />
                  </div>
                  <p className="mt-1 text-[11px] text-ink/40">
                    署名 {item.authorName} · 投稿人 {item.user.displayName}（{item.user.email}）
                  </p>
                  <p className="mt-1 text-[10px] text-ink/25">
                    {new Date(item.createdAt).toLocaleString("zh-CN")}
                  </p>
                  {item.description ? (
                    <p className="mt-2 whitespace-pre-line text-[12px] leading-6 text-ink/55">{item.description}</p>
                  ) : null}
                  {item.externalUrl ? (
                    <a href={item.externalUrl} target="_blank" rel="noopener noreferrer nofollow" className="mt-1 inline-block text-[11px] text-ink/45 underline underline-offset-4">
                      外链 ↗
                    </a>
                  ) : null}

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {item.status !== "APPROVED" ? (
                      <button type="button" onClick={() => moderate(item.id, { status: "APPROVED" })} className={btnSakura}>
                        通过并公开
                      </button>
                    ) : (
                      <button type="button" onClick={() => moderate(item.id, { status: "HIDDEN" })} className={btnGhost}>
                        下架
                      </button>
                    )}
                    {item.status !== "REJECTED" ? (
                      <button type="button" onClick={() => moderate(item.id, { status: "REJECTED" })} className={btnGhost}>
                        不通过
                      </button>
                    ) : null}
                    <button type="button" onClick={() => remove(item)} className="px-3 py-2 text-[12px] text-ink/40 underline underline-offset-4 hover:text-ink">
                      删除
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 border-t border-ink/10 bg-paper px-4 py-3 sm:flex-row sm:items-center">
                <input
                  type="text"
                  maxLength={300}
                  value={notes[item.id] ?? item.reviewNote ?? ""}
                  onChange={(e) => setNotes({ ...notes, [item.id]: e.target.value })}
                  placeholder="审核备注（仅作者可见，选填）"
                  className={inputCls + " flex-1 text-[12px]"}
                />
                <button
                  type="button"
                  onClick={() => moderate(item.id, { reviewNote: notes[item.id] ?? item.reviewNote ?? "" })}
                  className={btnGhost}
                >
                  保存备注
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {preview ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4" onClick={() => setPreview(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="预览" className="max-h-[85vh] max-w-full border border-paper/20 object-contain" />
        </div>
      ) : null}
    </div>
  );
}