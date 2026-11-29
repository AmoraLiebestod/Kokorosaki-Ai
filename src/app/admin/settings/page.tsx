import { SettingsForm } from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export default function AdminSettingsPage() {
  return (
    <div>
      <div className="mb-6 border-b border-ink/10 pb-3">
        <h2 className="font-display text-lg tracking-[0.08em]">站点设置</h2>
        <p className="mt-1 text-[11px] text-ink/40">
          主页品牌框图片、社交链接与页脚说明。用户管理已移至独立页面。
        </p>
      </div>
      <SettingsForm />
    </div>
  );
}