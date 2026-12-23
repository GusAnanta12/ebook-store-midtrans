import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "lt_admin_session";
const SECRET = process.env.ADMIN_SESSION_SECRET || "dev-secret-change-me";

export interface AdminSession {
  userId: string;
  email: string;
  name: string;
  role: string;
}

export function hashPassword(password: string): string {
  return crypto
    .createHash("sha256")
    .update(`${password}:${SECRET}`)
    .digest("hex");
}

export function verifyPassword(password: string, storedHash: string): boolean {
  // Mendukung hash sha256 dari helper ini
  const hashed = hashPassword(password);
  return crypto.timingSafeEqual(
    Buffer.from(hashed),
    Buffer.from(storedHash.length === hashed.length ? storedHash : "")
  );
}

export function createSessionToken(payload: AdminSession): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", SECRET)
    .update(data)
    .digest("base64url");
  return `${data}.${signature}`;
}

export function verifySessionToken(token: string): AdminSession | null {
  try {
    const [data, signature] = token.split(".");
    if (!data || !signature) return null;

    const expectedSig = crypto
      .createHmac("sha256", SECRET)
      .update(data)
      .digest("base64url");

    if (signature !== expectedSig) return null;

    const decoded = JSON.parse(
      Buffer.from(data, "base64url").toString("utf-8")
    ) as AdminSession;

    if (decoded.role !== "ADMIN") return null;
    return decoded;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export { COOKIE_NAME };