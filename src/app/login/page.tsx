import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = { title: "登录" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-5 pb-24 pt-16 sm:px-8">
      <Suspense fallback={<div className="border border-ink/10 p-10 text-center text-xs text-ink/30">加载中···</div>}>
        <LoginForm />
      </Suspense>
      <p className="mt-6 text-center text-[10px] leading-5 text-ink/30">
        管理员账号由环境变量创建，不提供公开注册。
      </p>
    </div>
  );
}
