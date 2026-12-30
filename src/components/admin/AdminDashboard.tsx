"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  Lock,
  Globe,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Trash2,
  Send,
  LogOut,
} from "lucide-react";
import type { AdminFilter, AdminQuestion } from "@/types/question";
import { TempleBackground } from "@/components/scene/TempleBackground";
import { BlossomCanvas } from "@/components/scene/BlossomCanvas";

function formatViDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Ho_Chi_Minh",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

interface AdminDashboardProps {
  initialIsAdmin: boolean;
  initialQuestions: AdminQuestion[];
}

export function AdminDashboard({
  initialIsAdmin,
  initialQuestions,
}: AdminDashboardProps) {
  const [isAdmin, setIsAdmin] = useState(initialIsAdmin);
  const [questions, setQuestions] = useState<AdminQuestion[]>(initialQuestions);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [filter, setFilter] = useState<AdminFilter>("all");
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const q of initialQuestions) {
      map[q.id] = q.answer ?? "";
    }
    return map;
  });
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 3200);
  };

  const loadQuestions = async () => {
    const res = await fetch("/api/admin/questions", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      const rows: AdminQuestion[] = data.questions ?? [];
      setQuestions(rows);
      const nextDrafts: Record<string, string> = {};
      for (const r of rows) {
        nextDrafts[r.id] = r.answer ?? "";
      }
      setDrafts(nextDrafts);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Mật khẩu không đúng.");
        setLoggingIn(false);
        return;
      }
      setIsAdmin(true);
      setPassword("");
      await loadQuestions();
    } catch {
      setLoginError("Không thể kết nối máy chủ.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setIsAdmin(false);
    setQuestions([]);
  };

  const handleSaveAnswer = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/questions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer: (drafts[id] ?? "").trim() || null }),
      });
      if (res.ok) {
        const data = await res.json();
        setQuestions((prev) =>
          prev.map((q) => (q.id === id ? data.question : q))
        );
        showToast("Đã lưu câu trả lời.");
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleHidden = async (q: AdminQuestion) => {
    setBusyId(q.id);
    try {
      const res = await fetch(`/api/admin/questions/${q.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isHidden: !q.isHidden }),
      });
      if (res.ok) {
        const data = await res.json();
        setQuestions((prev) =>
          prev.map((item) => (item.id === q.id ? data.question : item))
        );
        showToast(data.question.isHidden ? "Đã ẩn tấm thiệp." : "Đã hiện lại tấm thiệp.");
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/questions/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setQuestions((prev) => prev.filter((q) => q.id !== id));
        setConfirmDeleteId(null);
        showToast("Đã xóa vĩnh viễn câu hỏi.");
      }
    } finally {
      setBusyId(null);
    }
  };

  const stats = useMemo(
    () => ({
      total: questions.length,
      publicCount: questions.filter((q) => q.visibility === "PUBLIC").length,
      privateCount: questions.filter((q) => q.visibility === "PRIVATE").length,
      unansweredCount: questions.filter((q) => !q.answer).length,
      answeredCount: questions.filter((q) => Boolean(q.answer)).length,
      hiddenCount: questions.filter((q) => q.isHidden).length,
    }),
    [questions]
  );

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return questions.filter((q) => {
      if (filter === "public" && q.visibility !== "PUBLIC") return false;
      if (filter === "private" && q.visibility !== "PRIVATE") return false;
      if (filter === "unanswered" && q.answer) return false;
      if (filter === "answered" && !q.answer) return false;
      if (filter === "hidden" && !q.isHidden) return false;
      if (keyword) {
        const hay = `${q.authorName} ${q.content} ${q.answer ?? ""}`.toLowerCase();
        if (!hay.includes(keyword)) return false;
      }
      return true;
    });
  }, [questions, filter, search]);

  if (!isAdmin) {
    return (
      <div className="relative flex min-h-dvh items-center justify-center px-4 py-8">
        <TempleBackground />
        <BlossomCanvas />

        <main className="relative z-20 w-full max-w-[360px]">
          <div className="rounded-3xl border border-[#ffd05b]/25 bg-[#11172e]/88 p-7 text-[#fff6e3] shadow-[0_24px_64px_rgba(4,7,20,0.68),0_2px_14px_rgba(4,7,20,0.45),inset_0_1px_0_rgba(255,224,148,0.16)] backdrop-blur-md sm:p-8">
            <div className="mb-6 flex flex-col items-center gap-3 text-center">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#ffd05b]/30 bg-[#e03c28]/16 text-[#ffd05b]"
                aria-hidden="true"
              >
                <Lock className="h-5 w-5" />
              </div>
              <h1 className="text-xl font-semibold tracking-tight text-[#fff5dc]">
                Quản trị
              </h1>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="relative">
                <label htmlFor="admin-page-password" className="sr-only">
                  Mật khẩu
                </label>
                <input
                  id="admin-page-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  autoFocus
                  required
                  maxLength={128}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (loginError) setLoginError(null);
                  }}
                  placeholder="Mật khẩu"
                  className="w-full rounded-xl border border-[#ffd05b]/22 bg-[#0a0f22]/90 py-3 pl-4 pr-11 text-sm text-[#fff8ea] placeholder:text-[#9aa6c9] transition-[border-color,box-shadow] duration-150 focus:border-[#ffd05b]/75 focus:outline-none focus:ring-2 focus:ring-[#ffd05b]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#a5b0d2] transition-colors duration-150 hover:bg-white/8 hover:text-[#fff5dc]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              {loginError && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#f87171]/35 bg-[#450a0a]/80 px-3.5 py-2.5 text-xs font-medium text-[#fecaca]"
                >
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn || password.length === 0}
                className="flex w-full cursor-pointer items-center justify-center rounded-xl bg-gradient-to-b from-[#ea4c31] to-[#c72c1c] px-4 py-3 text-sm font-semibold text-[#fffdf7] shadow-[0_8px_22px_rgba(224,60,40,0.34),inset_0_1px_0_rgba(255,232,186,0.35)] transition-[filter,transform,opacity] duration-150 hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loggingIn ? "Đang xác thực..." : "Đăng nhập"}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pb-16">
      <TempleBackground />
      <BlossomCanvas />

      <div className="relative z-20 mx-auto max-w-[960px] px-4 pt-6 sm:px-6 sm:pt-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display rounded-2xl border-[2.5px] border-[#4d1f0e] bg-[#fff7e2]/95 px-4 py-1.5 text-2xl font-bold text-[#c42318] shadow-[0_4px_0_#4d1f0e] sm:text-3xl">
            Hộp Thư Quản Trị Chủ Trang
          </h1>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#4d1f0e] bg-[#fff5db] px-4 py-2 text-xs font-bold text-[#4d1f0e] shadow-[0_3px_0_#4d1f0e] transition hover:bg-[#ffe196]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Đăng xuất</span>
          </button>
        </header>

        <div className="space-y-5">
            {/* Filters & Search Bar */}
            <div className="rounded-2xl border-[2.5px] border-[#4d1f0e] bg-[#fff7e2]/95 p-4 shadow-[0_5px_0_#4d1f0e,0_14px_30px_rgba(77,25,10,0.3)]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "all", label: "Tất cả", count: stats.total },
                      {
                        id: "unanswered",
                        label: "Chờ trả lời",
                        count: stats.unansweredCount,
                      },
                      {
                        id: "private",
                        label: "Riêng tư",
                        count: stats.privateCount,
                      },
                      {
                        id: "public",
                        label: "Công khai",
                        count: stats.publicCount,
                      },
                      {
                        id: "answered",
                        label: "Đã trả lời",
                        count: stats.answeredCount,
                      },
                      { id: "hidden", label: "Đã ẩn", count: stats.hiddenCount },
                    ] as { id: AdminFilter; label: string; count: number }[]
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-bold transition ${
                        filter === tab.id
                          ? "border-[#4d1f0e] bg-[#ef3e2c] text-[#fffdf5] shadow-[0_2px_0_#4d1f0e]"
                          : "border-[#c9843e]/45 bg-[#fffdf7] text-[#6e2a0f] hover:border-[#4d1f0e]"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span className="tabular-nums opacity-90">
                        ({tab.count})
                      </span>
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9c5221]" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm tên, câu hỏi, câu trả lời..."
                    className="w-full rounded-full border-2 border-[#4d1f0e]/40 bg-[#fffdf7] py-2 pl-9 pr-3.5 text-xs font-medium text-[#421b0a] placeholder:text-[#a66c41] focus:border-[#ef3e2c] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Question List */}
            {filtered.length === 0 ? (
              <div className="rounded-2xl border-[2.5px] border-[#4d1f0e] bg-[#fff7e2]/92 px-6 py-12 text-center text-sm font-semibold text-[#783915]">
                Không có câu hỏi nào phù hợp với bộ lọc hiện tại.
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((q) => {
                  const isBusy = busyId === q.id;
                  return (
                    <article
                      key={q.id}
                      className={`rounded-2xl border-[2.5px] border-[#4d1f0e] p-5 shadow-[0_5px_0_#4d1f0e] transition ${
                        q.isHidden
                          ? "bg-[#ffe8e5]/90 opacity-85"
                          : "bg-[#fffaf0]/95"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {q.visibility === "PRIVATE" ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#4d1f0e] bg-[#7c3aed] px-2.5 py-0.5 text-[11px] font-bold text-white">
                              <Lock className="h-3 w-3" />
                              Riêng tư
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#4d1f0e] bg-[#16a34a] px-2.5 py-0.5 text-[11px] font-bold text-white">
                              <Globe className="h-3 w-3" />
                              Công khai
                            </span>
                          )}

                          {q.answer ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#4d1f0e] bg-[#0d9488] px-2.5 py-0.5 text-[11px] font-bold text-white">
                              <CheckCircle2 className="h-3 w-3" />
                              Đã trả lời
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#4d1f0e] bg-[#f59e0b] px-2.5 py-0.5 text-[11px] font-bold text-[#3f1606]">
                              <Clock className="h-3 w-3" />
                              Chờ trả lời
                            </span>
                          )}

                          {q.isHidden && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#4d1f0e] bg-[#dc2626] px-2.5 py-0.5 text-[11px] font-bold text-white">
                              <EyeOff className="h-3 w-3" />
                              Đã ẩn
                            </span>
                          )}
                        </div>

                        <span className="text-[11px] font-semibold text-[#8a451a]">
                          {q.authorName} • {formatViDate(q.createdAt)}
                        </span>
                      </div>

                      <p className="font-hand mt-3 whitespace-pre-wrap text-base leading-relaxed font-semibold text-[#421b0a]">
                        {q.content}
                      </p>

                      <div className="mt-4 space-y-2.5 border-t-2 border-dashed border-[#c9843e]/30 pt-3.5">
                        <textarea
                          rows={3}
                          value={drafts[q.id] ?? ""}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [q.id]: e.target.value,
                            }))
                          }
                          placeholder="Nhập lời hồi đáp cho câu hỏi này..."
                          className="w-full resize-none rounded-xl border-2 border-[#4d1f0e]/35 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#421b0a] placeholder:text-[#a66c41] focus:border-[#ef3e2c] focus:outline-none"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleSaveAnswer(q.id)}
                            className="anime-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#fffdf5] disabled:opacity-55"
                          >
                            <Send className="h-3.5 w-3.5 text-[#ffe36e]" />
                            <span>
                              {isBusy ? "Đang lưu..." : "Lưu câu trả lời"}
                            </span>
                          </button>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleToggleHidden(q)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#4d1f0e] bg-[#ffe7a3] px-3.5 py-1.5 text-xs font-bold text-[#4d1f0e] shadow-[0_2px_0_#4d1f0e] transition hover:bg-[#ffd86b]"
                            >
                              {q.isHidden ? (
                                <>
                                  <Eye className="h-3.5 w-3.5" />
                                  <span>Hiện lại</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="h-3.5 w-3.5" />
                                  <span>Ẩn khỏi bảng</span>
                                </>
                              )}
                            </button>

                            {confirmDeleteId !== q.id ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteId(q.id)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#991b1b] bg-[#fee2e2] px-3.5 py-1.5 text-xs font-bold text-[#991b1b] transition hover:bg-[#fecaca]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Xóa</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDelete(q.id)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#4d1f0e] bg-[#dc2626] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#b91c1c]"
                              >
                                <span>Xác nhận xóa?</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border-[2.5px] border-[#4d1f0e] bg-[#ffd84d] px-5 py-2.5 text-xs font-bold text-[#4d1f0e] shadow-[0_5px_0_#4d1f0e,0_14px_30px_rgba(77,25,10,0.45)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
