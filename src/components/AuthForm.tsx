"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, signup } from "@/app/actions/auth";
import { btnPrimary, eyebrow } from "./ui";

const MODES = {
  login: {
    action: login,
    kicker: "Welcome back",
    title: "歡迎回來",
    subtitle: "登入以查看你的合約審查紀錄。",
    submit: "登入",
    pending: "登入中…",
    switchText: "還沒有帳號？",
    switchLink: { href: "/signup", label: "免費註冊" },
    autoComplete: "current-password",
  },
  signup: {
    action: signup,
    kicker: "Get started",
    title: "建立你的帳號",
    subtitle: "只需要 Email 與密碼，立即開始審查合約。",
    submit: "建立帳號",
    pending: "建立中…",
    switchText: "已經有帳號了？",
    switchLink: { href: "/login", label: "登入" },
    autoComplete: "new-password",
  },
} as const;

const inputClass =
  "w-full rounded-xl border border-line-strong bg-surface px-4 py-3 text-[15px] outline-none transition placeholder:text-muted/70 focus:border-ink focus:ring-4 focus:ring-brass-soft";

export function AuthForm({ mode }: { mode: keyof typeof MODES }) {
  const config = MODES[mode];
  const [state, formAction, pending] = useActionState(config.action, undefined);

  return (
    <div className="w-full max-w-sm animate-rise">
      <p className={eyebrow}>{config.kicker}</p>
      <h1 className="font-display mt-3 text-3xl font-semibold">{config.title}</h1>
      <p className="mt-2 text-ink-soft">{config.subtitle}</p>

      <form action={formAction} className="mt-9 flex flex-col gap-5">
        <label className="flex flex-col gap-2 text-sm font-medium">
          Email
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            defaultValue={state?.email}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium">
          密碼
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete={config.autoComplete}
            placeholder={mode === "signup" ? "至少 8 個字元" : "••••••••"}
            className={inputClass}
          />
        </label>

        {state?.error && (
          <p className="rounded-xl border border-risk-high/20 bg-risk-high-bg px-4 py-3 text-sm text-risk-high" role="alert">
            {state.error}
          </p>
        )}

        <button type="submit" disabled={pending} className={`${btnPrimary} mt-2 w-full py-3.5`}>
          {pending ? config.pending : config.submit}
        </button>
      </form>

      <p className="mt-8 text-sm text-muted">
        {config.switchText}
        <Link href={config.switchLink.href} className="ml-1.5 font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink">
          {config.switchLink.label}
        </Link>
      </p>
    </div>
  );
}

// 登入／註冊頁左側的品牌區塊
export function AuthAside() {
  return (
    <aside className="relative hidden overflow-hidden bg-primary p-14 text-primary-fg lg:flex lg:flex-col lg:justify-between">
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:48px_48px]" aria-hidden />
      <p className="relative text-xs uppercase tracking-[0.22em] text-primary-fg/60">AI Contract Review</p>
      <blockquote className="relative">
        <p className="font-display text-3xl font-semibold leading-snug">
          「合約裡最貴的一句話，
          <br />
          往往是你沒讀懂的那一句。」
        </p>
        <p className="mt-6 max-w-sm text-sm leading-7 text-primary-fg/70">
          讓 AI 站在你的立場逐條閱讀，標出風險、補上缺漏，帶著清楚的問題走進談判桌。
        </p>
      </blockquote>
      <p className="relative text-xs text-primary-fg/50">審查結果僅供參考，不構成法律意見。</p>
    </aside>
  );
}
