import Link from "next/link";
import { RiskBadge, ScoreDial } from "@/components/ReviewResult";
import { ArrowRight, btnPrimary, btnSecondary, card, eyebrow } from "@/components/ui";

// 產品介紹頁（不需登入，完全靜態，可預先渲染）
export default function LandingPage() {
  return (
    <main className="flex-1">
      <Hero />
      <Features />
      <HowItWorks />
      <Security />
      <Faq />
      <FinalCta />
    </main>
  );
}

/* ───────── Hero ───────── */

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="bg-ledger pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-16 px-6 pb-24 pt-20 lg:grid-cols-[1.05fr_1fr] lg:pt-28">
        <div className="animate-rise">
          <p className={eyebrow}>AI Contract Review · 為簽約方而設計</p>
          <h1 className="font-display mt-6 text-[2.6rem] font-semibold leading-[1.2] sm:text-6xl sm:leading-[1.15]">
            簽名之前，
            <br />
            先讀懂<span className="relative whitespace-nowrap">
              每一條條款
              <svg viewBox="0 0 300 12" className="absolute -bottom-2 left-0 w-full text-brass" preserveAspectRatio="none" aria-hidden>
                <path d="M2 9C60 3 180 2 298 7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </span>
            。
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-8 text-ink-soft">
            上傳合約，AI 會像資深律師一樣站在你的立場逐條閱讀，標出對你不利的條款、提醒缺漏的保障，並給出可以直接拿去談判的修改建議。
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link href="/signup" className={btnPrimary}>
              免費開始審查 <ArrowRight />
            </Link>
            <Link href="/#how" className={btnSecondary}>了解運作方式</Link>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {["支援 PDF・DOCX・TXT", "約 1–2 分鐘完成", "合約僅本人可見"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <CheckIcon /> {t}
              </li>
            ))}
          </ul>
        </div>

        <ProductPreview />
      </div>
    </section>
  );
}

// 產品畫面示意（範例資料）
function ProductPreview() {
  const risks = [
    { title: "出租人得隨時片面終止契約", level: "high" as const },
    { title: "修繕責任全數歸由承租人負擔", level: "high" as const },
    { title: "押金返還期限未明定", level: "medium" as const },
  ];

  return (
    <div className="relative animate-rise [animation-delay:150ms]">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-brass-soft via-transparent to-surface-muted blur-2xl" aria-hidden />
      <div className={`${card} rotate-[0.6deg] p-7 shadow-[0_40px_80px_-40px_rgba(21,24,30,0.45)]`}>
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-line px-2.5 py-0.5 text-[11px] tracking-wider text-muted">範例</span>
          <span className="font-mono text-[11px] text-muted">房屋租賃契約.pdf</span>
        </div>
        <div className="mt-6 flex items-center gap-6">
          <ScoreDial score={68} level="high" size={96} />
          <div>
            <p className={eyebrow}>房屋租賃契約</p>
            <p className="font-display mt-2 text-xl font-semibold leading-snug">發現 5 項風險條款<br />與 3 項缺漏保障</p>
          </div>
        </div>
        <ul className="mt-7 space-y-2.5">
          {risks.map((r) => (
            <li key={r.title} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-paper/60 px-4 py-3">
              <span className="text-sm">{r.title}</span>
              <RiskBadge level={r.level} />
            </li>
          ))}
        </ul>
        <div className="mt-4 rounded-xl bg-brass-soft/70 px-4 py-3 text-sm leading-6">
          <span className="mr-2 font-medium text-brass">建議</span>
          增訂「出租人須於 30 日前書面通知，並說明正當理由」。
        </div>
      </div>
    </div>
  );
}

/* ───────── 功能 ───────── */

const FEATURES = [
  {
    title: "風險條款標示",
    body: "逐條找出對你不利、語意模糊或可能違法的條款，依嚴重程度排序，並引用原文與條號。",
    icon: <path d="M12 4 3 19.5h18L12 4Zm0 6v4.5m0 2.5v.01" strokeLinecap="round" strokeLinejoin="round" />,
  },
  {
    title: "具體修改建議",
    body: "不只告訴你哪裡有問題，也提供可以直接拿去談判的修改文字與方向。",
    icon: <path d="M4 20h4L19 9l-4-4L4 16v4Zm9-13 4 4" strokeLinecap="round" strokeLinejoin="round" />,
  },
  {
    title: "缺漏條款提醒",
    body: "比對同類合約的常見保障，提醒你應該要有、但這份合約沒寫的條款。",
    icon: <path d="M12 5v14M5 12h14" strokeLinecap="round" />,
  },
  {
    title: "關鍵條件整理",
    body: "金額、期限、違約金、終止條件、管轄法院——一眼看完，不必在長篇條文裡翻找。",
    icon: <path d="M5 6h14M5 12h14M5 18h9" strokeLinecap="round" />,
  },
];

