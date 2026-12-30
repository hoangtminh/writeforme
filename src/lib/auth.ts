import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "yeq_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export const ADMIN_NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
} as const;

const IS_PROD = process.env.NODE_ENV === "production";

function getAdminPassword(): string | null {
  const configured = process.env.ADMIN_PASSWORD;
  return configured && configured.length > 0 ? configured : null;
}

function getSessionSecret(): string | null {
  const configured = process.env.SESSION_SECRET;
  return configured && configured.length >= 16 ? configured : null;
}

export function isAuthConfigured(): boolean {
  return Boolean(getAdminPassword() && getSessionSecret());
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function verifyAdminPassword(input: string): boolean {
  const expected = getAdminPassword();
  if (!expected) return false;
  const a = sha256Buffer(input);
  const b = sha256Buffer(expected);
  return crypto.timingSafeEqual(a, b);
}

function signPayload(payload: string): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  return crypto
    .createHmac("sha256", secret)
    .update(payload, "utf8")
    .digest("hex");
}

export function createAdminSessionToken(): string | null {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = `admin.${expiresAt}.${nonce}`;
  const sig = signPayload(payload);
  if (!sig) return null;
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(
  token: string | undefined | null
): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 4) return false;

  const [role, expStr, nonce, providedSig] = parts;
  if (role !== "admin" || !nonce || !/^[a-f0-9]{64}$/i.test(providedSig)) {
    return false;
  }

  const expiresAt = Number(expStr);
  const now = Date.now();
  if (
    !Number.isFinite(expiresAt) ||
    now > expiresAt ||
    expiresAt > now + SESSION_TTL_MS + 60_000
  ) {
    return false;
  }

  const payload = `${role}.${expStr}.${nonce}`;
  const expectedSig = signPayload(payload);
  if (!expectedSig) return false;

  try {
    return crypto.timingSafeEqual(
      Buffer.from(providedSig, "hex"),
      Buffer.from(expectedSig, "hex")
    );
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export function verifySameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function getAdminCookieOptions(maxAgeSeconds = SESSION_TTL_MS / 1000) {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: IS_PROD,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
