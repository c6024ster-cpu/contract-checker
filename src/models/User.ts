import mongoose, { Schema, type InferSchemaType } from "mongoose";

const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // 格式：scrypt$<salt hex>$<hash hex>，永遠不存明文密碼
    passwordHash: { type: String, required: true },
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof UserSchema>;

// 熱重載時先刪掉快取的舊 model，否則新加的欄位會在存檔時被默默丟掉
if (mongoose.models.User) mongoose.deleteModel("User");
export const User = mongoose.model("User", UserSchema);
