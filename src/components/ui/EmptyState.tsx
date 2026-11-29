export function EmptyState({
  text = "等待心咲爱上传♡",
  hint,
  compact = false,
}: {
  text?: string;
  hint?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={
        "flex flex-col items-center justify-center border border-dashed border-ink/20 bg-paper/60 text-center " +
        (compact ? "px-6 py-10" : "px-6 py-20")
      }
    >
      <span className="text-2xl text-sakura">♡</span>
      <p className="mt-4 text-sm tracking-[0.08em] text-ink/45">{text}</p>
      {hint ? <p className="mt-2 text-[11px] text-ink/30">{hint}</p> : null}
    </div>
  );
}
