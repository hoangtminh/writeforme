"use client";

import React, { useEffect, useState } from "react";
import { X, Globe, Lock, Send, CheckCircle2 } from "lucide-react";
import { CARD_THEMES } from "@/lib/validation";
import type {
  CardTheme,
  PublicQuestion,
  QuestionVisibility,
} from "@/types/question";

interface AskQuestionModalProps {
  open: boolean;
  onClose: () => void;
  onPublicCreated: (question: PublicQuestion) => void;
  onPrivateCreated: () => void;
}

export function AskQuestionModal({
  open,
  onClose,
  onPublicCreated,
  onPrivateCreated,
}: AskQuestionModalProps) {
  const [authorName, setAuthorName] = useState("");
  const [content, setContent] = useState("");
  const [visibility, setVisibility] = useState<QuestionVisibility>("PUBLIC");
  const [cardTheme, setCardTheme] = useState<CardTheme>("wood");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [privateSent, setPrivateSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    setPrivateSent(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim().length < 3) {
      setErrorMsg("Vui lòng nhập ít nhất 3 ký tự.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: authorName.trim(),
          content: content.trim(),
          visibility,
          cardTheme,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Không thể gửi câu hỏi.");
        setSubmitting(false);
        return;
      }

      setAuthorName("");
      setContent("");
      setSubmitting(false);

      if (data.visibility === "PRIVATE") {
        setPrivateSent(true);
        onPrivateCreated();
      } else if (data.question) {
        onPublicCreated(data.question);
        onClose();
      }
    } catch {
      setErrorMsg("Lỗi kết nối. Vui lòng thử lại.");
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090d1c]/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Viết thiệp hỏi đáp"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[460px] rounded-3xl border-[2.5px] border-[#1b1424] bg-gradient-to-b from-[#fffdf8] via-[#fff6e0] to-[#ffebc0] p-5 text-[#29150b] shadow-[0_8px_0_#1b1424,0_24px_54px_rgba(6,9,24,0.58)] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-[#c42318]">
            Viết Thiệp
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng khung viết thiệp"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#1b1424] bg-[#fff5db] text-[#2b1410] shadow-[0_2px_0_#1b1424] transition hover:bg-[#ffe191]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {privateSent ? (
          <div className="flex flex-col items-center rounded-2xl border-2 border-[#1b1424] bg-gradient-to-b from-[#ff6b35] to-[#d9261c] px-5 py-7 text-center text-[#fffdf5]">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#1b1424] bg-[#ffd84d] text-[#2b1410]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <p className="font-display mt-3 text-xl font-bold text-[#fffbe6]">
              Đã gửi mật thư riêng tư
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setPrivateSent(false);
                  setVisibility("PUBLIC");
                }}
                className="cursor-pointer rounded-full border-2 border-[#1b1424] bg-[#fff6df] px-4 py-1.5 text-xs font-bold text-[#2b1410] shadow-[0_2px_0_#1b1410] transition hover:bg-[#ffe8a8]"
              >
                Viết thêm
              </button>
              <button
                type="button"
                onClick={onClose}
                className="anime-btn-gold cursor-pointer rounded-full px-5 py-1.5 text-xs font-bold text-[#2b1410]"
              >
                Đóng
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Compact Visibility Toggle */}
            <fieldset>
              <legend className="sr-only">Chế độ câu hỏi</legend>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setVisibility("PUBLIC")}
                  aria-pressed={visibility === "PUBLIC"}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 py-2 text-xs font-bold transition sm:text-sm ${
                    visibility === "PUBLIC"
                      ? "border-[#1b1424] bg-[#ffd96b] text-[#2b1410] shadow-[0_3px_0_#1b1424]"
                      : "border-[#c99559]/50 bg-[#fffaf0] text-[#7a4b2a] hover:border-[#1b1424]"
                  }`}
                >
                  <Globe className="h-3.5 w-3.5 shrink-0" />
                  <span>Công khai</span>
                </button>

                <button
                  type="button"
                  onClick={() => setVisibility("PRIVATE")}
                  aria-pressed={visibility === "PRIVATE"}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 py-2 text-xs font-bold transition sm:text-sm ${
                    visibility === "PRIVATE"
                      ? "border-[#1b1424] bg-[#ffd96b] text-[#2b1410] shadow-[0_3px_0_#1b1424]"
                      : "border-[#c99559]/50 bg-[#fffaf0] text-[#7a4b2a] hover:border-[#1b1424]"
                  }`}
                >
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  <span>Riêng tư</span>
                </button>
              </div>
            </fieldset>

            {/* Visual-Only Mini Envelope Color Swatches */}
            <fieldset>
              <legend className="sr-only">Chọn màu phong thư</legend>
              <div className="grid grid-cols-4 gap-2">
                {CARD_THEMES.map((t) => {
                  const active = cardTheme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setCardTheme(t.id)}
                      aria-label={t.label}
                      aria-pressed={active}
                      title={t.label}
                      className={`flex cursor-pointer items-center justify-center rounded-xl border-2 p-2 transition ${
                        active
                          ? "border-[#1b1424] bg-[#ffe07a] shadow-[0_3px_0_#1b1424]"
                          : "border-[#c99559]/45 bg-[#fffaf0] hover:border-[#1b1424]"
                      }`}
                    >
                      <div
                        className={`plaque-surface-${t.id} relative h-8 w-12 overflow-hidden rounded-md border-[1.8px] border-[#1b1424] shadow-xs`}
                        aria-hidden="true"
                      >
                        <svg
                          viewBox="0 0 64 20"
                          width={48}
                          height={15}
                          className="absolute inset-x-0 top-0 h-3.5 w-full"
                        >
                          <path
                            d="M0 0 L32 16 L64 0"
                            fill="none"
                            stroke="#1b1424"
                            strokeWidth="2.6"
                          />
                        </svg>
                      </div>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Author Name Input (Placeholder only) */}
            <div>
              <label htmlFor="ask-author-name" className="sr-only">
                Tên của bạn
              </label>
              <input
                id="ask-author-name"
                type="text"
                maxLength={40}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Tên của bạn (không bắt buộc)"
                className="w-full rounded-xl border-2 border-[#1b1424]/35 bg-[#fffdf7] px-3.5 py-2.5 text-sm font-medium text-[#29150b] placeholder:text-[#9c6a43] focus:border-[#e03c28] focus:outline-none"
              />
            </div>

            {/* Question Textarea (Placeholder only) */}
            <div className="relative">
              <label htmlFor="ask-question-content" className="sr-only">
                Nội dung câu hỏi
              </label>
              <textarea
                id="ask-question-content"
                rows={4}
                maxLength={600}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Viết câu hỏi của bạn..."
                className="font-hand w-full resize-none rounded-xl border-2 border-[#1b1424]/35 bg-[#fffdf7] px-3.5 py-3 pb-6 text-[16px] leading-relaxed font-semibold text-[#29150b] placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-[#9c6a43] focus:border-[#e03c28] focus:outline-none"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 right-3 text-[11px] font-medium tabular-nums text-[#9c6a43]/75"
              >
                {content.length}/600
              </span>
            </div>

            {errorMsg && (
              <p className="rounded-xl border border-[#b91c1c] bg-[#fee2e2] px-3 py-2 text-xs font-semibold text-[#991b1b]">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="anime-btn-primary flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-[#fffdf5] disabled:opacity-60"
            >
              <Send className="h-4 w-4 text-[#ffe36e]" />
              <span>{submitting ? "Đang gửi..." : "Gửi thiệp"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
