"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ContractView } from "@/lib/contracts";
import { ReviewResult } from "./ReviewResult";
import { btnPrimary } from "./ui";

const ACCEPT = [".pdf", ".docx", ".txt", ".md"];
const MAX_SIZE = 4 * 1024 * 1024;

// 審查需要一兩分鐘，依經過時間顯示目前大概進行到哪個階段
const STAGES = [
  { after: 0, label: "上傳並讀取檔案" },
  { after: 6, label: "逐條閱讀合約內容" },
  { after: 30, label: "比對風險與缺漏條款" },
  { after: 70, label: "整理修改建議與報告" },
];

function validate(file: File) {
  const name = file.name.toLowerCase();
  if (!ACCEPT.some((ext) => name.endsWith(ext))) return "目前只支援 PDF、DOCX、TXT 檔案";
  if (file.size > MAX_SIZE) return "檔案不能超過 4MB";
  return null;
}

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function ContractUploader() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ContractView | null>(null);

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [loading]);

  function pick(f: File | undefined | null) {
    if (!f) return;
    const problem = validate(f);
    setError(problem);
    setFile(problem ? null : f);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setElapsed(0);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/contracts", { method: "POST", body: formData });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "審查失敗");
      setResult(data);
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      router.refresh(); // 更新審查紀錄
    } catch (err) {
      setError(err instanceof Error ? err.message : "發生未知錯誤");
    } finally {
      setLoading(false);
    }
  }

  const stageIndex = STAGES.findLastIndex((s) => elapsed >= s.after);

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (!loading) pick(e.dataTransfer.files?.[0]);
          }}
          className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-[1.5px] border-dashed px-6 py-12 text-center transition ${
            dragging ? "border-brass bg-brass-soft/50" : "border-line-strong bg-surface hover:border-ink/30"
          } ${loading ? "pointer-events-none opacity-60" : ""}`}
        >
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT.join(",")}
            className="sr-only"
            disabled={loading}
            onChange={(e) => pick(e.target.files?.[0])}
          />
          <span className="grid size-14 place-items-center rounded-2xl border border-line bg-paper text-brass transition group-hover:-translate-y-0.5">
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          {file ? (
            <>
              <p className="mt-5 font-medium">{file.name}</p>
              <p className="mt-1 text-sm text-muted">{formatSize(file.size)} · 點擊可重新選擇</p>
            </>
          ) : (
            <>
              <p className="font-display mt-5 text-lg font-semibold">拖曳合約到這裡，或點擊選擇檔案</p>
              <p className="mt-1.5 text-sm text-muted">PDF、DOCX、TXT，4MB 以內</p>
            </>
          )}
        </label>

        <div className="mt-5 flex flex-col-reverse items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">檔案僅供你本人查看，審查結果會保存到你的帳號。</p>
          <button type="submit" disabled={!file || loading} className={btnPrimary}>
            {loading ? "審查中…" : "開始審查"}
          </button>
        </div>
      </form>

      {loading && (
        <div className="mt-8 rounded-2xl border border-line bg-surface p-6" role="status" aria-live="polite">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">AI 正在審查你的合約</span>
            <span className="font-mono text-muted">{elapsed}s</span>
          </div>
          <div className="mt-4 h-1 overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full rounded-full bg-brass transition-[width] duration-1000 ease-linear"
              style={{ width: `${Math.min(95, 8 + elapsed * 0.9)}%` }}
            />
          </div>
          <ol className="mt-5 grid gap-2 text-sm sm:grid-cols-4">
            {STAGES.map((s, i) => (
              <li
                key={s.label}
                className={`flex items-center gap-2 ${i < stageIndex ? "text-ink-soft" : i === stageIndex ? "font-medium text-ink" : "text-muted/60"}`}
              >
                <span
                  className={`size-1.5 rounded-full ${i < stageIndex ? "bg-ink-soft" : i === stageIndex ? "animate-pulse bg-brass" : "bg-line-strong"}`}
                />
                {s.label}
              </li>
            ))}
          </ol>
        </div>
      )}

      {error && (
        <p className="mt-6 rounded-xl border border-risk-high/20 bg-risk-high-bg px-4 py-3 text-sm text-risk-high">{error}</p>
      )}

      {result && (
        <div className="mt-12">
          <p className="mb-4 text-sm font-medium text-risk-low">✓ 審查完成，已存入審查紀錄</p>
          <ReviewResult contract={result} />
        </div>
      )}
    </div>
  );
}
