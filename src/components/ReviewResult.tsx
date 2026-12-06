import type { ContractView } from "@/lib/contracts";
import { card, eyebrow } from "./ui";

type RiskLevel = "low" | "medium" | "high";

const RISK = {
  low: { label: "低風險", text: "text-risk-low", bg: "bg-risk-low-bg", dot: "bg-risk-low", border: "border-l-risk-low", stroke: "var(--risk-low)" },
  medium: { label: "中風險", text: "text-risk-medium", bg: "bg-risk-medium-bg", dot: "bg-risk-medium", border: "border-l-risk-medium", stroke: "var(--risk-medium)" },
  high: { label: "高風險", text: "text-risk-high", bg: "bg-risk-high-bg", dot: "bg-risk-high", border: "border-l-risk-high", stroke: "var(--risk-high)" },
} as const;

export function RiskBadge({ level }: { level: RiskLevel }) {
  const r = RISK[level];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${r.bg} ${r.text}`}>
      <span className={`size-1.5 rounded-full ${r.dot}`} />
      {r.label}
    </span>
  );
}

// 風險分數圓環：0（安全）到 100（極高風險）
export function ScoreDial({ score, level, size = 112 }: { score: number; level: RiskLevel; size?: number }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--line)" strokeWidth="6" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={RISK[level].stroke}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="font-display text-3xl font-semibold leading-none">{clamped}</span>
        <span className="mt-1 text-[10px] tracking-widest text-muted">風險分數</span>
      </div>
    </div>
  );
}

// 顯示一份合約的 AI 審查結果（上傳後、合約詳情頁共用）
export function ReviewResult({ contract }: { contract: ContractView }) {
  const { review } = contract;
  const sortedRisks = [...review.risks].sort(
    (a, b) => ["high", "medium", "low"].indexOf(a.severity) - ["high", "medium", "low"].indexOf(b.severity),
  );

  return (
    <article className="space-y-6">
      {/* 總覽 */}
      <section className={`${card} p-7 sm:p-9`}>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className={eyebrow}>{review.contractType}</p>
            <h2 className="font-display mt-3 break-words text-2xl font-semibold sm:text-3xl">{contract.fileName}</h2>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <RiskBadge level={review.overallRisk} />
              {review.parties.length > 0 && (
                <span className="text-sm text-muted">當事人：{review.parties.join("、")}</span>
              )}
            </div>
          </div>
          <ScoreDial score={review.riskScore} level={review.overallRisk} />
        </div>

        <p className="mt-8 border-t border-line pt-6 leading-8 text-ink-soft">{review.summary}</p>

        <a
          href={`/api/contracts/${contract.id}/file`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brass hover:underline"
        >
          查看原始檔案
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
            <path d="M6 3h7v7M13 3 4 12" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </section>

      {/* 風險條款 */}
      {sortedRisks.length > 0 && (
        <section className={`${card} p-7 sm:p-9`}>
          <SectionTitle index="01" title="風險條款" count={sortedRisks.length} />
          <ol className="mt-6 space-y-4">
            {sortedRisks.map((risk, i) => (
              <li key={i} className={`rounded-xl border border-line border-l-[3px] ${RISK[risk.severity].border} bg-paper/50 p-5 sm:p-6`}>
                <div className="flex items-start justify-between gap-4">
                  <h4 className="font-medium leading-7">{risk.title}</h4>
                  <RiskBadge level={risk.severity} />
                </div>
                <blockquote className="font-display mt-3 border-l border-line-strong pl-4 text-sm italic leading-7 text-muted">
                  {risk.clause}
                </blockquote>
                <p className="mt-4 text-sm leading-7 text-ink-soft">{risk.explanation}</p>
                <div className="mt-4 rounded-lg bg-brass-soft/70 px-4 py-3 text-sm leading-7">
                  <span className="mr-2 font-medium text-brass">建議</span>
                  {risk.suggestion}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 缺漏條款 */}
        {review.missingClauses.length > 0 && (
          <section className={`${card} p-7 sm:p-9`}>
            <SectionTitle index="02" title="建議補充的條款" count={review.missingClauses.length} />
            <ul className="mt-6 space-y-3 text-sm leading-7 text-ink-soft">
              {review.missingClauses.map((c, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brass" />
                  {c}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 關鍵條件 */}
        {review.keyTerms.length > 0 && (
          <section className={`${card} p-7 sm:p-9`}>
            <SectionTitle index="03" title="關鍵條件" count={review.keyTerms.length} />
            <dl className="mt-6 divide-y divide-line text-sm">
              {review.keyTerms.map((t, i) => (
                <div key={i} className="grid grid-cols-[7.5rem_1fr] gap-4 py-3 first:pt-0 last:pb-0">
                  <dt className="text-muted">{t.term}</dt>
                  <dd className="leading-6">{t.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>

      <p className="text-center text-xs text-muted">AI 審查結果僅供參考，不構成法律意見。重要合約請諮詢專業律師。</p>
    </article>
  );
}

function SectionTitle({ index, title, count }: { index: string; title: string; count: number }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="font-mono text-xs text-brass">{index}</span>
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      <span className="text-sm text-muted">{count}</span>
    </div>
  );
}
