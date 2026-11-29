import { getProfile } from "@/lib/settings";
import { ProfileEditor } from "@/components/admin/ProfileEditor";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const profile = await getProfile();

  return (
    <div>
      <div className="mb-6 border-b border-ink/10 pb-3">
        <h2 className="font-display text-lg tracking-[0.08em]">个人介绍</h2>
        <p className="mt-1 text-[11px] text-ink/40">展示在前台首页「01 / PROFILE」区域。</p>
      </div>
      <ProfileEditor initial={{ tagline: profile.tagline, introMarkdown: profile.introMarkdown }} />
    </div>
  );
}
