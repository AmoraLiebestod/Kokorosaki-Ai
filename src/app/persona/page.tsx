import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/ui/EmptyState";
import { ImageBox } from "@/components/ui/ImageBox";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "形象设定",
  description: "关于心咲爱的那些小设定。",
};

export default async function PersonaPage() {
  const items = await prisma.personaEntry.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-14 sm:px-8">
      <header className="border-b border-ink/15 pb-7">
        <p className="text-[10px] tracking-[0.36em] text-ink/40">PERSONA</p>
        <h1 className="mt-3 font-display text-3xl tracking-[0.1em] sm:text-4xl">
          形象设定<span className="ml-2 text-base text-sakura">♡</span>
        </h1>
        <p className="mt-3 text-xs leading-6 text-ink/45">关于她的那些小设定。</p>
      </header>

      <div className="mt-10">
        {items.length === 0 ? (
          <EmptyState text="等待心咲爱上传♡" hint="设定条目会在这里按顺序展开。" />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {items.map((item) => (
              <article key={item.id} className="group border border-ink/15 bg-paper/80 p-5 transition hover:border-ink/40">
                {item.imageUrl ? (
                  <ImageBox src={item.imageUrl} alt={item.title} ratio="landscape" className="mb-5" />
                ) : null}
                <div className="flex items-center gap-3">
                  <span className="h-px w-6 bg-sakura" />
                  <h3 className="font-display text-lg tracking-[0.08em]">{item.title}</h3>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink/60">{item.body}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
