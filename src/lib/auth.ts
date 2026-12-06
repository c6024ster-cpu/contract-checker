import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";
import { connectDB } from "./mongodb";
import { Session } from "@/models/Session";
import { User } from "@/models/User";

const COOKIE_NAME = "session";
const SESSION_DAYS = 30;

export type CurrentUser = { id: string; email: string };

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

// 登入成功後呼叫：建立 session 並寫入 httpOnly cookie（只能在 Server Action / Route Handler 使用）
export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await connectDB();
  await Session.create({ tokenHash: hashToken(token), userId, expiresAt });

  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true, // 前端 JS 讀不到，降低 XSS 偷 cookie 的風險
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function deleteSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (token) {
    await connectDB();
    await Session.deleteOne({ tokenHash: hashToken(token) });
  }
  cookieStore.delete(COOKIE_NAME);
}

// 讀取目前登入的會員；同一個請求內多次呼叫只會查一次資料庫
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;

  // 下面要用「現在時間」判斷 session 是否過期，告訴 Next.js 這段只能在實際請求時執行
  await connection();

  await connectDB();
  const session = await Session.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  }).lean();
  if (!session) return null;

  const user = await User.findById(session.userId).lean();
  if (!user) return null;

  return { id: user._id.toString(), email: user.email };
});
