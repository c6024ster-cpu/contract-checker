import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ContractUploader } from "@/components/ContractUploader";
import { RiskBadge } from "@/components/ReviewResult";
import { card, eyebrow } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listContractsForUser } from "@/lib/contracts";

export const metadata: Metadata = { title: "我的合約 | AI 合約審查器" };

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-14">
      <p className={eyebrow}>Dashboard</p>
      <h1 className="font-display mt-3 text-4xl font-semibold">我的合約</h1>
      <p className="mt-3 text-ink-soft">上傳新的合約進行審查，或回顧過去的審查報告。</p>

      {/* 需要讀登入狀態，放在 Suspense 裡串流顯示 */}
      <Suspense fallback={<DashboardSkeleton />}>
        <MemberArea />
      </Suspense>
    </main>
  );
}

async function MemberArea() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const contracts = await listContractsForUser(user.id);

  return (
    <>
      <div className="mt-10">
        <ContractUploader />
      </div>

      <section className="mt-16">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-semibold">審查紀錄</h2>
          <span className="text-sm text-muted">共 {contracts.length} 份</span>
        </div>

        {contracts.length === 0 ? (
          <div className={`${card} mt-6 border-dashed px-6 py-14 text-center`}>
            <p className="font-display text-lg">還沒有審查過的合約</p>
            <p className="mt-2 text-sm text-muted">上傳第一份合約，報告會保存在這裡。</p>
          </div>
        ) : (
          <ul className={`${card} mt-6 divide-y divide-line overflow-hidden`}>
            {contracts.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/contracts/${c.id}`}
                  className="group flex items-center gap-5 px-6 py-5 transition hover:bg-paper"
                >
                  <span className="hidden size-11 shrink-0 place-items-center rounded-xl border border-line bg-paper font-mono text-[10px] uppercase text-muted sm:grid">
                    {c.fileName.split(".").pop()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{c.fileName}</p>
                    <p className="mt-1 text-sm text-muted">
                      {c.review.contractType}
                      <span className="mx-2 text-line-strong">·</span>
                      {c.createdAt &&
                        new Date(c.createdAt).toLocaleDateString("zh-TW", {
                          timeZone: "Asia/Taipei",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                    </p>
                  </div>
                  <span className="hidden font-display text-lg text-muted sm:block">{c.review.riskScore}</span>
                  <RiskBadge level={c.review.overallRisk} />
                  <span className="text-muted transition group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden>
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="mt-10 space-y-6" aria-hidden>
      <div className="h-44 animate-pulse rounded-2xl bg-surface-muted" />
      <div className="h-64 animate-pulse rounded-2xl bg-surface-muted" />
    </div>
  );
}
