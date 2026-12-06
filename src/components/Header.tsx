import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth";
import { btnGhost, btnPrimary, Logo } from "./ui";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-6">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="產品介紹">
          <Link href="/#features" className={btnGhost}>功能</Link>
          <Link href="/#how" className={btnGhost}>使用流程</Link>
          <Link href="/#security" className={btnGhost}>資料安全</Link>
          <Link href="/#faq" className={btnGhost}>常見問題</Link>
        </nav>

        {/* 讀 cookie 的部分放在 Suspense 裡，其餘 header 可以先顯示 */}
        <Suspense fallback={<div className="h-9 w-36" />}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}

async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-1">
        <Link href="/login" className={btnGhost}>登入</Link>
        <Link href="/signup" className={`${btnPrimary} px-4 py-2`}>免費開始</Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link href="/dashboard" className={`${btnPrimary} px-4 py-2`}>我的合約</Link>
      <details className="group relative">
        <summary
          className="grid size-9 cursor-pointer list-none place-items-center rounded-full border border-line-strong bg-surface text-sm font-semibold uppercase text-ink-soft transition hover:border-ink/40 [&::-webkit-details-marker]:hidden"
          aria-label="帳號選單"
        >
          {user.email.charAt(0)}
        </summary>
        <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-line bg-surface shadow-[0_24px_48px_-24px_rgba(0,0,0,0.35)]">
          <div className="border-b border-line px-4 py-3">
            <p className="text-xs text-muted">已登入</p>
            <p className="truncate text-sm font-medium" title={user.email}>{user.email}</p>
          </div>
          <form action={logout} className="p-1.5">
            <button
              type="submit"
              className="w-full rounded-lg px-3 py-2 text-left text-sm text-ink-soft transition hover:bg-surface-muted hover:text-ink"
            >
              登出
            </button>
          </form>
        </div>
      </details>
    </div>
  );
}
