"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "总览", en: "OVERVIEW", exact: true },
  { href: "/admin/profile", label: "个人介绍", en: "PROFILE" },
  { href: "/admin/persona", label: "形象设定", en: "PERSONA" },
  { href: "/admin/gallery", label: "官方图集", en: "GALLERY" },
  { href: "/admin/fanart", label: "二创审核", en: "FAN ART" },
  { href: "/admin/marshmallow", label: "棉花糖", en: "MARSHMALLOW" },
  { href: "/admin/users", label: "用户管理", en: "USERS" },
  { href: "/admin/settings", label: "站点设置", en: "SETTINGS" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto border-b border-ink/10 pb-2 lg:sticky lg:top-24 lg:flex-col lg:gap-0 lg:self-start lg:overflow-visible lg:border-b-0 lg:pb-0">
      {LINKS.map((link) => {
        const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={
              "group flex shrink-0 items-center justify-between gap-3 border px-3 py-2.5 text-[12px] tracking-[0.08em] transition lg:border-0 lg:border-l lg:px-4 " +
              (active
                ? "border-ink bg-sakura/50 text-ink lg:border-l-ink lg:bg-sakura/30"
                : "border-ink/10 text-ink/50 hover:text-ink lg:border-l-ink/10")
            }
          >
            <span>{link.label}</span>
            <span className="hidden text-[9px] tracking-[0.2em] text-ink/20 lg:inline">{link.en}</span>
          </Link>
        );
      })}
    </nav>
  );
}
