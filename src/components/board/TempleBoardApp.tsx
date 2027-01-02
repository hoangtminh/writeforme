"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import { PenLine, Wind, ChevronDown, ArrowUp, Lock } from "lucide-react";
import type {
  AdminFilter,
  AdminQuestion,
  AdminStats,
  PublicQuestion,
} from "@/types/question";
import { TempleBackground } from "@/components/scene/TempleBackground";
import { BlossomCanvas } from "@/components/scene/BlossomCanvas";
import { WoodenRack } from "@/components/board/WoodenRack";
import { PlaqueDetailModal } from "@/components/modal/PlaqueDetailModal";
import { AskQuestionModal } from "@/components/modal/AskQuestionModal";
import { SecretLookupModal } from "@/components/modal/SecretLookupModal";
import { AdminToolbar } from "@/components/admin/AdminToolbar";
import { useBoardPendulumPhysics } from "@/hooks/usePendulumPhysics";

type AnyQuestion = PublicQuestion | AdminQuestion;

function computeStats(rows: AdminQuestion[]): AdminStats {
  return {
    total: rows.length,
    publicCount: rows.filter((r) => r.visibility === "PUBLIC").length,
    privateCount: rows.filter((r) => r.visibility === "PRIVATE").length,
    unansweredCount: rows.filter((r) => !r.answer).length,
    answeredCount: rows.filter((r) => Boolean(r.answer)).length,
    hiddenCount: rows.filter((r) => r.isHidden).length,
  };
}

interface TempleBoardAppProps {
  initialIsAdmin: boolean;
  initialPublicQuestions: PublicQuestion[];
  initialAdminQuestions: AdminQuestion[];
}

