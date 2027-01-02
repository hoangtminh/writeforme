import React from "react";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { getSenderTokenHashFromCookies } from "@/lib/sender-session";
import { TempleBoardApp } from "@/components/board/TempleBoardApp";
import type {
  AdminQuestion,
  CardTheme,
  PublicQuestion,
  QuestionVisibility,
} from "@/types/question";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [isAdmin, senderTokenHash] = await Promise.all([
    isAdminAuthenticated(),
    getSenderTokenHashFromCookies(),
  ]);

  const visibleRows = await prisma.question.findMany({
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

  const initialPublicQuestions: PublicQuestion[] = visibleRows.map((row) => {
    const q: PublicQuestion = {
      id: row.id,
      content: row.content,
      cardTheme: (row.cardTheme as CardTheme) || "wood",
      answer: row.answer,
      answeredAt: row.answeredAt ? row.answeredAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
    };
    if (row.visibility === "PRIVATE") {
      q.isOwnPrivate = true;
    }
    return q;
  });

  let initialAdminQuestions: AdminQuestion[] = [];
  if (isAdmin) {
    const allRows = await prisma.question.findMany({
      orderBy: { createdAt: "desc" },
    });
    initialAdminQuestions = allRows.map((row) => ({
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
    }));
  }

  return (
    <TempleBoardApp
      initialIsAdmin={isAdmin}
      initialPublicQuestions={initialPublicQuestions}
      initialAdminQuestions={initialAdminQuestions}
    />
  );
}
