import { GalleryManager } from "@/components/admin/GalleryManager";

export const dynamic = "force-dynamic";

export default function AdminGalleryPage() {
  return (
    <div>
      <div className="mb-6 border-b border-ink/10 pb-3">
        <h2 className="font-display text-lg tracking-[0.08em]">官方图集</h2>
        <p className="mt-1 text-[11px] text-ink/40">仅管理员可上传、排序、隐藏与删除。</p>
      </div>
      <GalleryManager />
    </div>
  );
}