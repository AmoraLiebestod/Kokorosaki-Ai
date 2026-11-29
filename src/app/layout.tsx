import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "心中绽放的爱";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteName + "｜VUP 心咲爱",
    template: "%s｜" + siteName,
  },
  description:
    "VUP 心咲爱的官方网站：个人介绍、形象设定、官方图集、二创作品展示，以及可以悄悄说心事的棉花糖提问箱。",
  keywords: ["心咲爱", "心中绽放的爱", "KokorosakiAi", "VUP", "虚拟主播", "二创", "棉花糖"],
  applicationName: siteName,
  authors: [{ name: "心咲爱" }],
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: siteUrl,
    siteName,
    title: siteName + "｜VUP 心咲爱",
    description: "心咲爱的官方网站 —— 在这里，爱悄悄绽放。",
  },
  twitter: {
    card: "summary_large_image",
    title: siteName + "｜VUP 心咲爱",
    description: "心咲爱的官方网站 —— 在这里，爱悄悄绽放。",
  },
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#FFCCCC",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <html lang="zh-CN">
      <head>
        {/* 移除托管平台注入的悬浮徽标脚本（免费版无官方关闭开关） */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){function c(){var s=document.querySelectorAll('script[data-nf-variant],script[src*=\"/.netlify/scripts/hud\"]');for(var i=0;i<s.length;i++){s[i].parentNode&&s[i].parentNode.removeChild(s[i]);}var f=document.querySelectorAll('iframe');for(var j=0;j<f.length;j++){var d=f[j].getAttribute('srcdoc')||'';if(d.indexOf('netlify')>-1||d.indexOf('Netlify')>-1){f[j].parentNode&&f[j].parentNode.removeChild(f[j]);}}}c();new MutationObserver(c).observe(document.documentElement,{childList:true,subtree:true});})();",
          }}
        />
      </head>
      <body className="min-h-screen antialiased">
        <Providers>
          <div className="flex min-h-screen flex-col">
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter socialLinks={settings.socialLinks} footerNote={settings.footerNote} />
          </div>
        </Providers>
      </body>
    </html>
  );
}