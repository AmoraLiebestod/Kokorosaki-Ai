import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AccountBoard } from "@/components/AccountBoard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "我的主页" };

export default async function AccountPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login?callbackUrl=/account");
  }

  const [fanArts, questions] = await Promise.all([
    prisma.fanArt.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.marshmallow.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-5 pb-24 pt-14 sm:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/15 pb-7">
        <div>
          <p className="text-[10px] tracking-[0.36em] text-ink/40">MY PAGE</p>
          <h1 className="mt-3 font-display text-3xl tracking-[0.1em]">
            {session.user.name || "我的主页"}
          </h1>
          <p className="mt-2 text-xs text-ink/40">{session.user.email}</p>
        </div>
        {session.user.role === "ADMIN" ? (
          <a
            href="/admin"
            className="border border-ink bg-sakura px-4 py-2 text-[11px] tracking-[0.14em] transition hover:bg-sakura/70"
          >
            进入管理后台
          </a>
        ) : null}
      </header>

      <AccountBoard
        initialFanArts={fanArts.map((f) => ({
          id: f.id,
          title: f.title,
          description: f.description,
          authorName: f.authorName,
          externalUrl: f.externalUrl,
          imageUrl: f.imageUrl,
          imageKey: f.imageKey,
          status: f.status,
          reviewNote: f.reviewNote,
          createdAt: f.createdAt.toISOString(),
        }))}
        questions={questions.map((q) => ({
          id: q.id,
          question: q.question,
          answer: q.answer,
          status: q.status,
          isAnonymous: q.isAnonymous,
          createdAt: q.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
