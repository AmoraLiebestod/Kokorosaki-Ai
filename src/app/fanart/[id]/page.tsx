import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type Props = { params: { id: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await prisma.fanArt.findFirst({
    where: { id: params.id, status: "APPROVED" },
    select: { title: true, description: true, imageUrl: true },
  });
  if (!item) return { title: "作品不存在" };
  return {
    title: item.title,
    description: item.description || "心咲爱的二创作品",
    openGraph: { title: item.title, images: [{ url: item.imageUrl }] },
  };
}

export default async function FanArtDetailPage({ params }: Props) {
  const item = await prisma.fanArt.findFirst({
    where: { id: params.id, status: "APPROVED" },
  });

  if (!item) notFound();

  return (
    <div className="mx-auto max-w-5xl px-5 pb-24 pt-12 sm:px-8">
      <Link
        href="/fanart"
        className="inline-flex items-center gap-2 text-[11px] tracking-[0.16em] text-ink/40 transition hover:text-ink"
      >
        ← 返回二创列表
      </Link>

      <div className="mt-8 grid gap-10 md:grid-cols-[1.2fr_0.8fr]">
        <div className="border border-ink/10 bg-sakura/20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.imageUrl} alt={item.title} className="block w-full" />
        </div>

        <div>
          <p className="text-[10px] tracking-[0.3em] text-ink/35">FAN ART</p>
          <h1 className="mt-3 font-display text-2xl leading-relaxed tracking-[0.06em]">{item.title}</h1>
          <p className="mt-3 flex items-center gap-2 text-xs text-ink/45">
            <span className="text-sakura">♡</span>
            作者：{item.authorName}
          </p>
          <div className="my-6 h-px w-full bg-ink/10" />
          <p className="whitespace-pre-line text-sm leading-8 text-ink/65">
            {item.description || "作者没有留下说明。"}
          </p>

          {item.externalUrl ? (
            <a
              href={item.externalUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="mt-8 inline-flex items-center gap-2 border border-ink px-5 py-2.5 text-[12px] tracking-[0.14em] transition hover:bg-sakura/40"
            >
              查看原作链接 →
            </a>
          ) : null}

          <p className="mt-10 text-[10px] leading-5 text-ink/30">
            作品版权归原作者所有，未经许可请勿二次转载或商用。
          </p>
        </div>
      </div>
    </div>
  );
}
