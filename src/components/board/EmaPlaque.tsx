"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { EyeOff, Lock, CheckCircle2, Clock } from "lucide-react";
import type { AdminQuestion, CardTheme, PublicQuestion } from "@/types/question";
import type { BoardPhysicsApi } from "@/hooks/usePendulumPhysics";

type AnyQuestion = PublicQuestion | AdminQuestion;

function isAdminQuestion(q: AnyQuestion): q is AdminQuestion {
  return "visibility" in q;
}

interface EmaPlaqueProps {
  question: AnyQuestion;
  row: number;
  col: number;
  isAdmin: boolean;
  isNewlyHung?: boolean;
  physics: BoardPhysicsApi;
  onSelect: (question: AnyQuestion) => void;
}

export function EnvelopeCornerCharm({ theme }: { theme: CardTheme }) {
  if (theme === "wood") {
    return (
      <svg
        viewBox="0 0 48 48"
        width={16}
        height={16}
        className="h-3.5 w-3.5 shrink-0 opacity-85 sm:h-4 sm:w-4"
        aria-hidden="true"
      >
        <path
          d="M12 20 L10 9 L19 15 Z M36 20 L38 9 L29 15 Z"
          fill="#fffdf5"
          stroke="#2b1a1c"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <ellipse
          cx="24"
          cy="27"
          rx="14"
          ry="12"
          fill="#fffdf5"
          stroke="#2b1a1c"
          strokeWidth="2.6"
        />
        <path
          d="M16 26 Q18.5 23 21 26 M27 26 Q29.5 23 32 26"
          fill="none"
          stroke="#2b1a1c"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="15" cy="30" r="2.1" fill="#ff8fa3" />
        <circle cx="33" cy="30" r="2.1" fill="#ff8fa3" />
        <circle
          cx="24"
          cy="39"
          r="3.4"
          fill="#ffd84d"
          stroke="#2b1a1c"
          strokeWidth="2"
        />
      </svg>
    );
  }

  if (theme === "mai") {
    return (
      <svg
        viewBox="0 0 48 48"
        width={16}
        height={16}
        className="h-3.5 w-3.5 shrink-0 opacity-85 sm:h-4 sm:w-4"
        aria-hidden="true"
      >
        <g transform="translate(24,24)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-9"
              rx="6.5"
              ry="9"
              fill="#ffd836"
              stroke="#4d2612"
              strokeWidth="2"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="4.5" fill="#e03c28" />
        </g>
      </svg>
    );
  }

  if (theme === "dao") {
    return (
      <svg
        viewBox="0 0 48 48"
        width={16}
        height={16}
        className="h-3.5 w-3.5 shrink-0 opacity-85 sm:h-4 sm:w-4"
        aria-hidden="true"
      >
        <g transform="translate(24,24)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-9"
              rx="6.5"
              ry="9"
              fill="#ff87a5"
              stroke="#4d1828"
              strokeWidth="2"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="4.5" fill="#ffe047" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 48 48"
      width={16}
      height={16}
      className="h-3.5 w-3.5 shrink-0 opacity-90 sm:h-4 sm:w-4"
      aria-hidden="true"
    >
      <rect
        x="18"
        y="7"
        width="12"
        height="4"
        rx="1.5"
        fill="#ffd84d"
        stroke="#241522"
        strokeWidth="2"
      />
      <ellipse
        cx="24"
        cy="23"
        rx="12"
        ry="13"
        fill="#ffbb33"
        stroke="#241522"
        strokeWidth="2.4"
      />
      <ellipse cx="24" cy="23" rx="6.5" ry="9" fill="#fff3ad" opacity="0.7" />
      <rect
        x="19"
        y="36"
        width="10"
        height="3.5"
        rx="1.5"
        fill="#ffd84d"
        stroke="#241522"
        strokeWidth="2"
      />
      <path
        d="M22 39.5 L21 45 M24 39.5 L24 46 M26 39.5 L27 45"
        stroke="#ffe066"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function EmaPlaque({
  question,
  row,
  col,
  isAdmin,
  isNewlyHung = false,
  physics,
  onSelect,
}: EmaPlaqueProps) {
  const pivotRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const el = pivotRef.current;
    physics.register(question.id, el, row, col, isNewlyHung);
    return () => {
      physics.register(question.id, null, row, col, false);
    };
  }, [physics, question.id, row, col, isNewlyHung]);

  const onPointerEnter = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      physics.handlePointerEnter(question.id, e.clientX, e.clientY);
    },
    [physics, question.id]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      physics.handlePointerMove(question.id, rect, e.clientX, e.clientY);
    },
    [physics, question.id]
  );

  const onPointerLeave = useCallback(() => {
    physics.handlePointerLeave(question.id);
  }, [physics, question.id]);

  const theme: CardTheme = question.cardTheme || "wood";
  const surfaceClass = `plaque-surface-${theme}`;
  const isCrimson = theme === "crimson";

  const adminMeta = isAdmin && isAdminQuestion(question) ? question : null;
  const isOwnPrivate = !adminMeta && Boolean(question.isOwnPrivate);
  const isHiddenCard = Boolean(adminMeta?.isHidden);

  const flapColor =
    theme === "crimson"
      ? "#b5251d"
      : theme === "dao"
        ? "#f7b2bc"
        : theme === "mai"
          ? "#fad366"
          : "#ebd2a2";

  return (
    <div className="relative flex flex-col items-center pt-1">
      {/* Compact brass hanging peg on horizontal shrine rail */}
      <div
        className="pointer-events-none absolute top-0 z-20 flex flex-col items-center"
        aria-hidden="true"
      >
        <div className="h-2 w-2 rounded-full border border-[#191224] bg-[#ffd85c] shadow-[0_1px_2px_rgba(8,10,24,0.55)]" />
      </div>

      {/* 3D Swinging Compact Matsuri Envelope */}
      <button
        ref={pivotRef}
        type="button"
        onClick={() => onSelect(question)}
        onPointerEnter={onPointerEnter}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        aria-label="Mở phong thư câu hỏi"
        className={`plaque-pivot group relative w-full max-w-[154px] cursor-pointer text-left hover:z-30 focus-visible:z-30 ${
          isHiddenCard ? "opacity-60" : "opacity-100"
        }`}
        style={{
          filter:
            "drop-shadow(0 5px 6px rgba(6, 9, 24, 0.52)) drop-shadow(0 1px 2px rgba(6, 9, 24, 0.35))",
        }}
      >
        {/* Short braided red-gold cord connecting peg to envelope seal */}
        <svg
          viewBox="0 0 40 16"
          width={32}
          height={13}
          className="pointer-events-none relative z-20 mx-auto -mb-1.5 block h-3 w-8"
          aria-hidden="true"
        >
          <path
            d="M20 1 C17.5 6, 18.5 11, 19.2 15"
            fill="none"
            stroke="#191224"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M20 1 C17.5 6, 18.5 11, 19.2 15"
            fill="none"
            stroke="#ef442c"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M20 1 C22.5 6, 21.5 11, 20.8 15"
            fill="none"
            stroke="#191224"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M20 1 C22.5 6, 21.5 11, 20.8 15"
            fill="none"
            stroke="#ffd85c"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>

        {/* Compact Anime Matsuri Envelope Body (fits 5 rows cleanly on 720p and 900p+) */}
        <div
          className={`${surfaceClass} relative flex h-[72px] w-full flex-col justify-between overflow-hidden rounded-lg border-2 border-[#1b1424] px-1.5 pb-1 pt-4 [@media(min-height:840px)]:h-[82px] [@media(min-height:840px)]:px-2 [@media(min-height:840px)]:pb-1.5 [@media(min-height:840px)]:pt-4.5`}
        >
          {/* Shallow Envelope V-Flap */}
          <svg
            viewBox="0 0 160 20"
            width={160}
            height={20}
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 top-0 h-3.5 w-full"
            aria-hidden="true"
          >
            <path d="M0 0 L80 18 L160 0 Z" fill="rgba(16,12,28,0.18)" />
            <path
              d="M0 0 L80 15.5 L160 0 Z"
              fill={flapColor}
              stroke="#1b1424"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>

          {/* Clean Mini Wax Seal Dot */}
          <div
            className={`pointer-events-none absolute left-1/2 top-1.5 z-10 h-2.5 w-2.5 -translate-x-1/2 rounded-full border-[1.4px] border-[#1b1424] shadow-xs ${
              isCrimson ? "bg-[#ffd84d]" : "bg-[#e03c28]"
            }`}
            aria-hidden="true"
          />

          {/* Content area */}
          <div className="relative z-10 min-w-0">
            {adminMeta ? (
              <div className="mb-0.5 flex flex-wrap items-center gap-0.5">
                {adminMeta.visibility === "PRIVATE" ? (
                  <span className="inline-flex items-center gap-0.5 rounded-full border border-[#1b1424] bg-[#7c3aed] px-1 py-0 text-[7px] font-bold text-white">
                    <Lock className="h-1.5 w-1.5" />
                    Kín
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full border border-[#1b1424] bg-[#16a34a] px-1 py-0 text-[7px] font-bold text-white">
                    Pub
                  </span>
                )}
                {adminMeta.answer ? (
                  <span className="inline-flex items-center gap-0.5 rounded-full border border-[#1b1424] bg-[#0d9488] px-1 py-0 text-[7px] font-bold text-white">
                    <CheckCircle2 className="h-1.5 w-1.5" />
                    Xong
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 rounded-full border border-[#1b1424] bg-[#f59e0b] px-1 py-0 text-[7px] font-bold text-[#2b1006]">
                    <Clock className="h-1.5 w-1.5" />
                    Chờ
                  </span>
                )}
                {adminMeta.isHidden && (
                  <span className="inline-flex items-center gap-0.5 rounded-full border border-[#1b1424] bg-[#dc2626] px-1 py-0 text-[7px] font-bold text-white">
                    <EyeOff className="h-1.5 w-1.5" />
                    Ẩn
                  </span>
                )}
              </div>
            ) : isOwnPrivate ? (
              <div className="mb-0.5 flex flex-wrap items-center gap-0.5">
                <span className="inline-flex items-center gap-0.5 rounded-full border border-[#1b1424] bg-[#6d28d9] px-1.5 py-0 text-[7px] font-bold text-white">
                  <Lock className="h-1.5 w-1.5" />
                  Của bạn
                </span>
                {question.answer && (
                  <span className="inline-flex items-center gap-0.5 rounded-full border border-[#1b1424] bg-[#0d9488] px-1 py-0 text-[7px] font-bold text-white">
                    <CheckCircle2 className="h-1.5 w-1.5" />
                    Đã đáp
                  </span>
                )}
              </div>
            ) : null}

            {/* Crisp Sans Typography for compact legibility — ZERO sender name */}
            <p
              className={`font-sans text-[9.5px] leading-[1.24] font-medium [@media(min-height:840px)]:text-[10.5px] [@media(min-height:840px)]:leading-[1.28] ${
                adminMeta || isOwnPrivate ? "line-clamp-2" : "line-clamp-3"
              } ${isCrimson ? "text-[#fff8ea]" : "text-[#261718]"}`}
            >
              {question.content}
            </p>
          </div>

          {/* Bottom-right corner tiny festival charm */}
          <div className="relative z-10 flex items-end justify-end gap-1">
            {adminMeta && (
              <span
                className={`mr-auto truncate text-[8px] font-bold ${
                  isCrimson ? "text-[#ffe68a]" : "text-[#7a3f28]"
                }`}
              >
                {adminMeta.authorName}
              </span>
            )}
            <EnvelopeCornerCharm theme={theme} />
          </div>
        </div>
      </button>
    </div>
  );
}
