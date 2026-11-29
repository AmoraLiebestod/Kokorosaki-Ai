"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useState } from "react";

export type LightboxItem = {
  id: string;
  url: string;
  title?: string | null;
  description?: string | null;
};

export function Lightbox({ items, columns = 2 }: { items: LightboxItem[]; columns?: 2 | 3 }) {
  const [index, setIndex] = useState<number | null>(null);
  const open = index !== null;

  const close = useCallback(() => setIndex(null), []);
  const prev = useCallback(
    () => setIndex((i) => (i === null ? null : (i - 1 + items.length) % items.length)),
    [items.length]
  );
  const next = useCallback(
    () => setIndex((i) => (i === null ? null : (i + 1) % items.length)),
    [items.length]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close, prev, next]);

  const current = index !== null ? items[index] : null;

  return (
    <>
      <div className={columns === 3 ? "columns-2 gap-4 sm:columns-3" : "columns-2 gap-4"}>
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setIndex(i)}
            className="group mb-4 block w-full break-inside-avoid text-left"
            aria-label={"查看大图：" + (item.title || "图片")}
          >
            <div className="relative overflow-hidden border border-ink/10 bg-sakura/20">
              <img
                src={item.url}
                alt={item.title || "图片"}
                loading="lazy"
                decoding="async"
                className="block w-full transition duration-500 group-hover:scale-[1.02] group-hover:opacity-90"
              />
              <span className="pointer-events-none absolute bottom-2 right-2 border border-ink bg-paper/90 px-1.5 py-0.5 text-[10px] tracking-[0.1em] text-ink opacity-0 transition group-hover:opacity-100">
                ⊹ 查看
              </span>
            </div>
            {item.title ? (
              <p className="mt-2 text-[11px] tracking-[0.06em] text-ink/50">{item.title}</p>
            ) : null}
          </button>
        ))}
      </div>

      {open && current ? (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-ink/90 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={close}
        >
          <div className="flex items-center justify-between border-b border-paper/15 px-4 py-3 text-paper">
            <span className="text-[11px] tracking-[0.2em] text-paper/60">
              {(index ?? 0) + 1} / {items.length}
            </span>
            <button
              type="button"
              onClick={close}
              className="border border-paper/30 px-3 py-1 text-[11px] tracking-[0.14em] text-paper/80 hover:border-paper"
            >
              关闭 ✟
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center p-4" onClick={(e) => e.stopPropagation()}>
            <img
              src={current.url}
              alt={current.title || "图片"}
              className="max-h-[78vh] max-w-full border border-paper/20 object-contain"
            />
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-paper/15 px-4 py-3">
            <button
              type="button"
              onClick={prev}
              className="border border-paper/30 px-4 py-1.5 text-xs tracking-[0.14em] text-paper/80 hover:border-paper"
            >
              ← 上一张
            </button>
            <div className="min-w-0 flex-1 text-center">
              {current.title ? (
                <p className="truncate font-display text-sm text-paper/90">{current.title}</p>
              ) : null}
              {current.description ? (
                <p className="mt-1 truncate text-[11px] text-paper/45">{current.description}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={next}
              className="border border-paper/30 px-4 py-1.5 text-xs tracking-[0.14em] text-paper/80 hover:border-paper"
            >
              下一张 →
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
