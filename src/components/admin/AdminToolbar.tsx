"use client";

import React from "react";
import Link from "next/link";
import { LayoutList, LogOut, ShieldCheck } from "lucide-react";
import type { AdminFilter, AdminStats } from "@/types/question";

interface AdminToolbarProps {
  filter: AdminFilter;
  stats: AdminStats | null;
  onChangeFilter: (f: AdminFilter) => void;
  onLogout: () => void;
}

const FILTER_OPTIONS: {
  id: AdminFilter;
  label: string;
  countKey: keyof AdminStats;
}[] = [
  { id: "all", label: "Tất cả", countKey: "total" },
  { id: "unanswered", label: "Chờ trả lời", countKey: "unansweredCount" },
  { id: "private", label: "Riêng tư", countKey: "privateCount" },
  { id: "public", label: "Công khai", countKey: "publicCount" },
  { id: "answered", label: "Đã trả lời", countKey: "answeredCount" },
  { id: "hidden", label: "Đã ẩn", countKey: "hiddenCount" },
];

export function AdminToolbar({
  filter,
  stats,
  onChangeFilter,
  onLogout,
}: AdminToolbarProps) {
  return (
    <div className="mx-auto max-w-[1220px] px-3 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#4d1f0e] bg-[#fff7e2]/95 px-3 py-2 shadow-[0_3px_0_#4d1f0e,0_8px_18px_rgba(77,25,10,0.28)] backdrop-blur-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#6e2a0f]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#d62820]" />
            <span>Admin:</span>
          </span>
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.id;
            const count = stats ? stats[opt.countKey] : null;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeFilter(opt.id)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition ${
                  active
                    ? "border-[#4d1f0e] bg-[#ef3e2c] text-[#fffdf5]"
                    : "border-[#c9843e]/45 bg-[#fffdf7] text-[#6e2a0f] hover:border-[#4d1f0e]"
                }`}
              >
                <span>{opt.label}</span>
                {count !== null && (
                  <span className="tabular-nums opacity-85">({count})</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <Link
            href="/admin"
            className="anime-btn-gold inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold text-[#4d1f0e]"
          >
            <LayoutList className="h-3 w-3 text-[#c92a1d]" />
            <span>Hộp thư /admin</span>
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#4d1f0e] bg-[#fff1d4] px-2.5 py-1 text-[11px] font-bold text-[#4d1f0e] transition hover:bg-[#ffe0a3]"
          >
            <LogOut className="h-3 w-3" />
            <span>Thoát</span>
          </button>
        </div>
      </div>
    </div>
  );
}
