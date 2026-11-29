import { FanArtModeration } from "@/components/admin/FanArtModeration";

export const dynamic = "force-dynamic";

export default function AdminFanArtPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  return (
    <div>
      <div className="mb-6 border-b border-ink/10 pb-3">
        <h2 className="font-display text-lg tracking-[0.08em]">二创审核</h2>
        <p className="mt-1 text-[11px] text-ink/40">
          通过后立即公开；备注会展示给作者本人。删除不可恢复。
        </p>
      </div>
      <FanArtModeration initialStatus={searchParams.status || "PENDING"} />
    </div>
  );
}