"use client";

import { useEffect, useState } from "react";
import { ImageUploadField, type UploadedImage } from "@/components/ImageUploadField";
import { btnGhost, btnPrimary, inputCls, labelCls } from "@/lib/ui";
import { StatusPill } from "@/components/ui/StatusPill";

type Item = {
  id: string;
  title: string;
  body: string;
  imageUrl: string | null;
  imageKey: string | null;
  sortOrder: number;
  published: boolean;
};

const EMPTY = { title: "", body: "", imageUrl: null as string | null, imageKey: null as string | null, sortOrder: 0, published: true };

export function PersonaManager() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<typeof EMPTY>(EMPTY);
  const [image, setImage] = useState<UploadedImage | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/persona");
    const data = await res.json().catch(() => ({}));
    if (res.ok) setItems(data.items || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function reset() {
    setEditingId(null);
    setForm(EMPTY);
    setImage(null);
    setError("");
  }

  function startEdit(item: Item) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      body: item.body,
      imageUrl: item.imageUrl,
      imageKey: item.imageKey,
      sortOrder: item.sortOrder,
      published: item.published,
    });
    setImage(item.imageUrl && item.imageKey ? { url: item.imageUrl, key: item.imageKey } : null);
    setError("");
  }

  async function submit() {
    if (!form.title.trim() || !form.body.trim()) {
      setError("标题与正文都需要填写。");
      return;
    }
    setBusy(true);
    setError("");
    const payload = {
      title: form.title.trim(),
      body: form.body.trim(),
      imageUrl: image?.url ?? null,
      imageKey: image?.key ?? null,
      sortOrder: Number(form.sortOrder) || 0,
      published: form.published,
    };
    const res = await fetch(editingId ? "/api/admin/persona/" + editingId : "/api/admin/persona", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "保存失败");
      return;
    }
    reset();
    load();
  }

  async function togglePublish(item: Item) {
    await fetch("/api/admin/persona/" + item.id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !item.published }),
    });
    load();
  }

  async function remove(item: Item) {
    if (!confirm("删除设定「" + item.title + "」？")) return;
    const res = await fetch("/api/admin/persona/" + item.id, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "删除失败");
      return;
    }
    load();
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_380px]">
      <div>
        <div className="mb-6 flex items-center justify-between border-b border-ink/10 pb-3">
          <h2 className="font-display text-lg tracking-[0.08em]">设定条目 ({items.length})</h2>
          <button type="button" onClick={reset} className={btnGhost}>
            新建条目
          </button>
        </div>

        {loading ? (
          <p className="py-10 text-center text-xs text-ink/30">加载中···</p>
        ) : items.length === 0 ? (
          <p className="border border-dashed border-ink/20 px-5 py-14 text-center text-xs text-ink/35">
            还没有设定，右侧新建第一条 ♡
          </p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex gap-4 border border-ink/15 bg-paper/80 p-4">
                <div className="h-20 w-20 shrink-0 border border-ink/10 bg-sakura/20">
                  {item.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sakura">♡</div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm">{item.title}</p>
                    <StatusPill status={item.published ? "APPROVED" : "HIDDEN"} label={item.published ? "已展示" : "已隐藏"} />
                    <span className="text-[10px] text-ink/25">排序 {item.sortOrder}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-ink/40">{item.body}</p>
                  <div className="mt-2 flex gap-2">
                    <button type="button" onClick={() => startEdit(item)} className="text-[11px] text-ink/60 underline decoration-sakura decoration-2 underline-offset-4">
                      编辑
                    </button>
                    <button type="button" onClick={() => togglePublish(item)} className="text-[11px] text-ink/40 underline underline-offset-4">
                      {item.published ? "隐藏" : "展示"}
                    </button>
                    <button type="button" onClick={() => remove(item)} className="text-[11px] text-ink/40 underline underline-offset-4">
                      删除
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border border-ink/15 bg-paper/80 p-5">
        <p className="mb-4 text-[11px] tracking-[0.2em] text-ink/50">
          {editingId ? "编辑条目" : "新建条目"}
        </p>

        <div className="space-y-4">
          <div>
            <label className={labelCls} htmlFor="p-title">标题</label>
            <input id="p-title" value={form.title} maxLength={60} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} placeholder="例如：喜欢的东西" />
          </div>
          <div>
            <label className={labelCls} htmlFor="p-body">正文</label>
            <textarea id="p-body" rows={6} value={form.body} maxLength={4000} onChange={(e) => setForm({ ...form, body: e.target.value })} className={inputCls + " resize-y leading-7"} placeholder="写下这一条设定" />
          </div>
          <ImageUploadField kind="persona" value={image} onChange={setImage} label="配图（选填）" />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls} htmlFor="p-sort">排序</label>
              <input id="p-sort" type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} className={inputCls} />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex cursor-pointer items-center gap-2 text-[11px] text-ink/50">
                <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} className="h-3.5 w-3.5 accent-black" />
                前台展示
              </label>
            </div>
          </div>
        </div>

        {error ? <p className="mt-3 text-[11px] text-ink/70">✟ {error}</p> : null}

        <div className="mt-5 flex gap-2">
          <button type="button" onClick={submit} disabled={busy} className={btnPrimary}>
            {busy ? "保存中···" : editingId ? "保存修改" : "创建条目"}
          </button>
          {editingId ? (
            <button type="button" onClick={reset} className={btnGhost}>取消</button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
