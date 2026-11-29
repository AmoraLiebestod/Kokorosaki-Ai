import Link from "next/link";

export function SectionHeading({
  index,
  en,
  title,
  desc,
  action,
}: {
  index: string;
  en: string;
  title: string;
  desc?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-ink/15 pb-5">
      <div className="flex items-start gap-4">
        <span className="mt-1 font-display text-[11px] tracking-[0.2em] text-ink/35">{index}</span>
        <div>
          <p className="text-[10px] tracking-[0.32em] text-ink/40">{en}</p>
          <h2 className="mt-1.5 font-display text-2xl tracking-[0.08em] text-ink sm:text-[26px]">
            {title}
            <span className="ml-2 align-middle text-sm text-sakura">♡</span>
          </h2>
          {desc ? <p className="mt-2 text-xs leading-6 text-ink/45">{desc}</p> : null}
        </div>
      </div>
      {action ? (
        <Link
          href={action.href}
          className="group inline-flex items-center gap-2 text-[12px] tracking-[0.14em] text-ink/55 transition hover:text-ink"
        >
          {action.label}
          <span className="transition group-hover:translate-x-1">→</span>
        </Link>
      ) : null}
    </div>
  );
}
