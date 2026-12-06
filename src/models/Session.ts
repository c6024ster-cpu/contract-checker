import mongoose, { Schema, type InferSchemaType } from "mongoose";

const SessionSchema = new Schema({
  // 只存 token 的 SHA-256，資料庫外洩也無法拿來冒充登入
  tokenHash: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  // TTL 索引：到期後 MongoDB 會自動刪除這筆 session
  expiresAt: { type: Date, required: true, expires: 0 },
});

export type SessionDoc = InferSchemaType<typeof SessionSchema>;

// 熱重載時先刪掉快取的舊 model，否則新加的欄位會在存檔時被默默丟掉
if (mongoose.models.Session) mongoose.deleteModel("Session");
export const Session = mongoose.model("Session", SessionSchema);
