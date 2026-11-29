import Link from "next/link";
import { getProfile, getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [profile, settings] = await Promise.all([getProfile(), getSiteSettings()]);

  return (
    <div>
      {/* HERO：首页仅保留首屏，其余板块经导航进入独立页面 */}
      <section className="mx-auto max-w-6xl px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
        <div className="grid items-center gap-12 md:grid-cols-[1.15fr_0.85fr]">
          <div className="reveal">
            <p className="flex items-center gap-3 text-[10px] tracking-[0.36em] text-ink/40">
              <span className="h-px w-8 bg-ink/30" />
              VUP · KOKOROSAKI AI
            </p>
            <h1 className="mt-7 font-display text-[40px] leading-[1.25] tracking-[0.12em] text-ink sm:text-6xl">
              心中绽放
              <br />
              的爱
              <span className="ml-3 align-top text-2xl text-sakura">♡</span>
            </h1>
            <p className="mt-6 max-w-md text-sm leading-7 text-ink/55">
              {profile.tagline?.trim()
                ? profile.tagline
                : "心咲爱 · 永远喜爱着守爱者们！"}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/profile"
                className="border border-ink bg-ink px-6 py-2.5 text-[12px] tracking-[0.18em] text-paper transition hover:bg-ink/85"
              >
                认识心咲爱
              </Link>
              <Link
                href="/marshmallow"
                className="border border-ink/30 px-6 py-2.5 text-[12px] tracking-[0.18em] text-ink/70 transition hover:border-ink hover:text-ink"
              >
                送出棉花糖
              </Link>
            </div>
            <div className="mt-12 flex items-center gap-5 text-[10px] tracking-[0.24em] text-ink/30">
              <span>✟</span>
              <span className="h-px w-10 bg-ink/15" />
              <span>⊹</span>
              <span className="h-px w-10 bg-ink/15" />
              <span>♡</span>
            </div>
          </div>

          <div className="reveal reveal-2">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[340px] border border-ink/80 bg-paper">
              {settings.heroImageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={settings.heroImageUrl}
                  alt="心咲爱"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-[11px] tracking-[0.34em] text-ink/35">HEART</span>
                  <span className="mt-3 text-6xl text-sakura">♡</span>
                  <span className="mt-4 font-display text-sm tracking-[0.3em] text-ink/60">心咲爱</span>
                  <span className="mt-2 text-[10px] tracking-[0.26em] text-ink/30">KOKOROSAKI AI</span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-3 border border-sakura" />
              <span className="absolute -left-2 -top-2 h-3 w-3 border border-ink bg-paper" />
              <span className="absolute -bottom-2 -right-2 h-3 w-3 border border-ink bg-sakura" />
            </div>
            <div className="lace mx-auto mt-4 max-w-[340px]" />
          </div>
        </div>
      </section>
    </div>
  );
}
