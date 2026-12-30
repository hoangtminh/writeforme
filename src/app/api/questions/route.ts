import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createQuestionSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import type { CardTheme, PublicQuestion } from "@/types/question";

function toPublicQuestion(row: {
  id: string;
  content: string;
  cardTheme: string;
  answer: string | null;
  answeredAt: Date | null;
  createdAt: Date;
}): PublicQuestion {
  return {
    id: row.id,
    content: row.content,
    cardTheme: (row.cardTheme as CardTheme) || "wood",
    answer: row.answer,
    answeredAt: row.answeredAt ? row.answeredAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function GET() {
  try {
    // Strictly return only PUBLIC and non-hidden questions without author names
    const rows = await prisma.question.findMany({
      where: {
        visibility: "PUBLIC",
        isHidden: false,
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        content: true,
        cardTheme: true,
        answer: true,
        answeredAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      questions: rows.map(toPublicQuestion),
    });
  } catch (error) {
    console.error("GET /api/questions error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách thiệp lúc này. Vui lòng thử lại." },
      { status: 500 }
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

    const created = await prisma.question.create({
      data: {
        authorName: parsed.data.authorName,
        content: parsed.data.content,
        visibility: parsed.data.visibility,
        cardTheme: parsed.data.cardTheme,
      },
    });

    if (created.visibility === "PRIVATE") {
      return NextResponse.json(
        {
          ok: true,
          visibility: "PRIVATE",
          message:
            "Mật thư của bạn đã được niêm phong và gửi kín tới chủ trang.",
        },
        { status: 201 }
      );
    }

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
