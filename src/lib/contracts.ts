import { isValidObjectId } from "mongoose";
import { connectDB } from "./mongodb";
import type { ContractReview } from "./review-schema";
import { Contract } from "@/models/Contract";

// 傳給前端的合約資料：不含 blobUrl，原始檔一律經過 /api/contracts/[id]/file 做權限檢查
export type ContractView = {
  id: string;
  fileName: string;
  createdAt: string;
  review: ContractReview;
};

type ContractLike = {
  _id: { toString(): string };
  fileName: string;
  createdAt?: Date | string;
  review?: unknown;
};

export function toContractView(doc: ContractLike): ContractView {
  return {
    id: doc._id.toString(),
    fileName: doc.fileName,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
    review: JSON.parse(JSON.stringify(doc.review)) as ContractReview,
  };
}

// 以下查詢一律帶 userId 條件，確保會員只能拿到自己的資料

export async function listContractsForUser(userId: string, limit = 50) {
  await connectDB();
  const docs = await Contract.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select("fileName createdAt review")
    .lean();
  return docs.map(toContractView);
}

export async function findContractForUser(id: string, userId: string) {
  if (!isValidObjectId(id)) return null;
  await connectDB();
  return Contract.findOne({ _id: id, userId }).lean();
}
