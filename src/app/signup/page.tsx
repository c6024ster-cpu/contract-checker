import type { Metadata } from "next";
import { AuthAside, AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "註冊 | AI 合約審查器" };

export default function SignupPage() {
  return (
    <main className="grid min-h-[calc(100svh-4rem)] flex-1 lg:grid-cols-2">
      <AuthAside />
      <div className="flex items-center justify-center px-6 py-20">
        <AuthForm mode="signup" />
      </div>
    </main>
  );
}
