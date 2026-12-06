import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import mammoth from "mammoth";
import { ContractReviewSchema, type ContractReview } from "./review-schema";

const client = new Anthropic(); // 自動讀取 ANTHROPIC_API_KEY

export const MODEL = "claude-opus-5-5";

const SYSTEM_PROMPT = `你是一位資深的合約審查律師，熟悉台灣法律實務。
使用者會提供一份合約，請站在「簽約方（上傳者）」的立場審查：
- 找出對簽約方不利、模糊、或可能違法的條款，說明原因並提出具體修改建議
- 列出應有但缺少的重要條款
- 擷取關鍵條件（金額、期限、違約責任、終止條件、管轄法院等）
- 引用條款時盡量附上條號或原文
請一律使用繁體中文回答。若文件看起來不是合約，請在 summary 中說明，並把 overallRisk 設為 low、risks 留空。`;

export class UnsupportedFileError extends Error {}

const SUPPORTED_EXTENSIONS = [".pdf", ".docx", ".txt", ".md"];

export function isSupportedFile(file: File) {
  const name = file.name.toLowerCase();
  return SUPPORTED_EXTENSIONS.some((ext) => name.endsWith(ext));
}

// 把上傳的檔案轉成 Claude 看得懂的內容區塊
async function toContentBlock(
  file: File,
  buffer: Buffer,
): Promise<Anthropic.Beta.BetaContentBlockParam> {
  const name = file.name.toLowerCase();

  if (file.type === "application/pdf" || name.endsWith(".pdf")) {
    return {
      type: "document",
      source: {
        type: "base64",
        media_type: "application/pdf",
        data: buffer.toString("base64"),
      },
      title: file.name,
    };
  }

  if (name.endsWith(".docx")) {
    const { value } = await mammoth.extractRawText({ buffer });
    return { type: "text", text: `<contract filename="${file.name}">\n${value}\n</contract>` };
  }

  if (file.type.startsWith("text/") || name.endsWith(".txt") || name.endsWith(".md")) {
    return {
      type: "text",
      text: `<contract filename="${file.name}">\n${buffer.toString("utf-8")}\n</contract>`,
    };
  }

  throw new UnsupportedFileError("目前只支援 PDF、DOCX、TXT 檔案");
}

export async function analyzeContract(
  file: File,
  buffer: Buffer,
): Promise<{ review: ContractReview; model: string }> {
  const contractBlock = await toContentBlock(file, buffer);

  // 合約可能很長，用串流避免請求逾時；finalMessage() 會等到完整結果
  const message = await client.beta.messages
    .stream({
      model: MODEL,
      max_tokens: 32000,
      system: SYSTEM_PROMPT,
      output_config: {
        effort: "high",
        format: zodOutputFormat(ContractReviewSchema),
      },
      // 若主模型因安全分類拒答，伺服器端自動改用備援模型重試
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      messages: [
        {
          role: "user",
          content: [contractBlock, { type: "text", text: "請審查這份合約。" }],
        },
      ],
    })
    .finalMessage();

  if (message.stop_reason === "refusal") {
    throw new Error("AI 拒絕審查這份文件");
  }
  if (message.stop_reason === "max_tokens") {
    throw new Error("合約內容過長，AI 回覆被截斷，請嘗試拆分檔案");
  }
  if (!message.parsed_output) {
    throw new Error("AI 回傳的格式無法解析");
  }

  return { review: message.parsed_output, model: message.model };
}
