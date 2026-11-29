import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-6 py-32 text-center">
      <p className="text-[10px] tracking-[0.4em] text-ink/35">404 NOT FOUND</p>
      <h1 className="mt-6 font-display text-4xl tracking-[0.1em]">这里什么也没有</h1>
      <p className="mt-4 text-sm text-ink/45">页面可能已被移动，或者从未存在过。</p>
      <Link
        href="/"
        className="mt-10 border border-ink bg-sakura px-6 py-2.5 text-[12px] tracking-[0.18em] transition hover:bg-sakura/70"
      >
        回到首页 ♡
      </Link>
    </div>
  );
}
