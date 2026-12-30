import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_NO_STORE_HEADERS,
  isAdminAuthenticated,
  verifySameOrigin,
} from "@/lib/auth";
import { updateQuestionSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: "Yêu cầu không hợp lệ." },
      { status: 403, headers: ADMIN_NO_STORE_HEADERS }
    );
  }

  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { error: "Yêu cầu quyền quản trị viên." },
      { status: 401, headers: ADMIN_NO_STORE_HEADERS }
    );
  }

  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = updateQuestionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Dữ liệu cập nhật không hợp lệ.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.question.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Không tìm thấy câu hỏi." },
        { status: 404 }
      );
    }

    const updateData: {
      answer?: string | null;
      answeredAt?: Date | null;
      isHidden?: boolean;
    } = {};

    if (parsed.data.answer !== undefined) {
      const cleaned =
        parsed.data.answer && parsed.data.answer.length > 0
          ? parsed.data.answer
          : null;
      updateData.answer = cleaned;
      updateData.answeredAt = cleaned ? new Date() : null;
    }

    if (parsed.data.isHidden !== undefined) {
      updateData.isHidden = parsed.data.isHidden;
    }

    const updated = await prisma.question.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(
      {
        question: {
          id: updated.id,
          authorName: updated.authorName,
          content: updated.content,
          visibility: updated.visibility,
          cardTheme: updated.cardTheme,
          answer: updated.answer,
          answeredAt: updated.answeredAt
            ? updated.answeredAt.toISOString()
            : null,
          isHidden: updated.isHidden,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        },
      },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("PATCH /api/admin/questions/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật câu hỏi." },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: "Yêu cầu không hợp lệ." },
      { status: 403, headers: ADMIN_NO_STORE_HEADERS }
    );
  }

  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { error: "Yêu cầu quyền quản trị viên." },
      { status: 401, headers: ADMIN_NO_STORE_HEADERS }
    );
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.question.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Không tìm thấy câu hỏi." },
        { status: 404, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    await prisma.question.delete({ where: { id } });
    return NextResponse.json(
      { ok: true, id },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("DELETE /api/admin/questions/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa câu hỏi." },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    );
  }
}
