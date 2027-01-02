"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  X,
  Eye,
  EyeOff,
  Trash2,
  Send,
  Lock,
  Globe,
  CheckCircle2,
  Clock,
  Sparkles,
} from "lucide-react";
import type { AdminQuestion, CardTheme, PublicQuestion } from "@/types/question";
import { EnvelopeCornerCharm } from "@/components/board/EmaPlaque";

type AnyQuestion = PublicQuestion | AdminQuestion;

const CLOSE_ANIMATION_MS = 1150;

function isAdminQuestion(q: AnyQuestion): q is AdminQuestion {
  return "visibility" in q;
}

const ENVELOPE_PALETTE: Record<
  CardTheme,
  {
    flapFill: string;
    pocketFill: string;
    liningColor: string;
    sealClasses: string;
  }
> = {
  wood: {
    flapFill: "#e9cca0",
    pocketFill: "#e1bc83",
    liningColor: "#4a2417",
    sealClasses: "bg-[#e03c28] text-[#fff6d6]",
  },
  mai: {
    flapFill: "#fad366",
    pocketFill: "#f1bf41",
    liningColor: "#572611",
    sealClasses: "bg-[#e03c28] text-[#fff6d6]",
  },
  dao: {
    flapFill: "#f7b2bc",
    pocketFill: "#ef9ba8",
    liningColor: "#521a2a",
    sealClasses: "bg-[#e03c28] text-[#fff6d6]",
  },
  crimson: {
    flapFill: "#b5251d",
    pocketFill: "#9d1c16",
    liningColor: "#360e12",
    sealClasses: "bg-[#ffd84d] text-[#4d180f]",
  },
};

interface PlaqueDetailModalProps {
  question: AnyQuestion | null;
  isAdmin: boolean;
  onClose: () => void;
  onAdminUpdated: (updated: AdminQuestion) => void;
  onAdminDeleted: (id: string) => void;
}

