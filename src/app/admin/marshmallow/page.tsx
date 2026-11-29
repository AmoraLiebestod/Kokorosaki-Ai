import { MarshmallowManager } from "@/components/admin/MarshmallowManager";

export const dynamic = "force-dynamic";

export default function AdminMarshmallowPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  return (
    <div>
      <div className="mb-6 border-b border-ink/10 pb-3">
        <h2 className="font-display text-lg tracking-[0.08em]">棉花糖</h2>
        <p className="mt-1 text-[11px] text-ink/40">
          回答并公开后才会显示在前台；也可以只保存草稿或隐藏。
        </p>
      </div>
      <MarshmallowManager initialStatus={searchParams.status || "PENDING"} />
    </div>
  );
}