import { PersonaManager } from "@/components/admin/PersonaManager";

export const dynamic = "force-dynamic";

export default function AdminPersonaPage() {
  return (
    <div>
      <div className="mb-6 border-b border-ink/10 pb-3">
        <h2 className="font-display text-lg tracking-[0.08em]">形象设定</h2>
        <p className="mt-1 text-[11px] text-ink/40">按排序值升序展示在前台「02 / PERSONA」。</p>
      </div>
      <PersonaManager />
    </div>
  );
}
