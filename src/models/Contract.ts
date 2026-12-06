import mongoose, { Schema, type InferSchemaType } from "mongoose";

const RiskSchema = new Schema(
  {
    title: String,
    clause: String,
    severity: { type: String, enum: ["low", "medium", "high"] },
    explanation: String,
    suggestion: String,
  },
  { _id: false },
);

const ContractSchema = new Schema(
  {
    // 上傳的會員；只有本人看得到自己的合約
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },

    // 檔案資訊（存在 Vercel Blob）
    fileName: { type: String, required: true },
    fileType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    blobUrl: { type: String, required: true },
    blobPathname: { type: String, required: true },

    // AI 審查結果
    review: {
      contractType: String,
      summary: String,
      parties: [String],
      overallRisk: { type: String, enum: ["low", "medium", "high"] },
      riskScore: Number,
      risks: [RiskSchema],
      missingClauses: [String],
      keyTerms: [{ _id: false, term: String, value: String }],
    },
    aiModel: String, // 實際產生結果的 Claude 模型
  },
  { timestamps: true },
);

export type ContractDoc = InferSchemaType<typeof ContractSchema>;

// 熱重載時先刪掉快取的舊 model，否則新加的欄位會在存檔時被默默丟掉
if (mongoose.models.Contract) mongoose.deleteModel("Contract");
export const Contract = mongoose.model("Contract", ContractSchema);
