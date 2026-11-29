"use client";

import { useEffect, useState } from "react";
import { btnGhost, btnPrimary, inputCls, labelCls } from "@/lib/ui";
import { ImageUploadField, type UploadedImage } from "@/components/ImageUploadField";

type Link = { label: string; url: string };

export function SettingsForm() {
  const [footerNote, setFooterNote] = useState("");
  const [links, setLinks] = useState<Link[]>([]);
  const [hero, setHero] = useState<UploadedImage | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/settings");
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setFooterNote(data.settings?.footerNote || "");
      setLinks(data.settings?.socialLinks || []);
      const url = data.settings?.heroImageUrl || "";
      setHero(url ? { url, key: "" } : null);
    }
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
      body: JSON.stringify({ footerNote, socialLinks: cleaned, heroImageUrl: hero?.url || "" }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "保存失败");
      return;
    }
    setMsg("站点设置已保存♡");
  }

  if (loading) return <p className="py-12 text-center text-xs text-ink/30">加载中···</p>;

  return (
    <div className="space-y-10">
      <section>
        <div className="mb-4 flex items-center justify-between border-b border-ink/10 pb-3">
          <h2 className="font-display text-lg tracking-[0.08em]">主页品牌框图片</h2>
        </div>
        <p className="mb-4 text-[11px] leading-5 text-ink/40">
          上传立绘或品牌图后，首页右侧的品牌框会显示这张图片（自动压缩为 WebP）；不上传则保留 ♡ 占位样式。建议使用竖版图片（4:5）。
        </p>
        <ImageUploadField
          kind="profile"
          value={hero}
          onChange={setHero}
          label="立绘 / 品牌图（选填）"
          hint="JPG / PNG / WebP / GIF，≤4MB"
        />
      </section>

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
    </div>
  );
}
