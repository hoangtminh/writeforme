import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createQuestionSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  PRIVATE_NO_STORE_HEADERS,
  generateAccessToken,
  generateSenderToken,
  getSenderCookieOptions,
  getSenderTokenFromCookies,
  getSenderTokenHashFromCookies,
  hashAccessToken,
  hashSenderToken,
} from "@/lib/sender-session";
import type { CardTheme, PublicQuestion } from "@/types/question";

function toPublicQuestion(row: {
  id: string;
  content: string;
  cardTheme: string;
  visibility?: string;
  answer: string | null;
  answeredAt: Date | null;
  createdAt: Date;
}): PublicQuestion {
  const base: PublicQuestion = {
    id: row.id,
    content: row.content,
    cardTheme: (row.cardTheme as CardTheme) || "wood",
    answer: row.answer,
    answeredAt: row.answeredAt ? row.answeredAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
  if (row.visibility === "PRIVATE") {
    base.isOwnPrivate = true;
  }
  return base;
}

export async function GET() {
  try {
    const senderTokenHash = await getSenderTokenHashFromCookies();

    // Return PUBLIC non-hidden questions, plus the current browser's own PRIVATE non-hidden questions
    const rows = await prisma.question.findMany({
      where: senderTokenHash
        ? {
            isHidden: false,
            OR: [
              { visibility: "PUBLIC" },
              { visibility: "PRIVATE", senderTokenHash },
            ],
          }
        : {
            visibility: "PUBLIC",
            isHidden: false,
          },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        content: true,
        cardTheme: true,
        visibility: true,
        answer: true,
        answeredAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        questions: rows.map(toPublicQuestion),
      },
      { headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("GET /api/questions error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách thiệp lúc này. Vui lòng thử lại." },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`create-q:${ip}`, 8, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Bạn đang gửi hơi nhanh. Vui lòng thử lại sau ${rate.retryAfterSec} giây.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = createQuestionSchema.safeParse(body);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message || "Dữ liệu câu hỏi không hợp lệ.";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    if (parsed.data.visibility === "PRIVATE") {
      const existingSenderToken = await getSenderTokenFromCookies();
      const senderToken = existingSenderToken ?? generateSenderToken();
      const senderTokenHash = hashSenderToken(senderToken);
      const accessToken = generateAccessToken();
      const accessTokenHash = hashAccessToken(accessToken);

      const created = await prisma.question.create({
        data: {
          authorName: parsed.data.authorName,
          content: parsed.data.content,
          visibility: "PRIVATE",
          cardTheme: parsed.data.cardTheme,
          senderTokenHash,
          accessTokenHash,
        },
      });

      const response = NextResponse.json(
        {
          ok: true,
          visibility: "PRIVATE",
          message:
            "Mật thư của bạn đã được niêm phong và gửi kín tới chủ trang.",
          question: toPublicQuestion(created),
          accessToken,
          secretPath: `/secret/${accessToken}`,
        },
        { status: 201, headers: PRIVATE_NO_STORE_HEADERS }
      );

      response.cookies.set({
        ...getSenderCookieOptions(),
        value: senderToken,
      });

      return response;
    }

    const created = await prisma.question.create({
      data: {
        authorName: parsed.data.authorName,
        content: parsed.data.content,
        visibility: "PUBLIC",
        cardTheme: parsed.data.cardTheme,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        visibility: "PUBLIC",
        question: toPublicQuestion(created),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/questions error:", error);
    return NextResponse.json(
      { error: "Không thể gửi câu hỏi lúc này. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
