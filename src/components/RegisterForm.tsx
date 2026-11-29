"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { btnPrimary, inputCls, labelCls } from "@/lib/ui";

export function RegisterForm() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("密码至少 8 位。");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "注册失败，请稍后再试。");
        setBusy(false);
        return;
      }
      const login = await signIn("credentials", { email, password, redirect: false });
      setBusy(false);
      if (!login || login.error) {
        router.push("/login");
        return;
      }
      router.push("/account");
      router.refresh();
    } catch {
      setError("网络异常，请稍后再试。");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="border border-ink/15 bg-paper/85 p-7 sm:p-9">
      <p className="text-[10px] tracking-[0.36em] text-ink/40">SIGN UP</p>
      <h1 className="mt-3 font-display text-2xl tracking-[0.1em]">注册</h1>
      <p className="mt-2 text-xs text-ink/40">只需要昵称、邮箱和密码。</p>

      <div className="mt-7 space-y-5">
        <div>
          <label className={labelCls} htmlFor="displayName">
            昵称
          </label>
          <input
            id="displayName"
            type="text"
            maxLength={24}
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className={inputCls}
            placeholder="怎么称呼你"
          />
        </div>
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
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls}
            placeholder="至少 8 位"
          />
        </div>
      </div>

      {error ? <p className="mt-4 text-xs text-ink/70">✟ {error}</p> : null}

      <button type="submit" disabled={busy} className={btnPrimary + " mt-7 w-full"}>
        {busy ? "注册中···" : "注册并登录 ♡"}
      </button>

      <p className="mt-6 text-center text-[11px] text-ink/40">
        已经有账号？
        <Link href="/login" className="ml-1 text-ink underline decoration-sakura decoration-2 underline-offset-4">
          登录
        </Link>
      </p>
    </form>
  );
}