function Features() {
  return (
    <section id="features" className="scroll-mt-20 border-y border-line bg-surface">
      <div className="mx-auto w-full max-w-6xl px-6 py-24">
        <SectionHeading
          kicker="功能"
          title="一份合約，四個角度看清楚"
          body="以台灣法律實務為基礎，聚焦在你最需要知道的事。"
        />
        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-surface p-8 sm:p-10">
              <span className="grid size-11 place-items-center rounded-xl border border-line bg-paper text-brass">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                  {f.icon}
                </svg>
              </span>
              <h3 className="font-display mt-6 text-xl font-semibold">{f.title}</h3>
              <p className="mt-3 leading-7 text-ink-soft">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── 使用流程 ───────── */

const STEPS = [
  { title: "上傳合約", body: "拖曳或選擇 PDF、Word 或純文字檔，4MB 以內即可。" },
  { title: "AI 逐條審查", body: "AI 站在你的立場閱讀全文，約一到兩分鐘完成分析。" },
  { title: "帶著重點去談判", body: "依風險排序的報告，附上修改建議，隨時回到紀錄查看。" },
];

function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-20">
      <div className="mx-auto w-full max-w-6xl px-6 py-24">
        <SectionHeading kicker="使用流程" title="三個步驟，從條文到對策" />
        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative">
              <div className="flex items-center gap-4">
                <span className="font-display text-5xl font-semibold text-brass/80">0{i + 1}</span>
                {i < STEPS.length - 1 && <span className="hidden h-px flex-1 bg-line-strong md:block" aria-hidden />}
              </div>
              <h3 className="font-display mt-5 text-xl font-semibold">{s.title}</h3>
              <p className="mt-3 leading-7 text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────── 資料安全 ───────── */

const SECURITY = [
  { title: "合約僅本人可見", body: "每份合約都綁定上傳者帳號，其他會員無法查詢或開啟。" },
  { title: "原始檔受權限保護", body: "下載原始檔前會先驗證身分，不會公開檔案的儲存位置。" },
  { title: "密碼雜湊保存", body: "密碼經 scrypt 加鹽雜湊後才存入資料庫，連我們也看不到明文。" },
];

function Security() {
  return (
    <section id="security" className="scroll-mt-20 px-6">
      <div className="mx-auto grid w-full max-w-6xl gap-12 rounded-3xl bg-primary px-8 py-16 text-primary-fg sm:px-14 lg:grid-cols-[1fr_1.3fr] lg:py-20">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary-fg/60">資料安全</p>
          <h2 className="font-display mt-5 text-3xl font-semibold leading-snug sm:text-4xl">
            合約是機密，
            <br />
            我們也這樣看待它。
          </h2>
        </div>
        <ul className="grid gap-8 sm:grid-cols-3 lg:grid-cols-1">
          {SECURITY.map((s) => (
            <li key={s.title} className="border-t border-primary-fg/15 pt-6">
              <h3 className="font-medium">{s.title}</h3>
              <p className="mt-2 text-sm leading-7 text-primary-fg/70">{s.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── 常見問題 ───────── */

const FAQS = [
  {
    q: "可以審查哪些類型的合約？",
    a: "租賃、勞動、承攬、委任、保密協議（NDA）、加盟、買賣等常見合約都可以。若上傳的不是合約，AI 會在摘要中說明。",
  },
  { q: "支援哪些檔案格式？", a: "支援 PDF、DOCX、TXT 與 Markdown，檔案大小上限 4MB。掃描版 PDF 也能辨識。" },
  {
    q: "AI 的審查結果可以取代律師嗎？",
    a: "不行。AI 能幫你快速掌握重點、準備問題，但結果僅供參考，不構成法律意見。金額重大或影響深遠的合約，請務必諮詢專業律師。",
  },
  { q: "審查過的合約會保存多久？", a: "會保存在你的帳號中，隨時可以回到「我的合約」重新查看審查報告與原始檔。" },
];

function Faq() {
  return (
    <section id="faq" className="scroll-mt-20">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-24 lg:grid-cols-[1fr_1.6fr]">
        <SectionHeading kicker="常見問題" title="使用前，你可能想知道" />
        <div className="divide-y divide-line border-y border-line">
          {FAQS.map((f) => (
            <details key={f.q} className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="grid size-7 shrink-0 place-items-center rounded-full border border-line-strong text-muted transition group-open:rotate-45">
                  <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                    <path d="M8 3v10M3 8h10" strokeLinecap="round" />
                  </svg>
                </span>
              </summary>
              <p className="mt-4 max-w-2xl leading-7 text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── 結尾 CTA ───────── */

function FinalCta() {
  return (
    <section className="px-6 pb-24">
      <div className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-3xl border border-line bg-surface px-8 py-16 text-center sm:py-20">
        <div className="bg-ledger pointer-events-none absolute inset-0 opacity-70" aria-hidden />
        <div className="relative">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">下一份合約，先讓 AI 讀一遍。</h2>
          <p className="mx-auto mt-4 max-w-lg leading-7 text-ink-soft">註冊只需要 Email，立即上傳你的第一份合約。</p>
          <Link href="/signup" className={`${btnPrimary} mt-9`}>
            建立免費帳號 <ArrowRight />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ───────── 小元件 ───────── */

function SectionHeading({ kicker, title, body }: { kicker: string; title: string; body?: string }) {
  return (
    <div className="max-w-2xl">
      <p className={eyebrow}>{kicker}</p>
      <h2 className="font-display mt-4 text-3xl font-semibold leading-snug sm:text-4xl">{title}</h2>
      {body && <p className="mt-4 text-lg leading-8 text-ink-soft">{body}</p>}
    </div>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 text-brass" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="m3.5 8.5 3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
