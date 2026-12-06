"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, deleteSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { fakeVerify, hashPassword, verifyPassword } from "@/lib/password";
import { User } from "@/models/User";

export type AuthState = { error?: string; email?: string } | undefined;

const CredentialsSchema = z.object({
  email: z.email("請輸入有效的 Email").trim().toLowerCase(),
  password: z.string().min(8, "密碼至少需要 8 個字元").max(128, "密碼不能超過 128 個字元"),
});

function parseCredentials(formData: FormData) {
  return CredentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
}

export async function signup(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = parseCredentials(formData);
  const email = String(formData.get("email") ?? "");
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, email };
  }

  await connectDB();
  const exists = await User.exists({ email: parsed.data.email });
  if (exists) {
    return { error: "這個 Email 已經註冊過了", email };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  let user;
  try {
    user = await User.create({ email: parsed.data.email, passwordHash });
  } catch (err) {
    // 兩個請求同時註冊同一個 Email 時，唯一索引會擋下第二個
    if ((err as { code?: number }).code === 11000) {
      return { error: "這個 Email 已經註冊過了", email };
    }
    throw err;
  }

  await createSession(user._id.toString());
  redirect("/dashboard");
}

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = parseCredentials(formData);
  const email = String(formData.get("email") ?? "");
  if (!parsed.success) {
    return { error: "Email 或密碼錯誤", email };
  }

  await connectDB();
  const user = await User.findOne({ email: parsed.data.email });
  if (!user) {
    await fakeVerify(parsed.data.password);
    return { error: "Email 或密碼錯誤", email };
  }
  if (!(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return { error: "Email 或密碼錯誤", email };
  }

  await createSession(user._id.toString());
  redirect("/dashboard");
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
