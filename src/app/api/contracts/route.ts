import Anthropic from "@anthropic-ai/sdk";
import { put } from "@vercel/blob";
import {
  analyzeContract,
  isSupportedFile,
  UnsupportedFileError,
} from "@/lib/analyze-contract";
import { getCurrentUser } from "@/lib/auth";
import { listContractsForUser, toContractView } from "@/lib/contracts";
import { connectDB } from "@/lib/mongodb";
import { Contract } from "@/models/Contract";

// AI 審查可能要一兩分鐘，放寬 Vercel 函式執行時間上限
export const maxDuration = 300;

// Vercel 函式的請求大小上限約 4.5MB
const MAX_FILE_SIZE = 4 * 1024 * 1024;

// 上傳合約 → 存到 Vercel Blob → Claude 審查 → 寫入 MongoDB
const REQUIRED_ENV = ["ANTHROPIC_API_KEY", "BLOB_READ_WRITE_TOKEN", "MONGODB_URI"];

const UNAUTHORIZED = () => Response.json({ error: "請先登入" }, { status: 401 });

export async function POST(request: Request) {
  const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`缺少環境變數：${missing.join(", ")}（請檢查 .env.local 是否已存檔）`);
    return Response.json(
      { error: `伺服器缺少環境變數：${missing.join(", ")}` },
      { status: 500 },
    );
  }

  const user = await getCurrentUser();
  if (!user) return UNAUTHORIZED();

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "請選擇要上傳的合約檔案" }, { status: 400 });
  }
  if (file.size > MAX_FILE_SIZE) {
    return Response.json({ error: "檔案不能超過 4MB" }, { status: 413 });
  }
  if (!isSupportedFile(file)) {
    return Response.json({ error: "目前只支援 PDF、DOCX、TXT 檔案" }, { status: 415 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    // 上傳 Blob 和 AI 審查同時進行，節省時間
    const [blob, { review, model }] = await Promise.all([
      put(`contracts/${user.id}/${file.name}`, buffer, {
        access: "public",
        addRandomSuffix: true,
        contentType: file.type || undefined,
      }),
      analyzeContract(file, buffer),
    ]);

    await connectDB();
    const doc = await Contract.create({
      userId: user.id,
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      blobUrl: blob.url,
      blobPathname: blob.pathname,
      review,
      aiModel: model,
    });

    return Response.json(toContractView(doc.toObject()), { status: 201 });
  } catch (error) {
    if (error instanceof UnsupportedFileError) {
      return Response.json({ error: error.message }, { status: 415 });
    }
    if (error instanceof Anthropic.RateLimitError) {
      return Response.json({ error: "AI 服務忙碌中，請稍後再試" }, { status: 429 });
    }
    if (error instanceof Anthropic.APIError) {
      console.error("Anthropic API error", error.status, error.message);
      return Response.json({ error: "AI 審查失敗" }, { status: 502 });
    }
    console.error(error);
    const message = error instanceof Error ? error.message : "伺服器錯誤";
    return Response.json({ error: message }, { status: 500 });
  }
}

// 取得目前會員最近的審查紀錄
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return UNAUTHORIZED();
  return Response.json(await listContractsForUser(user.id, 20));
}
