import Link from "next/link";

// 全站共用的按鈕樣式
export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-fg shadow-[0_1px_0_rgba(255,255,255,0.08)_inset,0_8px_24px_-12px_rgba(21,24,30,0.6)] transition hover:-translate-y-px hover:opacity-90 active:translate-y-0 disabled:pointer-events-none disabled:opacity-40";

export const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-full border border-line-strong bg-surface/60 px-6 py-3 text-sm font-medium text-ink transition hover:border-ink/40 hover:bg-surface disabled:pointer-events-none disabled:opacity-40";

export const btnGhost =
  "inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium text-ink-soft transition hover:bg-surface-muted hover:text-ink";

export const card = "rounded-2xl border border-line bg-surface";

export const eyebrow = "text-xs font-medium uppercase tracking-[0.22em] text-brass";

// 品牌標誌：印章造型的圖示 + 文字
export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="AI 合約審查器 首頁">
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-fg transition group-hover:rotate-[-4deg]">
        <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
          <path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20V3.5Z" strokeLinejoin="round" />
          <path d="M14 3.5V8h4" strokeLinejoin="round" />
          <path d="m9.5 14 2 2 3.5-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="font-display text-[17px] font-semibold tracking-tight">AI 合約審查器</span>
    </Link>
  );
}

export function ArrowRight({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M4 10h12m-4.5-4.5L16 10l-4.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
