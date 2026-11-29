import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// 严格 CSP 仅在生产启用；开发模式需要内联 eval 与 HMR WebSocket
const productionCsp = {
  key: "Content-Security-Policy",
  value: [
    "default-src 'self'",
    // Next.js 运行时需要内联脚本；如需更严格可改 nonce 方案
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; "),
};

export default function nextConfig(phase) {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;
  return {
    reactStrictMode: true,
    eslint: { ignoreDuringBuilds: true },
    experimental: {
      serverComponentsExternalPackages: ["sharp", "bcryptjs"],
    },
    async headers() {
      return [
        {
          source: "/:path*",
          headers: isDev ? securityHeaders : [...securityHeaders, productionCsp],
        },
      ];
    },
  };
}
