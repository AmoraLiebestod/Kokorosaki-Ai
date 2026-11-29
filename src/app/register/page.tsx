import type { Metadata } from "next";
import { RegisterForm } from "@/components/RegisterForm";

export const metadata: Metadata = { title: "注册" };

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md px-5 pb-24 pt-16 sm:px-8">
      <RegisterForm />
    </div>
  );
}
