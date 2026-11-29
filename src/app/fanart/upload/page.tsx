import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { FanArtForm } from "@/components/FanArtForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "上传二创",
  description: "向心咲爱投稿你的二创作品。",
};

export default async function FanArtUploadPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login?callbackUrl=/fanart/upload");
  }

  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-14 sm:px-8">
      <header className="border-b border-ink/15 pb-7">
        <p className="text-[10px] tracking-[0.36em] text-ink/40">SUBMIT</p>
        <h1 className="mt-3 font-display text-3xl tracking-[0.1em]">
          上传二创<span className="ml-2 text-base text-sakura">♡</span>
        </h1>
        <p className="mt-3 text-xs leading-6 text-ink/45">
          请确认作品为本人创作或已获得授权。提交后进入待审核状态，通过后会公开展示。
        </p>
      </header>

      <div className="mt-8">
        <FanArtForm defaultAuthor={session.user.name || ""} />
      </div>
    </div>
  );
}