export function TempleBoardApp({
  initialIsAdmin,
  initialPublicQuestions,
  initialAdminQuestions,
}: TempleBoardAppProps) {
  const [isAdmin, setIsAdmin] = useState(initialIsAdmin);
  const [publicQuestions, setPublicQuestions] = useState<PublicQuestion[]>(
    initialPublicQuestions
  );
  const [adminQuestions, setAdminQuestions] = useState<AdminQuestion[]>(
    initialAdminQuestions
  );
  const [adminFilter, setAdminFilter] = useState<AdminFilter>("all");

  const [selectedQuestion, setSelectedQuestion] = useState<AnyQuestion | null>(
    null
  );
  const [askOpen, setAskOpen] = useState(false);
  const [secretLookupOpen, setSecretLookupOpen] = useState(false);
  const [newlyHungId, setNewlyHungId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const physics = useBoardPendulumPhysics();
  const boardSectionRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 3600);
  }, []);

  const fetchAdminData = useCallback(async () => {
    const res = await fetch("/api/admin/questions", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setAdminQuestions(data.questions ?? []);
    }
  }, []);

  const fetchPublicData = useCallback(async () => {
    const res = await fetch("/api/questions", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setPublicQuestions(data.questions ?? []);
    }
  }, []);

  const handleLogout = useCallback(async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setIsAdmin(false);
    setAdminQuestions([]);
    setSelectedQuestion(null);
    await fetchPublicData();
    showToast("Đã thoát chế độ Chủ trang.");
  }, [fetchPublicData, showToast]);

  const handlePublicCreated = useCallback(
    (created: PublicQuestion) => {
      setPublicQuestions((prev) => [created, ...prev]);
      if (isAdmin) {
        const asAdmin: AdminQuestion = {
          ...created,
          authorName: "Khách",
          visibility: "PUBLIC",
          isHidden: false,
          updatedAt: created.createdAt,
        };
        setAdminQuestions((prev) => [asAdmin, ...prev]);
      }
      setNewlyHungId(created.id);
      showToast("Phong thư của bạn đã được treo lên bảng!");
    },
    [isAdmin, showToast]
  );

  const handlePrivateCreated = useCallback(
    (created: PublicQuestion) => {
      setPublicQuestions((prev) =>
        prev.some((q) => q.id === created.id) ? prev : [created, ...prev]
      );
      setNewlyHungId(created.id);
      if (isAdmin) {
        void fetchAdminData();
      }
    },
    [isAdmin, fetchAdminData]
  );

  const handleAdminUpdated = useCallback((updated: AdminQuestion) => {
    setAdminQuestions((prev) =>
      prev.map((q) => (q.id === updated.id ? updated : q))
    );
    setSelectedQuestion(updated);

    setPublicQuestions((prev) => {
      const existing = prev.find((q) => q.id === updated.id);
      const isOwnPrivate = Boolean(existing?.isOwnPrivate);
      const shouldShow =
        !updated.isHidden && (updated.visibility === "PUBLIC" || isOwnPrivate);
      if (!shouldShow) {
        return prev.filter((q) => q.id !== updated.id);
      }
      const pub: PublicQuestion = {
        id: updated.id,
        content: updated.content,
        cardTheme: updated.cardTheme,
        answer: updated.answer,
        answeredAt: updated.answeredAt,
        createdAt: updated.createdAt,
        ...(isOwnPrivate ? { isOwnPrivate: true } : {}),
      };
      return existing
        ? prev.map((q) => (q.id === pub.id ? pub : q))
        : [pub, ...prev];
    });
  }, []);

  const handleAdminDeleted = useCallback(
    (id: string) => {
      setAdminQuestions((prev) => prev.filter((q) => q.id !== id));
      setPublicQuestions((prev) => prev.filter((q) => q.id !== id));
      showToast("Đã xóa câu hỏi khỏi bảng.");
    },
    [showToast]
  );

  const handleScrollToBoard = useCallback(() => {
    boardSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => {
      physics.triggerBreezeGust();
    }, 450);
  }, [physics]);

  const handleScrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const adminStats = useMemo(
    () => (isAdmin ? computeStats(adminQuestions) : null),
    [isAdmin, adminQuestions]
  );

  const ownPrivateQuestions = useMemo(
    () => publicQuestions.filter((q) => q.isOwnPrivate),
    [publicQuestions]
  );

  const visibleQuestions: AnyQuestion[] = useMemo(() => {
    if (!isAdmin) return publicQuestions;
    return adminQuestions.filter((q) => {
      if (adminFilter === "public") return q.visibility === "PUBLIC";
      if (adminFilter === "private") return q.visibility === "PRIVATE";
      if (adminFilter === "unanswered") return !q.answer;
      if (adminFilter === "answered") return Boolean(q.answer);
      if (adminFilter === "hidden") return q.isHidden;
      return true;
    });
  }, [isAdmin, publicQuestions, adminQuestions, adminFilter]);

  return (
    <div
      className={`relative min-h-dvh lg:flex lg:flex-col ${
        isAdmin ? "lg:min-h-dvh" : "lg:h-dvh lg:overflow-hidden"
      }`}
    >
      <TempleBackground />
      <BlossomCanvas />

      {/* Admin-only toolbar (strictly hidden unless authenticated as Admin at /admin) */}
      {isAdmin && (
        <div className="relative z-30 pt-2">
          <AdminToolbar
            filter={adminFilter}
            stats={adminStats}
            onChangeFilter={setAdminFilter}
            onLogout={handleLogout}
          />
        </div>
      )}

      {/* Main Split Stage: Wide Matsuri Board left (6+ cards/row) + Clean Text & Actions right */}
      <main className="relative z-20 mx-auto flex w-full max-w-[1580px] flex-1 flex-col pl-1.5 pr-2 sm:pl-3 sm:pr-4 lg:min-h-0 lg:pl-3 lg:pr-7">
        <div className="grid flex-1 grid-cols-1 items-stretch gap-5 lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_258px] lg:gap-6 xl:grid-cols-[minmax(0,1fr)_288px] xl:gap-8">
          {/* RIGHT PANEL: First screen on Mobile; Right side on Desktop */}
          <aside
            aria-label="Gửi thiệp hỏi đáp"
            className="order-1 flex min-h-dvh flex-col items-center justify-center py-8 lg:order-2 lg:min-h-0 lg:py-0"
          >
            <div className="w-full max-w-[340px] space-y-6 text-center lg:max-w-none lg:text-left">
              {/* Chunky Festive Matsuri Title & Copy */}
              <div className="space-y-3">
                <h1 className="font-festival text-[40px] leading-[1.12] tracking-normal sm:text-[48px] lg:text-[38px] xl:text-[44px]">
                  <span className="festival-title-gold block">Hỏi đáp</span>
                  <span className="block">
                    <span className="festival-title-cream">cùng </span>
                    <span className="festival-title-coral">Demo</span>
                  </span>
                </h1>
                <p className="font-chunky mx-auto max-w-[28ch] text-[14px] leading-snug font-semibold text-[#ffefc8] drop-shadow-[0_2px_8px_rgba(8,10,24,0.85)] sm:text-[15.5px] lg:mx-0">
                  Bạn có thể hỏi, thử thách hoặc đơn giản là viết một điều muốn nói với toi
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setAskOpen(true)}
                  className="anime-btn-primary font-chunky flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 text-base font-extrabold tracking-wide text-[#fffdf5] sm:text-lg"
                >
                  <PenLine className="h-5 w-5 text-[#ffe36e]" />
                  <span>Viết gì đó</span>
                </button>

                <button
                  type="button"
                  onClick={physics.triggerBreezeGust}
                  className="anime-btn-gold font-chunky flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl px-5 py-3 text-base font-extrabold tracking-wide text-[#2b1410] sm:text-lg"
                >
                  <Wind className="h-5 w-5 text-[#b82018]" />
                  <span>Đung đưa</span>
                </button>

                {!isAdmin && (
                  <button
                    type="button"
                    onClick={() => setSecretLookupOpen(true)}
                    className="font-chunky flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-[#ffd05b]/45 bg-[#191538]/85 px-5 py-2.5 text-sm font-bold text-[#fff3d1] shadow-[0_3px_0_#16111f] backdrop-blur-xs transition hover:border-[#ffd05b]/80 hover:bg-[#251e52]"
                  >
                    <Lock className="h-4 w-4 text-[#ffd05b]" />
                    <span>
                      {ownPrivateQuestions.length > 0
                        ? `Mật thư của tôi (${ownPrivateQuestions.length})`
                        : "Mở mật thư"}
                    </span>
                  </button>
                )}

                {/* Mobile-only CTA to scroll down to the hanging envelope board */}
                <button
                  type="button"
                  onClick={handleScrollToBoard}
                  className="font-chunky flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-[#ffd05b]/45 bg-[#121933]/85 px-5 py-3 text-sm font-bold text-[#fff3d1] backdrop-blur-xs transition hover:bg-[#1c264a] lg:hidden"
                >
                  <span>Xem tất cả câu hỏi</span>
                  <ChevronDown className="h-4.5 w-4.5 text-[#ffd05b]" />
                </button>
              </div>
            </div>
          </aside>

          {/* LEFT PANEL: Wide Shrine Rack touching near left edge & flush to bottom */}
          <div
            ref={boardSectionRef}
            id="board-section"
            className="order-2 flex flex-col justify-end pb-0 pt-4 lg:order-1 lg:min-h-0 lg:pt-2"
          >
            {/* Mobile quick controls above board when scrolled down */}
            <div className="mb-3 flex items-center justify-between gap-2 lg:hidden">
              <button
                type="button"
                onClick={handleScrollToTop}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#16111f] bg-[#fff5db] px-3.5 py-1.5 text-xs font-bold text-[#2b1410] shadow-[0_3px_0_#16111f]"
              >
                <ArrowUp className="h-3.5 w-3.5 text-[#c92a1d]" />
                <span>Lên đầu trang</span>
              </button>
              <button
                type="button"
                onClick={physics.triggerBreezeGust}
                className="anime-btn-gold font-chunky inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold text-[#2b1410]"
              >
                <Wind className="h-3.5 w-3.5 text-[#b82018]" />
                <span>Đung đưa</span>
              </button>
            </div>

            <WoodenRack
              questions={visibleQuestions}
              isAdmin={isAdmin}
              newlyHungId={newlyHungId}
              physics={physics}
              onSelectQuestion={setSelectedQuestion}
              onOpenAskModal={() => setAskOpen(true)}
            />
          </div>
        </div>
      </main>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border-2 border-[#16111f] bg-[#ffd05b] px-5 py-2 text-xs font-bold text-[#261410] shadow-[0_4px_0_#16111f,0_14px_30px_rgba(6,9,24,0.55)]"
        >
          {toast}
        </div>
      )}

      {/* Modals */}
      <PlaqueDetailModal
        question={selectedQuestion}
        isAdmin={isAdmin}
        onClose={() => setSelectedQuestion(null)}
        onAdminUpdated={handleAdminUpdated}
        onAdminDeleted={handleAdminDeleted}
      />

      <AskQuestionModal
        open={askOpen}
        onClose={() => setAskOpen(false)}
        onPublicCreated={handlePublicCreated}
        onPrivateCreated={handlePrivateCreated}
        onViewPrivate={(q) => {
          setAskOpen(false);
          setSelectedQuestion(q);
        }}
      />

      <SecretLookupModal
        open={secretLookupOpen}
        ownPrivateQuestions={ownPrivateQuestions}
        onClose={() => setSecretLookupOpen(false)}
        onOpenQuestion={(q) => setSelectedQuestion(q)}
      />
    </div>
  );
}
