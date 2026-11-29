"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { btnPrimary, inputCls, labelCls } from "@/lib/ui";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await signIn("credentials", { email, password, redirect: false });
    setBusy(false);

    if (!res || res.error) {
      setError("邮箱或密码不正确。");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="border border-ink/15 bg-paper/85 p-7 sm:p-9">
      <p className="text-[10px] tracking-[0.36em] text-ink/40">SIGN IN</p>
      <h1 className="mt-3 font-display text-2xl tracking-[0.1em]">登录</h1>
      <p className="mt-2 text-xs text-ink/40">登录后可以投稿二创、查看自己的投递。</p>

      <div className="mt-7 space-y-5">
        <div>
          <label className={labelCls} htmlFor="email">
            邮箱
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputCls}
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className={labelCls} htmlFor="password">
            密码
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls}
            placeholder="••••••••"
          />
        </div>
      </div>

      {error ? <p className="mt-4 text-xs text-ink/70">✟ {error}</p> : null}

      <button type="submit" disabled={busy} className={btnPrimary + " mt-7 w-full"}>
        {busy ? "登录中···" : "登录 ♡"}
      </button>

      <p className="mt-6 text-center text-[11px] text-ink/40">
        还没有账号？
        <Link href="/register" className="ml-1 text-ink underline decoration-sakura decoration-2 underline-offset-4">
          注册
        </Link>
      </p>
    </form>
  );
}