export function PlaqueDetailModal({
  question,
  isAdmin,
  onClose,
  onAdminUpdated,
  onAdminDeleted,
}: PlaqueDetailModalProps) {
  const [activeQuestion, setActiveQuestion] = useState<AnyQuestion | null>(
    question
  );
  const [isClosing, setIsClosing] = useState(false);

  const [answerDraft, setAnswerDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const closeTimerRef = useRef<number | null>(null);
  const isClosingRef = useRef(false);
  const prevPropIdRef = useRef<string | null>(question?.id ?? null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const triggerCloseSequence = useCallback(
    (notifyParent: boolean) => {
      if (isClosingRef.current) return;

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReducedMotion) {
        clearCloseTimer();
        isClosingRef.current = false;
        prevPropIdRef.current = null;
        setIsClosing(false);
        setActiveQuestion(null);
        if (notifyParent) onClose();
        return;
      }

      isClosingRef.current = true;
      setIsClosing(true);
      clearCloseTimer();
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        isClosingRef.current = false;
        prevPropIdRef.current = null;
        setIsClosing(false);
        setActiveQuestion(null);
        if (notifyParent) onClose();
      }, CLOSE_ANIMATION_MS);
    },
    [clearCloseTimer, onClose]
  );

  useEffect(() => {
    const nextId = question?.id ?? null;
    if (question) {
      const isNewOpen = prevPropIdRef.current !== nextId;
      prevPropIdRef.current = nextId;
      if (isNewOpen) {
        clearCloseTimer();
        isClosingRef.current = false;
        setIsClosing(false);
      }
      setActiveQuestion(question);
    } else if (prevPropIdRef.current !== null && !isClosingRef.current) {
      prevPropIdRef.current = null;
      triggerCloseSequence(false);
    }
  }, [question, clearCloseTimer, triggerCloseSequence]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  const activeId = activeQuestion?.id ?? null;
  const activeAnswer = activeQuestion?.answer ?? "";

  useEffect(() => {
    setConfirmDelete(false);
    setErrorMsg(null);
    setSavedNotice(null);
  }, [activeId]);

  useEffect(() => {
    if (activeId) {
      setAnswerDraft(activeAnswer);
    }
  }, [activeId, activeAnswer]);

  useEffect(() => {
    if (!activeQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") triggerCloseSequence(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeQuestion, triggerCloseSequence]);

  if (!activeQuestion) return null;

  const theme: CardTheme = activeQuestion.cardTheme || "wood";
  const surfaceClass = `plaque-surface-${theme}`;
  const palette = ENVELOPE_PALETTE[theme];
  const adminMeta =
    isAdmin && isAdminQuestion(activeQuestion) ? activeQuestion : null;
  const isOwnPrivate = !adminMeta && Boolean(activeQuestion.isOwnPrivate);

  const handleSaveAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setSavedNotice(null);
    try {
      const res = await fetch(`/api/admin/questions/${activeQuestion.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer: answerDraft.trim() || null }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Không thể lưu câu trả lời.");
      } else {
        onAdminUpdated(data.question);
        setSavedNotice("Đã lưu lời hồi đáp thành công.");
      }
    } catch {
      setErrorMsg("Lỗi kết nối. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleHidden = async () => {
    if (!adminMeta) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/questions/${activeQuestion.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isHidden: !adminMeta.isHidden }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Không thể cập nhật trạng thái ẩn/hiện.");
      } else {
        onAdminUpdated(data.question);
      }
    } catch {
      setErrorMsg("Lỗi kết nối. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/questions/${activeQuestion.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErrorMsg(data.error || "Không thể xóa câu hỏi.");
        setSaving(false);
        return;
      }
      onAdminDeleted(activeQuestion.id);
      clearCloseTimer();
      setIsClosing(false);
      setActiveQuestion(null);
      onClose();
    } catch {
      setErrorMsg("Lỗi kết nối. Vui lòng thử lại.");
      setSaving(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#090d1c]/75 p-3 backdrop-blur-sm sm:p-5 ${
        isClosing
          ? "animate-backdrop-close pointer-events-none"
          : "animate-backdrop-open"
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Chi tiết phong thư hỏi đáp"
      onClick={() => triggerCloseSequence(true)}
    >
      <div
        key={activeQuestion.id}
        className="envelope-stage relative w-full max-w-[680px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`relative w-full ${
            isClosing ? "animate-envelope-close-lift" : "animate-envelope-lift"
          }`}
        >
          {/* Minimal Close Button floating cleanly above top-right corner */}
          <div
            className={`mb-2.5 flex items-center justify-end transition-opacity duration-200 ${
              isClosing ? "opacity-0" : "opacity-100"
            }`}
          >
            <button
              type="button"
              onClick={() => triggerCloseSequence(true)}
              aria-label="Đóng chi tiết thiệp"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-[#1b1424] bg-[#fff5db] text-[#2b1410] shadow-[0_3px_0_#1b1424,0_8px_18px_rgba(6,9,24,0.45)] transition hover:scale-105 hover:bg-[#ffe49e]"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* 2.5D Z-Sandwiched Envelope + Emerging Single-Page Letter */}
          <div className="relative w-full">
            {/* Envelope Back Wall (Z-10) */}
            <div
              className={`${surfaceClass} pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[240px] overflow-hidden rounded-2xl border-[2.5px] border-[#1b1424] shadow-[0_8px_0_#16111f,0_26px_54px_rgba(6,9,24,0.65)] sm:h-[290px]`}
              aria-hidden="true"
            >
              <div
                className="absolute inset-x-0 top-0 h-12 opacity-95"
                style={{
                  background: `linear-gradient(180deg, ${palette.liningColor} 0%, transparent 100%)`,
                }}
              />
            </div>

            {/* Closed Front Body Shield (covers tucked letter while closed or closing) */}
            <div
              className={`${surfaceClass} pointer-events-none absolute inset-x-0 bottom-0 h-[240px] overflow-hidden rounded-2xl border-[2.5px] border-[#1b1424] sm:h-[290px] ${
                isClosing
                  ? "animate-envelope-close-shield"
                  : "animate-envelope-shield"
              }`}
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 680 290"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
              >
                <path
                  d="M0 290 L265 148 M680 290 L415 148"
                  stroke="#1b1424"
                  strokeOpacity="0.22"
                  strokeWidth="2.5"
                  fill="none"
                />
              </svg>
            </div>

            {/* 3D Top Triangular Flap + Wax Seal */}
            <div
              className={`pointer-events-none absolute inset-x-0 bottom-[120px] h-[120px] sm:bottom-[140px] sm:h-[150px] ${
                isClosing
                  ? "animate-envelope-close-flap"
                  : "animate-envelope-flap"
              }`}
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 680 150"
                preserveAspectRatio="none"
                className="h-full w-full overflow-visible drop-shadow-[0_6px_12px_rgba(12,10,24,0.28)]"
              >
                <path
                  d="M2 2 L340 142 L678 2 Z"
                  fill={palette.flapFill}
                  stroke="#1b1424"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M32 8 L340 128 L648 8"
                  fill="none"
                  stroke="#ffffff"
                  strokeOpacity="0.34"
                  strokeWidth="1.6"
                />
              </svg>

              {/* Wax Seal Motif (No text) */}
              <div
                className={`absolute left-1/2 top-[94%] flex h-10 w-10 items-center justify-center rounded-full border-[2.5px] border-[#1b1424] shadow-[0_3px_0_#1b1424] sm:h-11 sm:w-11 ${
                  palette.sealClasses
                } ${
                  isClosing
                    ? "animate-envelope-close-seal"
                    : "animate-envelope-seal"
                }`}
              >
                <Sparkles className="h-4.5 w-4.5" />
              </div>

              {/* Tiny Sparkle Burst on Seal Opening */}
              {!isClosing && (
                <div className="animate-envelope-sparkle absolute left-1/2 top-[94%] text-[#ffd84d]">
                  <Sparkles className="h-11 w-11" />
                </div>
              )}
            </div>

            {/* EMERGING SINGLE-PAGE WASHI LETTER (Z-20) */}
            <div
              className={`relative z-20 mx-3 flex max-h-[calc(100dvh-90px)] min-h-[380px] flex-col overflow-hidden rounded-2xl border-[2.5px] border-[#1b1424] bg-gradient-to-b from-[#fffdf8] via-[#fff7e4] to-[#ffedc4] text-[#29150b] shadow-[0_14px_34px_rgba(8,10,24,0.36)] sm:mx-5 sm:min-h-[450px] ${
                isClosing
                  ? "animate-envelope-close-letter"
                  : "animate-envelope-letter"
              }`}
            >
              <div
                className={`flex-1 overflow-y-auto px-6 pb-5 pt-6 sm:px-9 sm:pb-6 sm:pt-8 ${
                  isClosing
                    ? "animate-envelope-close-text"
                    : "animate-envelope-text"
                }`}
              >
                {/* Admin-only Status Labels (hidden completely from public visitors) */}
                {adminMeta && (
                  <div className="mb-4 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[#efe0c4] px-2.5 py-0.5 text-[11px] font-bold text-[#4e2a12]">
                      {adminMeta.authorName}
                    </span>
                    {adminMeta.visibility === "PRIVATE" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#4c1d95] px-2.5 py-0.5 text-[11px] font-semibold text-[#f5f3ff]">
                        <Lock className="h-3 w-3" />
                        Riêng tư
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#14532d] px-2.5 py-0.5 text-[11px] font-semibold text-[#ecfdf5]">
                        <Globe className="h-3 w-3" />
                        Công khai
                      </span>
                    )}
                    {adminMeta.answer ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#0f766e] px-2.5 py-0.5 text-[11px] font-semibold text-[#f0fdfa]">
                        <CheckCircle2 className="h-3 w-3" />
                        Đã trả lời
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#b45309] px-2.5 py-0.5 text-[11px] font-semibold text-[#fffbeb]">
                        <Clock className="h-3 w-3" />
                        Chờ trả lời
                      </span>
                    )}
                    {adminMeta.isHidden && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#7f1d1d] px-2.5 py-0.5 text-[11px] font-semibold text-[#fef2f2]">
                        <EyeOff className="h-3 w-3" />
                        Đang bị ẩn
                      </span>
                    )}
                  </div>
                )}

                {/* Sender's own Private Letter badge */}
                {isOwnPrivate && (
                  <div className="mb-4 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#4c1d95] px-2.5 py-0.5 text-[11px] font-semibold text-[#f5f3ff]">
                      <Lock className="h-3 w-3" />
                      Mật thư của bạn — Chỉ bạn & chủ trang thấy
                    </span>
                    {activeQuestion.answer ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#0f766e] px-2.5 py-0.5 text-[11px] font-semibold text-[#f0fdfa]">
                        <CheckCircle2 className="h-3 w-3" />
                        Đã có hồi đáp
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#b45309] px-2.5 py-0.5 text-[11px] font-semibold text-[#fffbeb]">
                        <Clock className="h-3 w-3" />
                        Chờ chủ trang hồi đáp
                      </span>
                    )}
                  </div>
                )}

                {/* QUESTION ONLY (Zero extra title/timestamp labels) */}
                <p className="font-hand whitespace-pre-wrap text-[19px] leading-[1.68] font-semibold text-[#26140c] sm:text-[21px]">
                  {activeQuestion.content}
                </p>

                {/* CLEAN MINIMAL HAIRLINE DIVIDER (only if Answer, OwnPrivate hint, or Admin form follows) */}
                {(isAdmin || activeQuestion.answer || isOwnPrivate) && (
                  <div
                    className="my-5 h-px w-full bg-gradient-to-r from-transparent via-[#b8864b]/50 to-transparent"
                    aria-hidden="true"
                  />
                )}

                {/* ANSWER SECTION */}
                {isAdmin ? (
                  <form onSubmit={handleSaveAnswer} className="space-y-3">
                    <label htmlFor="admin-answer-textarea" className="sr-only">
                      Soạn hoặc chỉnh sửa câu trả lời
                    </label>
                    <textarea
                      id="admin-answer-textarea"
                      rows={4}
                      value={answerDraft}
                      onChange={(e) => setAnswerDraft(e.target.value)}
                      maxLength={2000}
                      placeholder="Nhập câu trả lời..."
                      className="w-full resize-none rounded-xl border border-[#b5814b]/60 bg-[#fffaf0] px-4 py-3 text-sm leading-relaxed text-[#2b170c] placeholder:text-[#9c7652] focus:border-[#9b1b1b] focus:outline-none sm:text-base"
                    />
                    {errorMsg && (
                      <p className="text-xs font-medium text-[#b91c1c]">
                        {errorMsg}
                      </p>
                    )}
                    {savedNotice && (
                      <p className="text-xs font-medium text-[#166534]">
                        {savedNotice}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#9b1b1b] px-4 py-2 text-xs font-semibold text-[#fff7e2] transition hover:bg-[#b52323] disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>
                          {saving ? "Đang lưu..." : "Lưu câu trả lời"}
                        </span>
                      </button>

                      <div className="flex items-center gap-2">
                        {adminMeta && (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={handleToggleHidden}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#8b5a2b]/45 bg-[#f3e1be] px-3 py-2 text-xs font-semibold text-[#4e2a12] transition hover:bg-[#e8cfa1] disabled:opacity-60"
                          >
                            {adminMeta.isHidden ? (
                              <>
                                <Eye className="h-3.5 w-3.5" />
                                <span>Hiện lại</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                <span>Ẩn thiệp</span>
                              </>
                            )}
                          </button>
                        )}

                        {!confirmDelete ? (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => setConfirmDelete(true)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#b91c1c]/40 bg-[#fee2e2]/70 px-3 py-2 text-xs font-semibold text-[#991b1b] transition hover:bg-[#fecaca]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Xóa</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={handleDelete}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#b91c1c] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#991b1b]"
                          >
                            <span>Xác nhận xóa?</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </form>
                ) : activeQuestion.answer ? (
                  <div className="rounded-xl border border-[#d6ae70]/55 bg-[#fffbf2]/85 px-5 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                    <p className="whitespace-pre-wrap text-[16px] leading-[1.75] text-[#2a160c] sm:text-[17.5px]">
                      {activeQuestion.answer}
                    </p>
                  </div>
                ) : isOwnPrivate ? (
                  <div className="rounded-xl border border-dashed border-[#c99559]/65 bg-[#fffaf0]/80 px-4 py-3.5 text-sm leading-relaxed text-[#7a4b2a]">
                    Chủ trang chưa hồi đáp mật thư này. Bạn có thể quay lại sau
                    trên trình duyệt này hoặc mở lại bằng link bí mật đã lưu.
                  </div>
                ) : null}
              </div>

              {/* Dedicated Non-Scrolling Bottom Lip safely tucked behind Front Envelope V-Pocket */}
              <div className="h-16 shrink-0 sm:h-[72px]" aria-hidden="true" />
            </div>

            {/* FRONT ENVELOPE POCKET COLLAR (Z-30 — Pure visual envelope pocket, zero text!) */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[62px] overflow-hidden rounded-b-2xl border-x-[2.5px] border-b-[2.5px] border-[#1b1424] sm:h-[72px]"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 680 72"
                preserveAspectRatio="none"
                className="h-full w-full"
              >
                <path
                  d="M0 0 L340 28 L680 0 L680 72 L0 72 Z"
                  fill={palette.pocketFill}
                />
                <path
                  d="M0 0 L340 28 L680 0"
                  fill="none"
                  stroke="#1b1424"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <path
                  d="M0 6 L340 34 L680 6"
                  fill="none"
                  stroke="#ffffff"
                  strokeOpacity="0.34"
                  strokeWidth="1.6"
                />
              </svg>

              <div className="absolute bottom-2.5 right-4">
                <EnvelopeCornerCharm theme={theme} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
