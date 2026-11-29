import Link from "next/link";
import type { SocialLink } from "@/lib/settings";

export function SiteFooter({
  socialLinks,
  footerNote,
}: {
  socialLinks: SocialLink[];
  footerNote: string;
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-ink/10 bg-paper/70">
      <div className="lace" />
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-display text-lg tracking-[0.14em]">心中绽放的爱</p>
            <p className="mt-2 text-[11px] tracking-[0.28em] text-ink/40">KOKOROSAKI AI</p>
            <p className="mt-5 max-w-xs text-xs leading-6 text-ink/45">
              这里是心咲爱的官方网站。
              {footerNote ? " " + footerNote : ""}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-10 gap-y-3 text-xs text-ink/55">
            <Link href="/gallery" className="transition hover:text-ink">
              官方图集
            </Link>
            <Link href="/fanart" className="transition hover:text-ink">
              二创作品
            </Link>
            <Link href="/marshmallow" className="transition hover:text-ink">
              棉花糖
            </Link>
            <Link href="/account" className="transition hover:text-ink">
              我的主页
            </Link>
            {socialLinks.map((link) => (
              <a
                key={link.label + link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="transition hover:text-ink"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-ink/10 pt-6 text-[11px] tracking-[0.08em] text-ink/35 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} 心中绽放的爱 · 心咲爱</p>
          <p className="flex items-center gap-2">
            <span className="text-sakura">♡</span>
            未经授权请勿商用转载本站内容
          </p>
        </div>
      </div>
    </footer>
  );
}