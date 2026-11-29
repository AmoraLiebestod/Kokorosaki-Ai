"use client";

import { useEffect, useState } from "react";
import { ImageUploadField, type UploadedImage } from "@/components/ImageUploadField";
import { StatusPill } from "@/components/ui/StatusPill";
import { btnGhost, btnPrimary, inputCls, labelCls } from "@/lib/ui";

type Item = {
  id: string;
  title: string | null;
  description: string | null;
  imageUrl: string;
  imageKey: string;
  sortOrder: number;
  published: boolean;
};

export function GalleryManager() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [image, setImage] = useState<UploadedImage | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/gallery");
    const data = await res.json().catch(() => ({}));
    if (res.ok) setItems(data.items || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function create() {
    if (!image) {
      setError("请先上传图片。");
      return;
    }
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imageUrl: image.url,
        imageKey: image.key,
        width: image.width ?? null,
        height: image.height ?? null,
        title: title.trim() || null,
        description: description.trim() || null,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "上传失败");
      return;
    }
    setImage(null);
    setTitle("");
    setDescription("");
    load();
  }

  async function patch(id: string, payload: Record<string, unknown>) {
    const res = await fetch("/api/admin/gallery/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "操作失败");
      return false;
    }
    return true;
  }

  async function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const a = items[index];
    const b = items[target];
    const okA = await patch(a.id, { sortOrder: (target + 1) * 10 });
    const okB = await patch(b.id, { sortOrder: (index + 1) * 10 });
    if (okA && okB) load();
  }

  async function remove(item: Item) {
    if (!confirm("确定删除这张图集吗？")) return;
    const res = await fetch("/api/admin/gallery/" + item.id, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "删除失败");
      return;
    }
    load();
  }

  async function editMeta(item: Item) {
    const nextTitle = prompt("图片标题（留空则不显示）", item.title || "");
    if (nextTitle === null) return;
    const nextDesc = prompt("图片说明（留空则不显示）", item.description || "");
    if (nextDesc === null) return;
    const ok = await patch(item.id, { title: nextTitle || null, description: nextDesc || null });
    if (ok) load();
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_360px]">
      <div>
        <div className="mb-5 flex items-center justify-between border-b border-ink/10 pb-3">
          <h2 className="font-display text-lg tracking-[0.08em]">图集 ({items.length})</h2>
          <p className="text-[10px] text-ink/30">排序值越小越靠前</p>
        </div>

        {loading ? (
          <p className="py-10 text-center text-xs text-ink/30">加载中···</p>
        ) : items.length === 0 ? (
          <p className="border border-dashed border-ink/20 px-5 py-14 text-center text-xs text-ink/35">
            图集还是空的，右侧上传第一张 ♡
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {items.map((item, i) => (
              <div key={item.id} className="border border-ink/15 bg-paper/80">
                <div className="aspect-square overflow-hidden border-b border-ink/10 bg-sakura/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.imageUrl} alt={item.title || "图集"} className="h-full w-full object-cover" />
                </div>
                <div className="p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[12px] text-ink/75">{item.title || "未命名"}</p>
                    <StatusPill status={item.published ? "APPROVED" : "HIDDEN"} label={item.published ? "展示" : "隐藏"} />
                  </div>
                  <p className="mt-1 text-[10px] text-ink/30">排序 {item.sortOrder}</p>
                  <div className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-[10px]">
                    <button type="button" onClick={() => move(i, -1)} className="text-ink/50 hover:text-ink">↑ 上移</button>
                    <button type="button" onClick={() => move(i, 1)} className="text-ink/50 hover:text-ink">↓ 下移</button>
                    <button type="button" onClick={() => editMeta(item)} className="text-ink/50 hover:text-ink">编辑</button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (await patch(item.id, { published: !item.published })) load();
                      }}
                      className="text-ink/50 hover:text-ink"
                    >
                      {item.published ? "隐藏" : "展示"}
                    </button>
                    <button type="button" onClick={() => remove(item)} className="text-ink/40 hover:text-ink">删除</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border border-ink/15 bg-paper/80 p-5">
        <p className="mb-4 text-[11px] tracking-[0.2em] text-ink/50">上传新图</p>
        <ImageUploadField kind="gallery" value={image} onChange={setImage} label="图片" />
        <div className="mt-4 space-y-4">
          <div>
            <label className={labelCls} htmlFor="g-title">标题（选填）</label>
            <input id="g-title" value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls} htmlFor="g-desc">说明（选填）</label>
            <textarea id="g-desc" rows={3} value={description} maxLength={500} onChange={(e) => setDescription(e.target.value)} className={inputCls + " resize-y"} />
          </div>
        </div>
        {error ? <p className="mt-3 text-[11px] text-ink/70">✟ {error}</p> : null}
        <button type="button" onClick={create} disabled={busy} className={btnPrimary + " mt-5 w-full"}>
          {busy ? "保存中···" : "添加到图集"}
        </button>
        <p className="mt-3 text-[10px] leading-5 text-ink/30">
          上传后自动压缩为 WebP（GIF 保留动画），最大边长 2400px。
        </p>
        <button type="button" onClick={load} className={btnGhost + " mt-2 w-full"}>刷新列表</button>
      </div>
    </div>
  );
}