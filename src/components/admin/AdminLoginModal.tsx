"use client";

import React, { useEffect, useState } from "react";
import { X, KeyRound, ShieldCheck } from "lucide-react";

interface AdminLoginModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminLoginModal({
  open,
  onClose,
  onSuccess,
}: AdminLoginModalProps) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setPassword("");
    setErrorMsg(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Mật khẩu không đúng.");
        setLoading(false);
        return;
      }
      setLoading(false);
      onSuccess();
      onClose();
    } catch {
      setErrorMsg("Lỗi kết nối. Vui lòng thử lại.");
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#52180b]/62 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Đăng nhập Chủ trang"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[400px] rounded-3xl border-[3px] border-[#4d1f0e] bg-gradient-to-b from-[#fffbef] via-[#fff2cf] to-[#ffe4a8] p-6 text-[#421b0a] shadow-[0_8px_0_#4d1f0e,0_24px_55px_rgba(77,25,10,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#4d1f0e] bg-[#ffd84d] text-[#c92a1d] shadow-[0_2px_0_#4d1f0e]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#c42318]">
                Đăng Nhập Chủ Trang
              </h2>
              <p className="text-xs font-medium text-[#8a451a]">
                Xem toàn bộ câu hỏi Public/Private và hồi đáp
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-[#4d1f0e] bg-[#fff5db] text-[#4d1f0e] hover:bg-[#ffe191]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-password-input"
              className="mb-1.5 block text-xs font-bold text-[#6e2a0f]"
            >
              Mật khẩu quản trị
            </label>
            <input
              id="admin-password-input"
              type="password"
              autoFocus
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu chủ trang..."
              className="w-full rounded-xl border-2 border-[#4d1f0e]/45 bg-[#fffdf7] px-3.5 py-2.5 text-sm font-medium text-[#421b0a] placeholder:text-[#a66c41] focus:border-[#ef3e2c] focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p className="rounded-xl border-2 border-[#b91c1c] bg-[#fee2e2] px-3 py-2 text-xs font-bold text-[#991b1b]">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="anime-btn-primary inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-[#fffdf5] disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4 text-[#ffe36e]" />
            <span>{loading ? "Đang xác thực..." : "Mở chế độ Chủ trang"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
