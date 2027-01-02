import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { secretLookupSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  PRIVATE_NO_STORE_HEADERS,
  extractAccessTokenFromInput,
  hashAccessToken,
} from "@/lib/sender-session";
import type { CardTheme, PublicQuestion } from "@/types/question";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`secret-lookup:${ip}`, 15, 5 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Bạn đang tra cứu hơi nhanh. Vui lòng thử lại sau ${rate.retryAfterSec} giây.`,
        },
        { status: 429, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = secretLookupSchema.safeParse(body);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message || "Mã mật thư không hợp lệ.";
      return NextResponse.json(
        { error: message },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const rawToken = extractAccessTokenFromInput(parsed.data.token);
    if (!rawToken) {
      return NextResponse.json(
        { error: "Không tìm thấy mật thư hoặc mã không hợp lệ." },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const row = await prisma.question.findFirst({
      where: {
        accessTokenHash: hashAccessToken(rawToken),
        visibility: "PRIVATE",
        isHidden: false,
      },
      select: {
        id: true,
        content: true,
        cardTheme: true,
        answer: true,
        answeredAt: true,
        createdAt: true,
      },
    });

    if (!row) {
      return NextResponse.json(
        { error: "Không tìm thấy mật thư hoặc mã không hợp lệ." },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const question: PublicQuestion = {
      id: row.id,
      content: row.content,
      cardTheme: (row.cardTheme as CardTheme) || "wood",
      answer: row.answer,
      answeredAt: row.answeredAt ? row.answeredAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
      isOwnPrivate: true,
    };

    return NextResponse.json(
      { question },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("POST /api/questions/secret error:", error);
    return NextResponse.json(
      { error: "Không thể tra cứu mật thư lúc này. Vui lòng thử lại." },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
