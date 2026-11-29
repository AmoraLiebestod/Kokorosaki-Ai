"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ImageUploadField, type UploadedImage } from "@/components/ImageUploadField";
import { btnPrimary, inputCls, labelCls } from "@/lib/ui";

type Initial = {
  id?: string;
  title?: string;
  description?: string;
  authorName?: string;
  externalUrl?: string | null;
  imageUrl?: string;
  imageKey?: string;
};

export function FanArtForm({
  initial,
  mode = "create",
  defaultAuthor = "",
  onDone,
}: {
  initial?: Initial;
  mode?: "create" | "edit";
  defaultAuthor?: string;
  onDone?: () => void;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [authorName, setAuthorName] = useState(initial?.authorName || defaultAuthor);
  const [externalUrl, setExternalUrl] = useState(initial?.externalUrl || "");
  const [image, setImage] = useState<UploadedImage | null>(
    initial?.imageUrl && initial?.imageKey
      ? { url: initial.imageUrl, key: initial.imageKey }
      : null
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNote("");

    if (!image) {
      setError("请先上传作品图片。");
      return;
    }
    if (title.trim().length === 0 || authorName.trim().length === 0) {
      setError("标题与署名都需要填写。");
      return;
    }

    setBusy(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        authorName: authorName.trim(),
        externalUrl: externalUrl.trim() || undefined,
        imageUrl: image.url,
        imageKey: image.key,
      };

      const res = await fetch(
        mode === "edit" && initial?.id ? "/api/fanart/" + initial.id : "/api/fanart",
        {
          method: mode === "edit" ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(mode === "edit" ? { ...payload, action: "update" } : payload),
        }
      );
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || "提交失败，请稍后再试。");
        return;
      }

      if (mode === "create") {
        setNote("提交成功，等待心咲爱审核♡");
        setTitle("");
        setDescription("");
        setExternalUrl("");
        setImage(null);
        router.refresh();
      } else {
        setNote("已保存，修改后需要重新审核。");
        onDone?.();
        router.refresh();
      }
    } catch {
      setError("网络异常，请稍后再试。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="border border-ink/15 bg-paper/85 p-6 sm:p-8">
      <div className="grid gap-6">
        <ImageUploadField kind="fanart" value={image} onChange={setImage} label="作品图片 ✟" />

        <div>
          <label className={labelCls} htmlFor="title">
            作品标题
          </label>
          <input
            id="title"
            type="text"
            maxLength={60}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputCls}
            placeholder="给这幅画起个名字"
          />
        </div>

        <div>
          <label className={labelCls} htmlFor="authorName">
            作者署名
          </label>
          <input
            id="authorName"
            type="text"
            maxLength={30}
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className={inputCls}
            placeholder="希望展示的名字"
          />
        </div>

        <div>
          <label className={labelCls} htmlFor="description">
            作品说明（选填）
          </label>
          <textarea
            id="description"
            rows={4}
            maxLength={800}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputCls + " resize-y leading-7"}
            placeholder="创作想法、使用的工具，或者想对她说的话。"
          />
        </div>

        <div>
          <label className={labelCls} htmlFor="externalUrl">
            作品外链（选填）
          </label>
          <input
            id="externalUrl"
            type="url"
            maxLength={500}
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            className={inputCls}
            placeholder="https://"
          />
        </div>
      </div>

      {error ? <p className="mt-5 text-xs text-ink/70">✟ {error}</p> : null}
      {note ? <p className="mt-5 text-xs text-ink/60">♡ {note}</p> : null}

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} className={btnPrimary}>
          {busy ? "提交中···" : mode === "edit" ? "保存修改" : "提交审核"}
        </button>
        <p className="text-[10px] leading-5 text-ink/35">
          提交后进入待审核状态，通过后才会公开显示。
        </p>
      </div>
    </form>
  );
}