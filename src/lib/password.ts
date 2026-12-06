import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

const KEY_LENGTH = 64;

// 密碼雜湊：每個密碼用不同的隨機 salt，相同密碼也會得到不同結果
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, KEY_LENGTH);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algo, saltHex, hashHex] = stored.split("$");
  if (algo !== "scrypt" || !saltHex || !hashHex) return false;

  const expected = Buffer.from(hashHex, "hex");
  const actual = await scryptAsync(password, Buffer.from(saltHex, "hex"), expected.length);
  // 固定時間比對，避免從回應時間猜出密碼
  return timingSafeEqual(actual, expected);
}

// 帳號不存在時也跑一次雜湊，讓「帳號不存在」和「密碼錯誤」花的時間差不多
const DUMMY_HASH = hashPassword("dummy-password-for-timing");
export async function fakeVerify(password: string) {
  await verifyPassword(password, await DUMMY_HASH);
}
