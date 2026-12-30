import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ADMIN_NO_STORE_HEADERS, isAdminAuthenticated } from "@/lib/auth";
import type {
  AdminQuestion,
  AdminStats,
  CardTheme,
  QuestionVisibility,
} from "@/types/question";

function toAdminQuestion(row: {
  id: string;
  authorName: string;
  content: string;
  visibility: string;
  cardTheme: string;
  answer: string | null;
  answeredAt: Date | null;
  isHidden: boolean;
  createdAt: Date;
  updatedAt: Date;
}): AdminQuestion {
  return {
    id: row.id,
    authorName: row.authorName,
    content: row.content,
    visibility: (row.visibility as QuestionVisibility) || "PUBLIC",
    cardTheme: (row.cardTheme as CardTheme) || "wood",
    answer: row.answer,
    answeredAt: row.answeredAt ? row.answeredAt.toISOString() : null,
    isHidden: row.isHidden,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function GET(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { error: "Yêu cầu quyền quản trị viên." },
      { status: 401, headers: ADMIN_NO_STORE_HEADERS }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const filter = searchParams.get("filter") || "all";
    const search = (searchParams.get("q") || "").trim().toLowerCase();

    const allRows = await prisma.question.findMany({
      orderBy: { createdAt: "desc" },
    });

    const stats: AdminStats = {
      total: allRows.length,
      publicCount: allRows.filter((r) => r.visibility === "PUBLIC").length,
      privateCount: allRows.filter((r) => r.visibility === "PRIVATE").length,
      unansweredCount: allRows.filter((r) => !r.answer).length,
      answeredCount: allRows.filter((r) => Boolean(r.answer)).length,
      hiddenCount: allRows.filter((r) => r.isHidden).length,
    };

    const filtered = allRows.filter((row) => {
      if (filter === "public" && row.visibility !== "PUBLIC") return false;
      if (filter === "private" && row.visibility !== "PRIVATE") return false;
      if (filter === "unanswered" && row.answer) return false;
      if (filter === "answered" && !row.answer) return false;
      if (filter === "hidden" && !row.isHidden) return false;

      if (search) {
        const hay =
          `${row.authorName} ${row.content} ${row.answer || ""}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    return NextResponse.json(
      {
        questions: filtered.map(toAdminQuestion),
        stats,
      },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("GET /api/admin/questions error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách quản trị." },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    );
  }
}
