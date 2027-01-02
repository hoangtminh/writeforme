import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Lock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { hashAccessToken, isValidTokenFormat } from "@/lib/sender-session";
import { TempleBackground } from "@/components/scene/TempleBackground";
import { BlossomCanvas } from "@/components/scene/BlossomCanvas";
import { SecretLetterView } from "@/components/secret/SecretLetterView";
import type { CardTheme, PublicQuestion } from "@/types/question";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mật thư riêng tư",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

interface SecretPageProps {
  params: Promise<{ token: string }>;
}

export default async function SecretLetterPage({ params }: SecretPageProps) {
  const { token } = await params;

  let question: PublicQuestion | null = null;
  if (isValidTokenFormat(token)) {
    const row = await prisma.question.findFirst({
      where: {
        accessTokenHash: hashAccessToken(token),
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

    if (row) {
      question = {
        id: row.id,
        content: row.content,
        cardTheme: (row.cardTheme as CardTheme) || "wood",
        answer: row.answer,
        answeredAt: row.answeredAt ? row.answeredAt.toISOString() : null,
        createdAt: row.createdAt.toISOString(),
        isOwnPrivate: true,
      };
    }
  }

  if (!question) {
    return (
      <div className="relative flex min-h-dvh items-center justify-center px-4 py-8">
        <TempleBackground />
        <BlossomCanvas />

        <main className="relative z-20 w-full max-w-[440px] rounded-3xl border-[2.5px] border-[#1b1424] bg-gradient-to-b from-[#fffdf8] via-[#fff6e0] to-[#ffebc0] p-6 text-center text-[#29150b] shadow-[0_8px_0_#1b1424,0_24px_54px_rgba(6,9,24,0.58)] sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#1b1424] bg-[#4c1d95] text-[#f5f3ff]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display mt-4 text-2xl font-bold text-[#c42318]">
            Không tìm thấy mật thư
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#7a4b2a]">
            Đường dẫn hoặc mã bí mật không chính xác, hoặc mật thư đã bị ẩn/xóa
            bởi chủ trang.
          </p>
          <div className="mt-6">
            <Link
              href="/"
              className="anime-btn-primary inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold text-[#fffdf5]"
            >
              <ArrowLeft className="h-4 w-4 text-[#ffe36e]" />
              <span>Quay lại bảng thiệp</span>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return <SecretLetterView question={question} />;
}
