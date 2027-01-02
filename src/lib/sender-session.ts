import crypto from "crypto";
import { cookies } from "next/headers";

export const SENDER_COOKIE_NAME = "yeq_sender_session";
const SENDER_COOKIE_TTL_SECONDS = 180 * 24 * 60 * 60; // 180 days
const IS_PROD = process.env.NODE_ENV === "production";

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{24,128}$/;

export const PRIVATE_NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Vary: "Cookie",
} as const;

export function isValidTokenFormat(
  value: string | undefined | null
): boolean {
  return typeof value === "string" && TOKEN_PATTERN.test(value);
}

export function generateSenderToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function generateAccessToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}

export function hashSenderToken(token: string): string {
  return crypto
    .createHash("sha256")
    .update(`yeq:sender:${token}`, "utf8")
    .digest("hex");
}

export function hashAccessToken(token: string): string {
  return crypto
    .createHash("sha256")
    .update(`yeq:access:${token}`, "utf8")
    .digest("hex");
}

/**
 * Extracts a raw secret access token from user input, accepting:
 * - raw token string
 * - relative path like /secret/<token>
 * - full URL like https://example.com/secret/<token>
 */
export function extractAccessTokenFromInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (isValidTokenFormat(trimmed)) {
    return trimmed;
  }

  try {
    const url = trimmed.startsWith("http://") || trimmed.startsWith("https://")
      ? new URL(trimmed)
      : new URL(trimmed, "https://placeholder.local");
    const match = url.pathname.match(/\/secret\/([A-Za-z0-9_-]{24,128})\/?$/);
    if (match && isValidTokenFormat(match[1])) {
      return match[1];
    }
  } catch {
    // Ignore malformed URL
  }

  return null;
}

export async function getSenderTokenFromCookies(): Promise<string | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SENDER_COOKIE_NAME)?.value;
  return raw && isValidTokenFormat(raw) ? raw : null;
}

export async function getSenderTokenHashFromCookies(): Promise<string | null> {
  const token = await getSenderTokenFromCookies();
  return token ? hashSenderToken(token) : null;
}

export function getSenderCookieOptions() {
  return {
    name: SENDER_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: IS_PROD,
    path: "/",
    maxAge: SENDER_COOKIE_TTL_SECONDS,
  };
}
