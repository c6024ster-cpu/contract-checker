import { getCurrentUser } from "@/lib/auth";
import { findContractForUser } from "@/lib/contracts";

const CONTENT_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain; charset=utf-8",
  md: "text/plain; charset=utf-8",
};

function contentTypeFor(fileName: string) {
  const ext = fileName.toLowerCase().split(".").pop() ?? "";
  return CONTENT_TYPES[ext] ?? "application/octet-stream";
}

// 下載原始合約：先確認是本人的合約，再由伺服器轉送檔案，前端拿不到 Blob 真實網址
export async function GET(_request: Request, ctx: RouteContext<"/api/contracts/[id]/file">) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "請先登入" }, { status: 401 });

  const { id } = await ctx.params;
  const contract = await findContractForUser(id, user.id);
  if (!contract) return Response.json({ error: "找不到這份合約" }, { status: 404 });

  const upstream = await fetch(contract.blobUrl);
  if (!upstream.ok || !upstream.body) {
    return Response.json({ error: "原始檔案讀取失敗" }, { status: 502 });
  }

  return new Response(upstream.body, {
    headers: {
      // 依副檔名決定類型，不信任上傳時瀏覽器給的 type（避免被塞 HTML 造成 XSS）
      "Content-Type": contentTypeFor(contract.fileName),
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(contract.fileName)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
