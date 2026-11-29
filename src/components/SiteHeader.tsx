"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

const NAV = [
  { href: "/", label: "首页", match: (p: string) => p === "/" },
  { href: "/profile", label: "介绍", match: (p: string) => p.startsWith("/profile") },
  { href: "/persona", label: "设定", match: (p: string) => p.startsWith("/persona") },
  { href: "/gallery", label: "图集", match: (p: string) => p.startsWith("/gallery") },
  { href: "/fanart", label: "二创", match: (p: string) => p.startsWith("/fanart") },
  { href: "/marshmallow", label: "棉花糖", match: (p: string) => p.startsWith("/marshmallow") },
];

export function SiteHeader() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
        <Link href="/" className="group flex min-w-0 items-baseline gap-2">
          <span className="truncate font-display text-[19px] tracking-[0.12em] text-ink">
            心中绽放的爱
          </span>
          <span className="hidden text-[10px] tracking-[0.3em] text-ink/40 sm:inline">
            KOKOROSAKI AI
          </span>
          <span className="text-sakura transition group-hover:opacity-70">♡</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {NAV.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={
                  "relative py-2 text-[13px] tracking-[0.16em] transition " +
                  (active ? "text-ink" : "text-ink/55 hover:text-ink")
                }
              >
                {item.label}
                {active && (
                  <span className="absolute -bottom-0.5 left-0 h-px w-full bg-ink" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          {status === "loading" ? (
            <span className="text-[11px] tracking-[0.2em] text-ink/30">···</span>
          ) : session?.user ? (
            <>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="border border-ink bg-sakura px-3 py-1.5 text-[11px] tracking-[0.16em] text-ink transition hover:bg-sakura/70"
                >
                  <span className="hidden sm:inline">管理后台</span>
                  <span className="sm:hidden">后台</span>
                </Link>
              )}
              <Link
                href="/account"
                className="max-w-[80px] truncate text-[12px] tracking-[0.1em] text-ink/60 transition hover:text-ink"
              >
                {session.user.name || "我的"}
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-[12px] tracking-[0.1em] text-ink/40 transition hover:text-ink"
              >
                退出
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-[12px] tracking-[0.14em] text-ink/60 transition hover:text-ink"
              >
                登录
              </Link>
              <Link
                href="/register"
                className="border border-ink px-3 py-1.5 text-[12px] tracking-[0.14em] text-ink transition hover:bg-sakura/50"
              >
                注册
              </Link>
            </>
          )}
        </div>
      </div>

      {/* 移动端常驻导航条：横向可滚动，当前页以粉色下划线标记 */}
      <nav className="border-t border-ink/10 md:hidden" aria-label="站点导航">
        <div className="mx-auto flex max-w-6xl gap-6 overflow-x-auto px-5 sm:px-8">
          {NAV.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={
                  "relative shrink-0 whitespace-nowrap py-2.5 text-[12px] tracking-[0.14em] transition " +
                  (active ? "text-ink" : "text-ink/55")
                }
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 left-0 h-[2px] w-full bg-sakura" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
