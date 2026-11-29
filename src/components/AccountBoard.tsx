"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StatusPill } from "@/components/ui/StatusPill";
import { FanArtForm } from "@/components/FanArtForm";
import { EmptyState } from "@/components/ui/EmptyState";
import { btnGhost, btnSakura } from "@/lib/ui";

type FanArtItem = {
  id: string;
  title: string;
  description: string;
  authorName: string;
  externalUrl: string | null;
  imageUrl: string;
  imageKey: string;
  status: string;
  reviewNote: string | null;
  createdAt: string;
};

type Question = {
  id: string;
  question: string;
  answer: string | null;
  status: string;
  isAnonymous: boolean;
  createdAt: string;
};

export function AccountBoard({
  initialFanArts,
  questions,
}: {
  initialFanArts: FanArtItem[];
  questions: Question[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"fanart" | "questions">("fanart");
  const [items, setItems] = useState(initialFanArts);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function act(id: string, action: "unpublish" | "resubmit" | "delete") {
    setError("");
    if (action === "delete" && !confirm("确定要删除这件作品吗？删除后不可恢复。")) return;

    const res = await fetch("/api/fanart/" + id, {
      method: action === "delete" ? "DELETE" : "PATCH",
      headers: action === "delete" ? undefined : { "Content-Type": "application/json" },
      body: action === "delete" ? undefined : JSON.stringify({ action }),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setError(data.error || "操作失败，请稍后再试。");
      return;
    }

    if (action === "delete") {
      setItems((list) => list.filter((i) => i.id !== id));
    } else {
      setItems((list) =>
        list.map((i) => (i.id === id ? { ...i, status: action === "unpublish" ? "HIDDEN" : "PENDING" } : i))
      );
    }
    setEditing(null);
    router.refresh();
  }

  function onUpdated(id: string) {
    setEditing(null);
    setItems((list) => list.map((i) => (i.id === id ? { ...i, status: "PENDING" } : i)));
  }

  return (
    <div className="mt-8">
      <div className="flex items-center gap-2 border-b border-ink/10 pb-3">
        <button
          type="button"
          onClick={() => setTab("fanart")}
          className={
            "px-3 py-1.5 text-[12px] tracking-[0.12em] transition " +
            (tab === "fanart" ? "bg-ink text-paper" : "text-ink/50 hover:text-ink")
          }
        >
          我的二创 ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("questions")}
          className={
            "px-3 py-1.5 text-[12px] tracking-[0.12em] transition " +
            (tab === "questions" ? "bg-ink text-paper" : "text-ink/50 hover:text-ink")
          }
        >
          我的棉花糖 ({questions.length})
        </button>
      </div>

      {error ? <p className="mt-4 text-xs text-ink/70">✟ {error}</p> : null}

      {tab === "fanart" ? (
        <div className="mt-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] leading-6 text-ink/40">
              修改已通过的作品后，会重新进入待审核。
            </p>
            <Link href="/fanart/upload" className={btnSakura}>
              上传新作品
            </Link>
          </div>

          {items.length === 0 ? (
            <EmptyState text="你还没有投稿过二创♡" hint="上传后在这里查看审核状态。" />
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="border border-ink/15 bg-paper/80">
                  <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start">
                    <div className="h-24 w-24 shrink-0 overflow-hidden border border-ink/10 bg-sakura/20">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm text-ink/85">{item.title}</p>
                        <StatusPill status={item.status} />
                      </div>
                      <p className="mt-1 text-[11px] text-ink/35">
                        署名 {item.authorName} · {new Date(item.createdAt).toLocaleDateString("zh-CN")}
                      </p>
                      {item.reviewNote ? (
                        <p className="mt-2 text-[11px] text-ink/50">审核备注：{item.reviewNote}</p>
                      ) : null}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button type="button" onClick={() => setEditing(editing === item.id ? null : item.id)} className={btnGhost}>
                          {editing === item.id ? "收起" : "编辑"}
                        </button>
                        {item.status === "APPROVED" ? (
                          <button type="button" onClick={() => act(item.id, "unpublish")} className={btnGhost}>
                            下架
                          </button>
                        ) : null}
                        {item.status === "HIDDEN" || item.status === "REJECTED" ? (
                          <button type="button" onClick={() => act(item.id, "resubmit")} className={btnGhost}>
                            重新提交审核
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => act(item.id, "delete")}
                          className="inline-flex items-center border border-ink/15 px-4 py-2 text-[13px] text-ink/40 transition hover:border-ink/50 hover:text-ink"
                        >
                          删除
                        </button>
                      </div>
                    </div>
                  </div>

                  {editing === item.id ? (
                    <div className="border-t border-ink/10 bg-paper p-4">
                      <FanArtForm
                        mode="edit"
                        initial={{
                          id: item.id,
                          title: item.title,
                          description: item.description,
                          authorName: item.authorName,
                          externalUrl: item.externalUrl,
                          imageUrl: item.imageUrl,
                          imageKey: item.imageKey,
                        }}
                        onDone={() => onUpdated(item.id)}
                      />
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6">
          {questions.length === 0 ? (
            <EmptyState text="你还没有投递棉花糖♡" hint="去棉花糖页面写一颗吧。" />
          ) : (
            <div className="space-y-4">
              {questions.map((q) => (
                <div key={q.id} className="border border-ink/15 bg-paper/80 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusPill status={q.status} />
                    <span className="text-[10px] text-ink/25">
                      {new Date(q.createdAt).toLocaleDateString("zh-CN")}
                    </span>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink/80">{q.question}</p>
                  {q.answer ? (
                    <>
                      <div className="my-3 h-px w-full bg-ink/10" />
                      <p className="text-[10px] tracking-[0.2em] text-ink/35">A · 心咲爱</p>
                      <p className="mt-2 whitespace-pre-line text-sm leading-7 text-ink/60">{q.answer}</p>
                    </>
                  ) : (
                    <p className="mt-3 text-[11px] text-ink/30">等待回答中。</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
