import type { Metadata } from "next";
import { getProfile } from "@/lib/settings";
import { Markdown } from "@/components/ui/Markdown";
import { EmptyState } from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "个人介绍",
  description: "心咲爱的个人介绍，由本人编写。",
};

export default async function ProfilePage() {
  const profile = await getProfile();

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-14 sm:px-8">
      <header className="border-b border-ink/15 pb-7">
        <p className="text-[10px] tracking-[0.36em] text-ink/40">PROFILE</p>
        <h1 className="mt-3 font-display text-3xl tracking-[0.1em] sm:text-4xl">
          个人介绍<span className="ml-2 text-base text-sakura">♡</span>
        </h1>
        <p className="mt-3 text-xs leading-6 text-ink/45">由心咲爱本人编写。</p>
      </header>

      <div className="mt-10">
        {profile.introMarkdown?.trim() ? (
          <div className="grid gap-10 md:grid-cols-[0.32fr_0.68fr]">
            <div className="border-l-2 border-sakura pl-5">
              <p className="font-display text-lg tracking-[0.1em]">心咲爱</p>
              <p className="mt-2 text-[11px] tracking-[0.24em] text-ink/35">VUP / KOKOROSAKI AI</p>
            </div>
            <Markdown content={profile.introMarkdown} />
          </div>
        ) : (
          <EmptyState text="等待心咲爱上传♡" hint="她会在管理后台写下第一段自我介绍。" />
        )}
      </div>
    </div>
  );
}
