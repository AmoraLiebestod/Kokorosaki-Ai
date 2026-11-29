import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ImageBox } from "@/components/ui/ImageBox";
import { EmptyState } from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "二创作品",
  description: "大家为心咲爱创作的二创作品，审核通过后展示。",
};

export default async function FanArtPage() {
  const items = await prisma.fanArt.findMany({
    where: { status: "APPROVED" },
    orderBy: { createdAt: "desc" },
    take: 120,
    select: {
      id: true,
      title: true,
      authorName: true,
      imageUrl: true,
      description: true,
      createdAt: true,
    },
  });

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-14 sm:px-8">
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-ink/15 pb-7">
        <div>
          <p className="text-[10px] tracking-[0.36em] text-ink/40">FAN ART</p>
          <h1 className="mt-3 font-display text-3xl tracking-[0.1em] sm:text-4xl">
            二创作品<span className="ml-2 text-base text-sakura">♡</span>
          </h1>
          <p className="mt-3 max-w-xl text-xs leading-6 text-ink/45">
            每一份心意都会先被认真看过，再在这里展出。投稿需要登录，审核通过后公开。
          </p>
        </div>
        <Link
          href="/fanart/upload"
          className="border border-ink bg-ink px-5 py-2.5 text-[12px] tracking-[0.16em] text-paper transition hover:bg-ink/85"
        >
          上传作品
        </Link>
      </header>

      <div className="mt-10">
        {items.length === 0 ? (
          <EmptyState text="等待第一份心意♡" hint="还没有通过审核的二创作品。" />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => (
              <Link key={item.id} href={"/fanart/" + item.id} className="group block">
                <div className="overflow-hidden border border-ink/10 bg-sakura/20">
                  <ImageBox
                    src={item.imageUrl}
                    alt={item.title}
                    ratio="square"
                    className="border-0 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-90"
                  />
                </div>
                <p className="mt-3 truncate text-[13px] tracking-[0.04em] text-ink/80">{item.title}</p>
                <p className="mt-1 flex items-center gap-1 text-[10px] text-ink/35">
                  <span className="text-sakura">♡</span>
                  {item.authorName}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}