"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Lock,
} from "lucide-react";
import type { CardTheme, PublicQuestion } from "@/types/question";
import { TempleBackground } from "@/components/scene/TempleBackground";
import { BlossomCanvas } from "@/components/scene/BlossomCanvas";
import { EnvelopeCornerCharm } from "@/components/board/EmaPlaque";

interface SecretLetterViewProps {
  question: PublicQuestion;
}

const ACCENT_HEADER: Record<CardTheme, string> = {
  wood: "bg-[#e9cca0] text-[#29150b]",
  mai: "bg-[#fad366] text-[#2e1d0f]",
  dao: "bg-[#f7b2bc] text-[#36151f]",
  crimson: "bg-[#b5251d] text-[#fff8ea]",
};

export function SecretLetterView({ question }: SecretLetterViewProps) {
  const [copied, setCopied] = useState(false);
  const theme: CardTheme = question.cardTheme || "wood";

  const handleCopyCurrentLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-8">
      <TempleBackground />
      <BlossomCanvas />

      <main className="relative z-20 w-full max-w-[640px] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#16111f] bg-[#fff5db] px-4 py-2 text-xs font-bold text-[#2b1410] shadow-[0_3px_0_#16111f] transition hover:bg-[#ffe191]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#c42318]" />
            <span>Quay lại bảng thiệp</span>
          </Link>

          <button
            type="button"
            onClick={handleCopyCurrentLink}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#16111f] bg-[#ffd05b] px-4 py-2 text-xs font-bold text-[#2b1410] shadow-[0_3px_0_#16111f] transition hover:bg-[#ffe38a]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#14532d]" />
                <span>Đã sao chép link</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Sao chép link mật thư</span>
              </>
            )}
          </button>
        </div>

        <article className="overflow-hidden rounded-3xl border-[2.5px] border-[#1b1424] bg-gradient-to-b from-[#fffdf8] via-[#fff7e4] to-[#ffedc4] text-[#29150b] shadow-[0_8px_0_#1b1424,0_24px_54px_rgba(6,9,24,0.62)]">
          <div
            className={`flex flex-wrap items-center justify-between gap-2 border-b-[2.5px] border-[#1b1424] px-6 py-3.5 ${ACCENT_HEADER[theme]}`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-[#1b1424] bg-[#4c1d95] px-2.5 py-0.5 text-[11px] font-bold text-[#f5f3ff]">
                <Lock className="h-3 w-3" />
                Mật thư riêng tư
              </span>
              {question.answer ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#1b1424] bg-[#0f766e] px-2.5 py-0.5 text-[11px] font-bold text-[#f0fdfa]">
                  <CheckCircle2 className="h-3 w-3" />
                  Đã có hồi đáp
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#1b1424] bg-[#f59e0b] px-2.5 py-0.5 text-[11px] font-bold text-[#2b1006]">
                  <Clock className="h-3 w-3" />
                  Chờ chủ trang hồi đáp
                </span>
              )}
            </div>

            <EnvelopeCornerCharm theme={theme} />
          </div>

          <div className="px-6 py-6 sm:px-8 sm:py-8">
            <p className="font-hand whitespace-pre-wrap text-[19px] leading-[1.7] font-semibold text-[#26140c] sm:text-[21px]">
              {question.content}
            </p>

            <div
              className="my-5 h-px w-full bg-gradient-to-r from-transparent via-[#b8864b]/55 to-transparent"
              aria-hidden="true"
            />

            {question.answer ? (
              <div className="rounded-2xl border border-[#d6ae70]/60 bg-[#fffbf2]/90 px-5 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9c5221]">
                  Hồi đáp từ chủ trang
                </p>
                <p className="whitespace-pre-wrap text-[16px] leading-[1.75] text-[#2a160c] sm:text-[17.5px]">
                  {question.answer}
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#c99559]/65 bg-[#fffaf0]/80 px-5 py-4 text-sm leading-relaxed text-[#7a4b2a]">
                Chủ trang chưa hồi đáp mật thư này. Hãy giữ lại đường dẫn này và
                quay lại sau để đọc câu trả lời nhé.
              </div>
            )}
          </div>
        </article>
      </main>
    </div>
  );
}
