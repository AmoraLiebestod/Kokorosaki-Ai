import { SettingsForm } from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export default function AdminSettingsPage() {
  return (
    <div>
      <div className="mb-6 border-b border-ink/10 pb-3">
        <h2 className="font-display text-lg tracking-[0.08em]">站点设置</h2>
        <p className="mt-1 text-[11px] text-ink/40">
          社交链接会显示在页脚；用户角色变更会记录在操作日志中。
        </p>
      </div>
      <SettingsForm />
    </div>
  );
}