import { NextResponse } from "next/server";
import {
  ADMIN_NO_STORE_HEADERS,
  getAdminCookieOptions,
  verifySameOrigin,
} from "@/lib/auth";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: "Yêu cầu không hợp lệ." },
      { status: 403, headers: ADMIN_NO_STORE_HEADERS }
    );
  }
  const response = NextResponse.json(
    { ok: true, isAdmin: false },
    { headers: ADMIN_NO_STORE_HEADERS }
  );
  response.cookies.set({
    ...getAdminCookieOptions(0),
    value: "",
  });
  return response;
}
