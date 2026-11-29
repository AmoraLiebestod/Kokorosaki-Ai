const MAP: Record<string, { label: string; cls: string }> = {
  PENDING: { label: "待审核", cls: "border-ink/30 bg-sakura/40 text-ink/70" },
  APPROVED: { label: "已通过", cls: "border-ink bg-ink text-paper" },
  REJECTED: { label: "未通过", cls: "border-ink/30 bg-paper text-ink/50" },
  HIDDEN: { label: "已隐藏", cls: "border-ink/20 bg-ink/5 text-ink/40" },
  ANSWERED: { label: "已回答", cls: "border-ink bg-sakura text-ink" },
};

export function StatusPill({ status, label }: { status: string; label?: string }) {
  const item = MAP[status] ?? { label: status, cls: "border-ink/20 bg-paper text-ink/40" };
  return (
    <span
      className={
        "inline-flex items-center border px-2 py-0.5 text-[10px] tracking-[0.14em] " + item.cls
      }
    >
      {label ?? item.label}
    </span>
  );
}
