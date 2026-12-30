import { NextResponse } from "next/server";
import {
  ADMIN_NO_STORE_HEADERS,
  createAdminSessionToken,
  getAdminCookieOptions,
  isAuthConfigured,
  verifyAdminPassword,
  verifySameOrigin,
} from "@/lib/auth";
import { adminLoginSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    if (!verifySameOrigin(request)) {
      return NextResponse.json(
        { error: "Yêu cầu không hợp lệ." },
        { status: 403, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    if (!isAuthConfigured()) {
      return NextResponse.json(
        { error: "Hệ thống chưa cấu hình biến môi trường xác thực." },
        { status: 503, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const ip = getClientIp(request);
    const ipRate = checkRateLimit(`admin-login:${ip}`, 8, 10 * 60_000);
    const globalRate = checkRateLimit("admin-login:global", 30, 10 * 60_000);
    if (!ipRate.allowed || !globalRate.allowed) {
      const waitSec = Math.max(ipRate.retryAfterSec, globalRate.retryAfterSec);
      return NextResponse.json(
        {
          error: `Thử đăng nhập quá nhiều lần. Vui lòng thử lại sau ${waitSec} giây.`,
        },
        { status: 429, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Vui lòng nhập mật khẩu." },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    if (!verifyAdminPassword(parsed.data.password)) {
      await new Promise((r) => setTimeout(r, 250));
      return NextResponse.json(
        { error: "Mật khẩu không đúng." },
        { status: 401, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const token = createAdminSessionToken();
    if (!token) {
      return NextResponse.json(
        { error: "Không thể khởi tạo phiên đăng nhập." },
        { status: 503, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const response = NextResponse.json(
      { ok: true, isAdmin: true },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
    response.cookies.set({
      ...getAdminCookieOptions(),
      value: token,
    });
    return response;
  } catch (error) {
    console.error("POST /api/admin/login error:", error);
    return NextResponse.json(
      { error: "Đăng nhập thất bại. Vui lòng thử lại." },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    );
  }
}
