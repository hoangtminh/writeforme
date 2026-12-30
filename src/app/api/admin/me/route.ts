import { NextResponse } from "next/server";
import { ADMIN_NO_STORE_HEADERS, isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  const isAdmin = await isAdminAuthenticated();
  return NextResponse.json({ isAdmin }, { headers: ADMIN_NO_STORE_HEADERS });
}
