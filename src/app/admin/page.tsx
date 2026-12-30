import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import type {
  AdminQuestion,
  CardTheme,
  QuestionVisibility,
} from "@/types/question";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quản trị",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const isAdmin = await isAdminAuthenticated();
  let initialQuestions: AdminQuestion[] = [];

  if (isAdmin) {
    const rows = await prisma.question.findMany({
      orderBy: { createdAt: "desc" },
    });
    initialQuestions = rows.map((row) => ({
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
    <AdminDashboard
      initialIsAdmin={isAdmin}
      initialQuestions={initialQuestions}
    />
  );
}
