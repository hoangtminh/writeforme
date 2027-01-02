"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Lock,
  KeyRound,
  Search,
  CheckCircle2,
  Clock,
  ChevronRight,
} from "lucide-react";
import type { PublicQuestion } from "@/types/question";

interface SecretLookupModalProps {
  open: boolean;
  ownPrivateQuestions: PublicQuestion[];
  onClose: () => void;
  onOpenQuestion: (question: PublicQuestion) => void;
}

const THEME_DOT_COLORS: Record<string, string> = {
  wood: "bg-[#e9cca0]",
  mai: "bg-[#fad366]",
  dao: "bg-[#f7b2bc]",
  crimson: "bg-[#c83328]",
};

export function SecretLookupModal({
  open,
  ownPrivateQuestions,
  onClose,
  onOpenQuestion,
}: SecretLookupModalProps) {
  const [tokenInput, setTokenInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = tokenInput.trim();
    if (!trimmed) {
      setErrorMsg("Vui lòng nhập mã hoặc đường dẫn mật thư.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/questions/secret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.question) {
        setErrorMsg(
          data.error || "Không tìm thấy mật thư hoặc mã không hợp lệ."
        );
        setLoading(false);
        return;
      }

      setTokenInput("");
      setLoading(false);
      onClose();
      onOpenQuestion(data.question);
    } catch {
      setErrorMsg("Lỗi kết nối. Vui lòng thử lại.");
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090d1c]/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Mật thư của bạn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[480px] rounded-3xl border-[2.5px] border-[#1b1424] bg-gradient-to-b from-[#fffdf8] via-[#fff6e0] to-[#ffebc0] p-5 text-[#29150b] shadow-[0_8px_0_#1b1424,0_24px_54px_rgba(6,9,24,0.58)] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#1b1424] bg-[#4c1d95] text-[#f5f3ff]">
              <Lock className="h-4 w-4" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#c42318]">
              Mật Thư Riêng Tư
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp mật thư"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#1b1424] bg-[#fff5db] text-[#2b1410] shadow-[0_2px_0_#1b1424] transition hover:bg-[#ffe191]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Approach 1: Saved automatically via HttpOnly Cookie on this browser */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#7a4b2a]">
              Đã gửi từ trình duyệt này ({ownPrivateQuestions.length})
            </p>
            {ownPrivateQuestions.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-[#c99559]/55 bg-[#fffaf0]/80 px-4 py-4 text-center text-xs leading-relaxed text-[#7a4b2a]">
                Chưa có mật thư nào được lưu trên trình duyệt này. Khi bạn gửi
                câu hỏi <strong className="text-[#4c1d95]">Riêng tư</strong>,
                thư sẽ tự động xuất hiện ở đây và trên bảng thiệp của riêng bạn.
              </div>
            ) : (
              <div className="max-h-[210px] space-y-2 overflow-y-auto pr-1">
                {ownPrivateQuestions.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenQuestion(q);
                    }}
                    className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl border-2 border-[#1b1424]/25 bg-[#fffdf7] px-3.5 py-2.5 text-left transition hover:border-[#1b1424] hover:bg-[#fff4d6]"
                  >
                    <span
                      className={`h-3 w-3 shrink-0 rounded-full border border-[#1b1424] ${
                        THEME_DOT_COLORS[q.cardTheme] ?? THEME_DOT_COLORS.wood
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#29150b]">
                        {q.content}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        {q.answer ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0f766e]">
                            <CheckCircle2 className="h-3 w-3" />
                            Đã có hồi đáp
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#b45309]">
                            <Clock className="h-3 w-3" />
                            Đang chờ hồi đáp
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#9c6a43] transition group-hover:translate-x-0.5 group-hover:text-[#1b1424]" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div
            className="h-px w-full bg-gradient-to-r from-transparent via-[#c99559]/50 to-transparent"
            aria-hidden="true"
          />

          {/* Approach 2: Lookup by Secret Link or Code (cross-device / incognito) */}
          <form onSubmit={handleLookup} className="space-y-2.5">
            <label
              htmlFor="secret-token-lookup"
              className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7a4b2a]"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#4c1d95]" />
              <span>Mở bằng link hoặc mã bí mật</span>
            </label>
            <p className="text-xs leading-relaxed text-[#7a4b2a]">
              Dùng khi bạn mở từ thiết bị khác, trình duyệt ẩn danh hoặc đã xóa
              cookie.
            </p>
            <div className="flex gap-2">
              <input
                id="secret-token-lookup"
                type="text"
                maxLength={300}
                value={tokenInput}
                onChange={(e) => {
                  setTokenInput(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Dán link /secret/... hoặc mã bí mật"
                className="min-w-0 flex-1 rounded-xl border-2 border-[#1b1424]/35 bg-[#fffdf7] px-3.5 py-2.5 text-sm font-medium text-[#29150b] placeholder:text-[#9c6a43] focus:border-[#4c1d95] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="anime-btn-gold inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold text-[#2b1410] disabled:opacity-60"
              >
                <Search className="h-3.5 w-3.5" />
                <span>{loading ? "Đang tìm..." : "Mở"}</span>
              </button>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="rounded-xl border border-[#b91c1c] bg-[#fee2e2] px-3 py-2 text-xs font-semibold text-[#991b1b]"
              >
                {errorMsg}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
