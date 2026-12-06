import Link from "next/link";
import { Logo } from "./ui";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface-muted/40">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-6 text-muted">
            站在簽約方的立場閱讀合約，標出風險、補上缺漏，讓你帶著清楚的問題走進談判桌。
          </p>
        </div>

        <div>
          <p className="text-sm font-medium">產品</p>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li><Link href="/#features" className="hover:text-ink">功能</Link></li>
            <li><Link href="/#how" className="hover:text-ink">使用流程</Link></li>
            <li><Link href="/#faq" className="hover:text-ink">常見問題</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-medium">帳號</p>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li><Link href="/dashboard" className="hover:text-ink">我的合約</Link></li>
            <li><Link href="/login" className="hover:text-ink">登入</Link></li>
            <li><Link href="/signup" className="hover:text-ink">註冊</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-6 py-6 text-xs text-muted sm:flex-row sm:justify-between">
          <p>AI 審查結果僅供參考，不構成法律意見。重要合約請諮詢專業律師。</p>
          <p>© AI 合約審查器</p>
        </div>
      </div>
    </footer>
  );
}
