import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { Lightbox } from "@/components/ui/Lightbox";
import { EmptyState } from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "官方图集",
  description: "心咲爱的官方图集，逐张收藏。",
};

export default async function GalleryPage() {
  const items = await prisma.galleryItem.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-14 sm:px-8">
      <header className="border-b border-ink/15 pb-7">
        <p className="text-[10px] tracking-[0.36em] text-ink/40">GALLERY</p>
        <h1 className="mt-3 font-display text-3xl tracking-[0.1em] sm:text-4xl">
          官方图集<span className="ml-2 text-base text-sakura">♡</span>
        </h1>
        <p className="mt-3 text-xs leading-6 text-ink/45">由心咲爱本人上传与整理，点击图片可放大查看。</p>
      </header>

      <div className="mt-10">
        {items.length === 0 ? (
          <EmptyState text="等待心咲爱上传♡" hint="图集还是空的，晚一点再来看看。" />
        ) : (
          <Lightbox
            columns={3}
            items={items.map((g) => ({ id: g.id, url: g.imageUrl, title: g.title, description: g.description }))}
          />
        )}
      </div>
    </div>
  );
}
