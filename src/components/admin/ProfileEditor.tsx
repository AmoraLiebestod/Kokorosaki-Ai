"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Markdown } from "@/components/ui/Markdown";
import { btnPrimary, btnGhost, inputCls, labelCls } from "@/lib/ui";

export function ProfileEditor({
  initial,
}: {
  initial: { tagline: string; introMarkdown: string };
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  const [tagline, setTagline] = useState(initial.tagline);
  const [intro, setIntro] = useState(initial.introMarkdown);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);

  function insertAtCursor(text: string) {
    const el = areaRef.current;
    if (!el) {
      setIntro((v) => v + text);
      return;
    }
    const start = el.selectionStart ?? intro.length;
    const end = el.selectionEnd ?? intro.length;
    const next = intro.slice(0, start) + text + intro.slice(end);
    setIntro(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + text.length;
      el.setSelectionRange(pos, pos);
    });
  }

  async function uploadImage(file: File | undefined) {
    if (!file) return;
    setError("");
    if (file.size > 4 * 1024 * 1024) {
      setError("图片不能超过 4MB。");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "profile");
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "图片上传失败。");
        return;
      }
      insertAtCursor("\n\n![配图](" + data.url + ")\n\n");
    } catch {
      setError("网络异常，图片上传失败。");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function save() {
    setBusy(true);
    setMsg("");
    setError("");
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tagline, introMarkdown: intro }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "保存失败");
        return;
      }
      setMsg("已保存 ♡ 前台已更新。");
      router.refresh();
    } catch {
      setError("网络异常，保存失败。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <label className={labelCls} htmlFor="tagline">
          首页标语（一句话）
        </label>
        <input
          id="tagline"
          type="text"
          maxLength={60}
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          className={inputCls}
          placeholder="留空则使用默认文案"
        />
        <p className="mt-2 text-[10px] text-ink/30">{tagline.length} / 60</p>
      </div>

      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <label className={labelCls} htmlFor="intro">
          个人介绍（Markdown）
        </label>
        <div className="mb-2 flex items-center gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="text-[11px] tracking-[0.1em] text-ink/45 underline decoration-sakura decoration-2 underline-offset-4 hover:text-ink disabled:opacity-40"
          >
            {uploading ? "上传中···" : "插入图片"}
          </button>
          <button
            type="button"
            onClick={() => setPreview((v) => !v)}
            className="text-[11px] tracking-[0.1em] text-ink/45 underline decoration-sakura decoration-2 underline-offset-4 hover:text-ink"
          >
            {preview ? "返回编辑" : "预览效果"}
          </button>
        </div>
      </div>

      {preview ? (
        <div className="min-h-[240px] border border-ink/15 bg-paper p-5">
          {intro.trim() ? <Markdown content={intro} /> : <p className="text-xs text-ink/30">还没有内容。</p>}
        </div>
      ) : (
        <textarea
          id="intro"
          ref={areaRef}
          rows={14}
          value={intro}
          onChange={(e) => setIntro(e.target.value)}
          className={inputCls + " resize-y font-mono text-[13px] leading-7"}
          placeholder={"## 关于我\n\n在这里写下你的自我介绍。\n\n支持 **加粗**、列表、图片与链接。"}
        />
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => uploadImage(e.target.files?.[0])}
      />

      <p className="mt-2 text-[10px] leading-5 text-ink/30">
        原始 HTML 会被过滤，只保留安全的 Markdown 语法；图片会自动压缩后插入光标位置。
      </p>

      {error ? <p className="mt-3 text-xs text-ink/70">✟ {error}</p> : null}
      {msg ? <p className="mt-3 text-xs text-ink/60">{msg}</p> : null}

      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={save} disabled={busy} className={btnPrimary}>
          {busy ? "保存中···" : "保存介绍"}
        </button>
        <button type="button" onClick={() => setPreview((v) => !v)} className={btnGhost}>
          {preview ? "继续编辑" : "先看看效果"}
        </button>
      </div>
    </div>
  );
}