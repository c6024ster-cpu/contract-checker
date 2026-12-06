import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ReviewResult } from "@/components/ReviewResult";
import { getCurrentUser } from "@/lib/auth";
import { findContractForUser, toContractView } from "@/lib/contracts";

export default function ContractPage({ params }: PageProps<"/contracts/[id]">) {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink">
        <span aria-hidden>←</span> 回到我的合約
      </Link>
      <div className="mt-8">
        <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-surface-muted" aria-hidden />}>
          <ContractDetail params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function ContractDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  // 查詢條件包含 userId：別人的合約一律當作不存在
  const contract = await findContractForUser(id, user.id);
  if (!contract) notFound();

  return <ReviewResult contract={toContractView(contract)} />;
}
