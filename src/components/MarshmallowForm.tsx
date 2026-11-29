"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { btnPrimary, inputCls, labelCls } from "@/lib/ui";

export function MarshmallowForm() {
  const { data: session } = useSession();
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [nickname, setNickname] = useState("");
  const [question, setQuestion] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (question.trim().length < 5) {
      setError("问题至少写 5 个字哦。");
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/marshmallow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, nickname: nickname || undefined, isAnonymous }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "投递失败，请稍后再试。");
        setState("idle");
        return;
      }
      setQuestion("");
      setState("done");
    } catch {
      setError("网络异常，请稍后再试。");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div className="border border-ink/15 bg-paper/85 p-8 text-center">
        <span className="text-3xl text-sakura">♡</span>
        <p className="mt-4 font-display text-lg tracking-[0.08em]">棉花糖已经送到啦</p>
        <p className="mt-2 text-xs leading-6 text-ink/45">
          等待心咲爱看到并回答。审核通过后，会在下方公开。
        </p>
        <button
          type="button"
          onClick={() => setState("idle")}
          className="mt-6 border border-ink/25 px-4 py-2 text-[11px] tracking-[0.14em] text-ink/60 hover:border-ink"
        >
          再写一颗
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="border border-ink/15 bg-paper/85 p-6 sm:p-8">
      <div className="mb-6 flex items-center justify-between">
        <p className="font-display text-lg tracking-[0.08em]">投递棉花糖</p>
        <span className="text-[10px] tracking-[0.2em] text-ink/30">ANONYMOUS OK</span>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setIsAnonymous(true)}
          className={
            "border px-3 py-1.5 text-[11px] tracking-[0.1em] transition " +
            (isAnonymous ? "border-ink bg-sakura text-ink" : "border-ink/20 text-ink/50")
          }
        >
          匿名投递
        </button>
        <button
          type="button"
          onClick={() => setIsAnonymous(false)}
          className={
            "border px-3 py-1.5 text-[11px] tracking-[0.1em] transition " +
            (!isAnonymous ? "border-ink bg-sakura text-ink" : "border-ink/20 text-ink/50")
          }
        >
          留下昵称
        </button>
        {!session?.user ? (
          <span className="text-[10px] text-ink/30">未登录也可匿名投递</span>
        ) : null}
      </div>

      {!isAnonymous ? (
        <div className="mb-5">
          <label className={labelCls} htmlFor="nickname">
            昵称（选填）
          </label>
          <input
            id="nickname"
            type="text"
            maxLength={20}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="怎么称呼你？"
            className={inputCls}
          />
        </div>
      ) : null}

      <div className="mb-2">
        <label className={labelCls} htmlFor="question">
          想说的话
        </label>
        <textarea
          id="question"
          rows={6}
          maxLength={500}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="想问她什么？或者，只是想说说今天的心情。"
          className={inputCls + " resize-y leading-7"}
        />
        <div className="mt-2 flex items-center justify-between text-[10px] text-ink/30">
          <span>5 ～ 500 字</span>
          <span>{question.length} / 500</span>
        </div>
      </div>

      {error ? <p className="mt-3 text-xs text-ink/70">✟ {error}</p> : null}

      <button type="submit" disabled={state === "sending"} className={btnPrimary + " mt-6 w-full"}>
        {state === "sending" ? "投递中···" : "投递棉花糖 ♡"}
      </button>
      <p className="mt-4 text-center text-[10px] leading-5 text-ink/30">
        每 IP 每小时最多 3 颗，投递后需审核，请勿发送不当内容。
      </p>
    </form>
  );
}
