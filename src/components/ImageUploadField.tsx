"use client";

/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { labelCls } from "@/lib/ui";

export type UploadedImage = { url: string; key: string; width?: number | null; height?: number | null };

export function ImageUploadField({
  kind,
  value,
  onChange,
  label = "图片",
  hint,
}: {
  kind: "fanart" | "gallery" | "persona" | "profile";
  value: UploadedImage | null;
  onChange: (v: UploadedImage | null) => void;
  label?: string;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError("");
    if (file.size > 4 * 1024 * 1024) {
      setError("图片不能超过 4MB。");
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", kind);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "上传失败，请重试。");
        return;
      }
      onChange({ url: data.url, key: data.key, width: data.width, height: data.height });
    } catch {
      setError("网络异常，上传失败。");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <span className={labelCls}>{label}</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="relative flex h-32 w-32 shrink-0 items-center justify-center border border-dashed border-ink/25 bg-sakura/20">
          {value ? (
            <img src={value.url} alt="预览" className="h-full w-full object-cover" />
          ) : (
            <span className="text-2xl text-sakura">♡</span>
          )}
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="border border-ink/30 px-3 py-1.5 text-[11px] tracking-[0.1em] text-ink/70 transition hover:border-ink disabled:opacity-40"
            >
              {busy ? "上传中···" : value ? "更换图片" : "选择图片"}
            </button>
            {value ? (
              <button
                type="button"
                onClick={() => onChange(null)}
                className="border border-ink/15 px-3 py-1.5 text-[11px] tracking-[0.1em] text-ink/40 transition hover:border-ink/40"
              >
                移除
              </button>
            ) : null}
          </div>
          <p className="mt-2 text-[10px] leading-5 text-ink/30">
            {hint || "支持 JPG / PNG / WEBP / GIF，最大 4MB，会自动压缩并去除元数据。"}
          </p>
          {error ? <p className="mt-1 text-[11px] text-ink/70">✟ {error}</p> : null}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
    </div>
  );
}