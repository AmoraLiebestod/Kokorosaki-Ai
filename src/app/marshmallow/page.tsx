import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { MarshmallowForm } from "@/components/MarshmallowForm";
import { EmptyState } from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "棉花糖",
  description: "给心咲爱投递一颗棉花糖，匿名也可以。",
};

export default async function MarshmallowPage() {
  const list = await prisma.marshmallow.findMany({
    where: { status: "ANSWERED", answer: { not: null } },
    orderBy: { answeredAt: "desc" },
    take: 60,
    select: { id: true, nickname: true, isAnonymous: true, question: true, answer: true, answeredAt: true },
  });

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-14 sm:px-8">
      <header className="border-b border-ink/15 pb-7">
        <p className="text-[10px] tracking-[0.36em] text-ink/40">MARSHMALLOW</p>
        <h1 className="mt-3 font-display text-3xl tracking-[0.1em] sm:text-4xl">
          棉花糖<span className="ml-2 text-base text-sakura">♡</span>
        </h1>
        <p className="mt-3 max-w-xl text-xs leading-6 text-ink/45">
          一个安静的提问箱。可以匿名，也可以留下名字。所有投递都会先经过审核，再由心咲爱回答。
        </p>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <MarshmallowForm />
        </div>

        <div>
          <div className="mb-5 flex items-center justify-between border-b border-ink/10 pb-3">
            <h2 className="font-display text-lg tracking-[0.08em]">已回答</h2>
            <span className="text-[10px] tracking-[0.2em] text-ink/30">{list.length} 颗</span>
          </div>

          {list.length === 0 ? (
            <EmptyState text="还没有公开的棉花糖♡" hint="第一颗，或许来自你。" />
          ) : (
            <div className="space-y-5">
              {list.map((m) => (
                <article key={m.id} className="border border-ink/15 bg-paper/80 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] tracking-[0.22em] text-ink/35">
                      Q · {m.isAnonymous ? "匿名" : m.nickname || "访客"}
                    </p>
                    <span className="text-[10px] text-ink/25">
                      {m.answeredAt
                        ? new Date(m.answeredAt).toLocaleDateString("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit" })
                        : ""}
                    </span>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink/80">{m.question}</p>
                  <div className="my-4 h-px w-full bg-ink/10" />
                  <p className="text-[10px] tracking-[0.22em] text-ink/35">A · 心咲爱</p>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink/60">{m.answer}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
