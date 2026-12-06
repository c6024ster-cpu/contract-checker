import { z } from "zod";

// AI 審查結果的格式（前後端、資料庫共用）
export const ContractReviewSchema = z.object({
  contractType: z.string().describe("合約類型，例如：租賃合約、勞動契約、NDA"),
  summary: z.string().describe("合約重點摘要，3 到 5 句"),
  parties: z.array(z.string()).describe("合約當事人"),
  overallRisk: z.enum(["low", "medium", "high"]).describe("整體風險等級"),
  riskScore: z.number().int().describe("風險分數，0（安全）到 100（極高風險）"),
  risks: z
    .array(
      z.object({
        title: z.string().describe("風險標題"),
        clause: z.string().describe("相關條款原文或條號"),
        severity: z.enum(["low", "medium", "high"]),
        explanation: z.string().describe("為什麼這是風險"),
        suggestion: z.string().describe("建議的修改方式或談判方向"),
      }),
    )
    .describe("發現的風險條款"),
  missingClauses: z.array(z.string()).describe("建議補充但合約中缺少的條款"),
  keyTerms: z
    .array(z.object({ term: z.string(), value: z.string() }))
    .describe("關鍵條件，例如：金額、期限、違約金、管轄法院"),
});

export type ContractReview = z.infer<typeof ContractReviewSchema>;
