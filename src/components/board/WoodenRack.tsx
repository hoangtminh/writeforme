"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { AdminQuestion, PublicQuestion } from "@/types/question";
import type { BoardPhysicsApi } from "@/hooks/usePendulumPhysics";
import { EmaPlaque } from "./EmaPlaque";

type AnyQuestion = PublicQuestion | AdminQuestion;

interface WoodenRackProps {
  questions: AnyQuestion[];
  isAdmin: boolean;
  newlyHungId: string | null;
  physics: BoardPhysicsApi;
  onSelectQuestion: (q: AnyQuestion) => void;
  onOpenAskModal: () => void;
}

function CuteMatsuriLantern({ side }: { side: "left" | "right" }) {
  return (
    <div
      className={`pointer-events-none absolute -bottom-8 z-30 hidden sm:block ${
        side === "left"
          ? "left-0.5 animate-lantern-slow"
          : "right-0.5 animate-lantern-alt"
      }`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 56 88"
        width={28}
        height={44}
        className="h-11 w-7 overflow-visible drop-shadow-[0_0_14px_rgba(255,184,66,0.68)]"
      >
        <line x1="28" y1="0" x2="28" y2="12" stroke="#181222" strokeWidth="2.8" />
        <rect
          x="19"
          y="11"
          width="18"
          height="5"
          rx="2"
          fill="#1b1426"
          stroke="#ffd05b"
          strokeWidth="1.4"
        />
        <ellipse
          cx="28"
          cy="35"
          rx="17"
          ry="20"
          fill="#ff6a2b"
          stroke="#181222"
          strokeWidth="2.4"
        />
        <ellipse cx="28" cy="34" rx="10" ry="13.5" fill="#ffe17d" opacity="0.88" />
        <path
          d="M18 25 C15 31, 15 38, 18 44"
          fill="none"
          stroke="#fffbe8"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <rect
          x="20"
          y="54"
          width="16"
          height="4.5"
          rx="2"
          fill="#1b1426"
          stroke="#ffd05b"
          strokeWidth="1.2"
        />
        <path
          d="M25 59 L23 76 M28 59 L28 79 M31 59 L33 76"
          stroke="#ffd05b"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/**
 * Richly Detailed Japanese Shrine Roof (Irimoya / Taisha style):
 * - Layered ridge beam (Omune) with Onigawara sculpted golden ridge-end finials & central crest
 * - Overlapping courses of curved Hongawara slate-indigo tiles with moonlight sheen & warm lantern rim
 * - Engraved round golden eave-end tiles (Nokimarugawara) with inner floral studs
 * - Deep shadowed soffit with double-tier white-tipped wood rafters & carved golden brackets (Tokyo)
 * - Traditional braided Shimenawa shrine rope & white Shide paper pendants under the center beam
 */
function OrnateMatsuriRoof() {
  const tileColumns = 23;
  const shideAnchors = [
    { x: 360, y: 126.5, cls: "animate-shide-1", flip: 1 },
    { x: 442, y: 130.5, cls: "animate-shide-2", flip: 1 },
    { x: 598, y: 130.5, cls: "animate-shide-3", flip: -1 },
    { x: 680, y: 126.5, cls: "animate-shide-4", flip: -1 },
  ];

  return (
    <div className="relative z-30 mx-auto w-full shrink-0 select-none">
      <svg
        viewBox="0 0 1040 132"
        width={1040}
        height={132}
        className="block h-auto w-full overflow-visible drop-shadow-[0_12px_24px_rgba(5,8,22,0.72)]"
        aria-hidden="true"
      >
        <defs>
          {/* Main kawara roof slope gradient: moonlight twilight blue-slate -> deep shadow -> warm lantern under-bounce */}
          <linearGradient id="kawaraSlope" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3c4c78" />
            <stop offset="28%" stopColor="#273357" />
            <stop offset="72%" stopColor="#161e36" />
            <stop offset="94%" stopColor="#281d2c" />
            <stop offset="100%" stopColor="#5e3229" />
          </linearGradient>
          {/* Ridge beam slate gradient */}
          <linearGradient id="ridgeBeamGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#526494" />
            <stop offset="50%" stopColor="#253052" />
            <stop offset="100%" stopColor="#13192d" />
          </linearGradient>
          {/* Gilded brass/gold trim gradient */}
          <linearGradient id="shrineGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff7c2" />
            <stop offset="45%" stopColor="#ffd257" />
            <stop offset="85%" stopColor="#d9871c" />
            <stop offset="100%" stopColor="#99520e" />
          </linearGradient>
          {/* Deep vermilion shrine fascia & soffit */}
          <linearGradient id="soffitShadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2b0f14" />
            <stop offset="45%" stopColor="#691f1a" />
            <stop offset="100%" stopColor="#993224" />
          </linearGradient>
          {/* Braided golden-straw Shimenawa rope */}
          <linearGradient id="shimenawaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff0ad" />
            <stop offset="55%" stopColor="#e3b145" />
            <stop offset="100%" stopColor="#9c6818" />
          </linearGradient>
          {/* Soft warm Washi paper shading for draped Shide ribbons */}
          <linearGradient id="shidePaperGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="58%" stopColor="#fff9ee" />
            <stop offset="100%" stopColor="#efe0c6" />
          </linearGradient>
        </defs>

        {/* 1. GENTLY CURVED UPPER RIDGE BEAM (Sori Omune) & ROUNDED ONIGAWARA END FINIALS */}
        {/* Left rounded cloud-scroll Onigawara finial */}
        <path
          d="M 118 37 C 103 27, 105 12, 120 10 C 129 9, 137 15, 139 24 C 141 30, 144 33, 140 39 C 134 43, 124 41, 118 37 Z"
          fill="url(#shrineGold)"
          stroke="#120e1b"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="122" cy="19.5" r="3.2" fill="#fff8d6" />

        {/* Right rounded cloud-scroll Onigawara finial */}
        <path
          d="M 922 37 C 937 27, 935 12, 920 10 C 911 9, 903 15, 901 24 C 899 30, 896 33, 900 39 C 906 43, 916 41, 922 37 Z"
          fill="url(#shrineGold)"
          stroke="#120e1b"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="918" cy="19.5" r="3.2" fill="#fff8d6" />

        {/* Softly curved main ridge beam */}
        <path
          d="M 134 24 Q 520 33 906 24 C 910 24, 910 36, 906 37 Q 520 46 134 37 C 130 36, 130 24, 134 24 Z"
          fill="url(#ridgeBeamGrad)"
          stroke="#120e1b"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {/* Curved golden top rail along ridge */}
        <path
          d="M 132 19 Q 520 28 908 19 C 911 19, 911 24.5, 908 25 Q 520 34 132 25 C 129 24.5, 129 19, 132 19 Z"
          fill="url(#shrineGold)"
          stroke="#120e1b"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {Array.from({ length: 15 }).map((_, idx) => {
          const t = idx / 14;
          const cx = 168 + t * 704;
          const cy = 30.5 + 17 * t * (1 - t);
          return (
            <circle
              key={`stud-${idx}`}
              cx={cx}
              cy={cy}
              r="2.2"
              fill="#ffe078"
              opacity="0.88"
            />
          );
        })}

        {/* Central Shrine Golden Emblem (Rounded Cloud Scrollwork & Medallion) */}
        <g transform="translate(520, 27)">
          <path
            d="M -96 7 C -74 -6, -48 -5, -31 7 M 96 7 C 74 -6, 48 -5, 31 7"
            fill="none"
            stroke="url(#shrineGold)"
            strokeWidth="5.4"
            strokeLinecap="round"
          />
          <path
            d="M -34 9 C -26 -6, -14 -13, 0 -13 C 14 -13, 26 -6, 34 9 C 22 11, -22 11, -34 9 Z"
            fill="url(#shrineGold)"
            stroke="#120e1b"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle
            cx="0"
            cy="-2"
            r="14"
            fill="url(#shrineGold)"
            stroke="#120e1b"
            strokeWidth="2.6"
          />
          <circle cx="0" cy="-2" r="7" fill="#d43022" stroke="#120e1b" strokeWidth="1.4" />
          <circle cx="-2.2" cy="-4.4" r="2.1" fill="#fff8d6" />
        </g>

        {/* 2. CURVED UNDER-EAVE SOFFIT & ROUNDED RAFTERS (rendered behind eaves so golden eave tiles sit cleanly in front) */}
        <path
          d="M 38 96 Q 520 105 1002 96 L 1002 117 Q 1002 121 998 121 L 42 121 Q 38 121 38 117 Z"
          fill="url(#soffitShadow)"
          stroke="#120e1b"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M 42 99 Q 520 107.5 998 99"
          fill="none"
          stroke="#ffcf5c"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.72"
        />

        {Array.from({ length: 24 }).map((_, idx) => {
          const frac = idx / 23;
          const arch = 2 * frac * (1 - frac) * 3.2;
          return (
            <rect
              key={`rafter-top-${idx}`}
              x={56 + idx * 39.6}
              y={102 + arch}
              width="8"
              height="4.6"
              rx="2.2"
              fill="#d9c6a3"
              stroke="#120e1b"
              strokeWidth="1.2"
            />
          );
        })}

        {Array.from({ length: 20 }).map((_, idx) => {
          const rx = 62 + idx * 47.4;
          return (
            <g key={`rafter-${idx}`}>
              <rect
                x={rx}
                y="108.2"
                width="13"
                height="10.2"
                rx="3.2"
                fill="#fff6e3"
                stroke="#120e1b"
                strokeWidth="1.8"
              />
              <rect x={rx + 2.5} y="109.8" width="8" height="2.6" rx="1.2" fill="#ffffff" />
            </g>
          );
        })}

        {/* 3. SOFTLY CURVED KAWARA TILED ROOF SLOPE (Sori Concave Curve + Rounded Wingtips) */}
        <path
          d="M 134 37
             Q 520 45 906 37
             C 942 54, 984 70, 1026 77
             C 1037 79, 1038 88, 1026 91
             C 996 97, 962 98, 926 96
             Q 520 105 114 96
             C 78 98, 44 97, 14 91
             C 2 88, 3 79, 14 77
             C 56 70, 98 54, 134 37 Z"
          fill="url(#kawaraSlope)"
          stroke="#120e1b"
          strokeWidth="3.4"
          strokeLinejoin="round"
        />

        {/* Curved horizontal overlapping tile course steps (gentle arc matching roof sori) */}
        <path d="M 102 52 Q 520 60 938 52" fill="none" stroke="#0f1426" strokeWidth="1.8" opacity="0.62" />
        <path d="M 102 53.8 Q 520 61.8 938 53.8" fill="none" stroke="#7b93c9" strokeWidth="1.1" opacity="0.34" />
        <path d="M 68 68 Q 520 77 972 68" fill="none" stroke="#0f1426" strokeWidth="1.9" opacity="0.66" />
        <path d="M 68 69.8 Q 520 78.8 972 69.8" fill="none" stroke="#7b93c9" strokeWidth="1.1" opacity="0.3" />
        <path d="M 34 83 Q 520 93 1006 83" fill="none" stroke="#0f1426" strokeWidth="2" opacity="0.7" />
        <path d="M 34 84.8 Q 520 94.8 1006 84.8" fill="none" stroke="#ffb866" strokeWidth="1.2" opacity="0.38" />

        {/* Gently scalloped curved Kawara barrel tile ribs + unclipped arched Nokimarugawara eave tiles */}
        {Array.from({ length: tileColumns }).map((_, idx) => {
          const frac = idx / (tileColumns - 1);
          const archCurve = 2 * frac * (1 - frac);
          const xTop = 142 + frac * 756;
          const yTop = 37 + archCurve * 8;
          const xBot = 92 + frac * 856;
          const yBot = 94.5 + archCurve * 8.5;
          const xCtrl = xTop + (xBot - xTop) * 0.36;
          const yCtrl = yTop + (yBot - yTop) * 0.58;

          const nextFrac = (idx + 1) / (tileColumns - 1);
          const nextBotX = 92 + nextFrac * 856;
          const nextBotY = 94.5 + 2 * nextFrac * (1 - nextFrac) * 8.5;

          return (
            <g key={`tile-${idx}`}>
              {idx < tileColumns - 1 && (
                <path
                  d={`M ${xBot + 4} ${yBot - 2} Q ${(xBot + nextBotX) / 2} ${(yBot + nextBotY) / 2 + 4.5} ${nextBotX - 4} ${nextBotY - 2}`}
                  fill="none"
                  stroke="#6f87bd"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  opacity="0.38"
                />
              )}
              <path
                d={`M ${xTop} ${yTop} Q ${xCtrl} ${yCtrl} ${xBot} ${yBot - 1}`}
                fill="none"
                stroke="#0c1020"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d={`M ${xTop - 1.5} ${yTop} Q ${xCtrl - 1.5} ${yCtrl} ${xBot - 1.5} ${yBot - 2}`}
                fill="none"
                stroke="#6b80b5"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.46"
              />
              <circle
                cx={xBot}
                cy={yBot}
                r="5.4"
                fill="url(#shrineGold)"
                stroke="#120e1b"
                strokeWidth="1.8"
              />
              <circle cx={xBot} cy={yBot} r="2.1" fill="#8f301e" />
            </g>
          );
        })}

        {/* Softly rounded sweeping gilded corner hip ridges */}
        <path
          d="M 134 36 C 98 53, 56 69, 14 76 C 4 78, 3 87, 14 89 C 28 91, 43 90, 56 85 C 88 73, 114 56, 138 43 C 141 40, 138 35, 134 36 Z"
          fill="url(#shrineGold)"
          stroke="#120e1b"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M 906 36 C 942 53, 984 69, 1026 76 C 1036 78, 1037 87, 1026 89 C 1012 91, 997 90, 984 85 C 952 73, 926 56, 902 43 C 899 40, 902 35, 906 36 Z"
          fill="url(#shrineGold)"
          stroke="#120e1b"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Softly rounded golden wind bells (Furin) suspended from wingtips */}
        <g stroke="#120e1b" strokeWidth="1.5" strokeLinejoin="round">
          <line x1="17" y1="90" x2="17" y2="98" stroke="#ffd86b" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 11 103 C 11 97.5, 23 97.5, 23 103 Q 17 106 11 103 Z" fill="url(#shrineGold)" />
          <line x1="1023" y1="90" x2="1023" y2="98" stroke="#ffd86b" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 1017 103 C 1017 97.5, 1029 97.5, 1029 103 Q 1023 106 1017 103 Z" fill="url(#shrineGold)" />
        </g>

        {/* Softly curved carved Tokyo bracket capitals sitting seamlessly over Left & Right Pillars */}
        <g stroke="#120e1b" strokeWidth="2.4" strokeLinejoin="round">
          <path
            d="M 34 120 L 76 120 C 76 126, 72 131, 65 132 L 41 132 C 36 131, 34 126, 34 120 Z"
            fill="#8c2d20"
          />
          <rect x="42" y="123.5" width="26" height="4.2" rx="2" fill="url(#shrineGold)" strokeWidth="1.3" />
          <path
            d="M 964 120 L 1006 120 C 1006 126, 1004 131, 999 132 L 975 132 C 968 131, 964 126, 964 120 Z"
            fill="#8c2d20"
          />
          <rect x="972" y="123.5" width="26" height="4.2" rx="2" fill="url(#shrineGold)" strokeWidth="1.3" />
        </g>

        {/* 4. BRAIDED SHIMENAWA ROPE, SWAYING GOLDEN SUZU BELL & DRAPED SWAYING WHITE SHIDE STREAMERS */}
        <g>
          <path
            d="M 272 119 Q 520 146 768 119 Q 520 128 272 119 Z"
            fill="url(#shimenawaGrad)"
            stroke="#120e1b"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <g stroke="#7a4910" strokeWidth="1.7" strokeLinecap="round" opacity="0.72">
            {[318, 353, 388, 423, 458, 493, 528, 563, 598, 633, 668, 703].map((sx, idx) => (
              <path key={idx} d={`M ${sx} 122 Q ${sx + 5} 127 ${sx + 10} 132`} fill="none" />
            ))}
          </g>
          <rect x="274" y="117" width="8.5" height="9" rx="3" fill="#d93223" stroke="#120e1b" strokeWidth="1.5" />
          <rect x="757.5" y="117" width="8.5" height="9" rx="3" fill="#d93223" stroke="#120e1b" strokeWidth="1.5" />

          {/* Draped, softly folded asymmetric white Shide ribbons swaying gently like hanging plaques */}
          {shideAnchors.map(({ x, y, cls, flip }, idx) => (
            <g key={`shide-${idx}`} transform={`translate(${x}, ${y})`}>
              <g className={cls}>
                <g transform={`scale(${flip}, 1)`}>
                  {/* Small crimson binding knot on the rope */}
                  <circle cx="0" cy="0" r="2.5" fill="#d93223" stroke="#120e1b" strokeWidth="1.2" />
                  {/* Classic softly folded cascading Washi Shide streamer (rounded bends, gentle droop) */}
                  <path
                    d="M -2.6 1
                       C -4.6 4.2, -6.8 6.8, -7.4 9.5
                       Q -7.9 11.4 -5.8 11.4
                       L -2.6 11.1
                       C -0.8 14, 0.8 16.8, 1.5 19.3
                       L -1.4 19.5
                       C -3 22.8, -4.3 26.2, -4.5 29.2
                       Q -4.4 31.4 -2 31.4
                       C 0.4 31.4, 2 30.2, 2.8 28.6
                       C 4.1 26, 5.5 22.8, 6.4 20
                       Q 7.8 19.2 7.4 17.2
                       C 6.5 14, 4.6 11, 2.4 8.4
                       C 3.6 5.8, 4 3.2, 3 1 Z"
                    fill="url(#shidePaperGrad)"
                    stroke="#120e1b"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  {/* Delicate paper crease lines along folds */}
                  <path
                    d="M -5.4 10.6 Q -1.2 10.4 2 8.8 M -1.2 19.4 Q 2.4 19.2 6 18.2"
                    fill="none"
                    stroke="#d4c2a4"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                </g>
              </g>
            </g>
          ))}

          {/* Center Golden Shrine Suzu Bell with gentle breeze sway */}
          <g transform="translate(520, 132)">
            <g className="animate-suzu-sway">
              <circle cx="0" cy="0" r="3.8" fill="#d93223" stroke="#120e1b" strokeWidth="1.5" />
              <circle cx="0" cy="10" r="8.5" fill="url(#shrineGold)" stroke="#120e1b" strokeWidth="2" />
              <path d="M -5.8 10 Q 0 11.8 5.8 10" fill="none" stroke="#4d240b" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="-2.5" cy="6.5" r="2.1" fill="#fffbe6" opacity="0.88" />
            </g>
          </g>
        </g>
      </svg>

      <CuteMatsuriLantern side="left" />
      <CuteMatsuriLantern side="right" />
    </div>
  );
}

export function WoodenRack({
  questions,
  isAdmin,
  newlyHungId,
  physics,
  onSelectQuestion,
  onOpenAskModal,
}: WoodenRackProps) {
  const [page, setPage] = useState(1);
  const [colsPerRow, setColsPerRow] = useState(6);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [slideDir, setSlideDir] = useState<"next" | "prev" | null>(null);
  const [slideNonce, setSlideNonce] = useState(0);

  useEffect(() => {
    const updateGrid = () => {
      const w = window.innerWidth;
      if (w < 640) {
        setColsPerRow(2);
        setRowsPerPage(5);
      } else if (w < 1024) {
        setColsPerRow(4);
        setRowsPerPage(5);
      } else {
        setColsPerRow(w >= 1660 ? 7 : 6);
        setRowsPerPage(5); // Always 5 rows on Desktop as requested
      }
    };
    updateGrid();
    window.addEventListener("resize", updateGrid);
    return () => window.removeEventListener("resize", updateGrid);
  }, []);

  const itemsPerPage = colsPerRow * rowsPerPage;
  const totalPages = Math.max(1, Math.ceil(questions.length / itemsPerPage));
  const safePage = Math.min(page, totalPages);
  const hasPrev = safePage > 1;
  const hasNext = safePage < totalPages;

  useEffect(() => {
    if (newlyHungId) {
      setPage(1);
      setSlideDir("prev");
      setSlideNonce((n) => n + 1);
    }
  }, [newlyHungId]);

  const pageQuestions = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return questions.slice(start, start + itemsPerPage);
  }, [questions, safePage, itemsPerPage]);

  const rows = useMemo(() => {
    const result: AnyQuestion[][] = [];
    for (let i = 0; i < pageQuestions.length; i += colsPerRow) {
      result.push(pageQuestions.slice(i, i + colsPerRow));
    }
    return result;
  }, [pageQuestions, colsPerRow]);

  const handlePageChange = (nextPage: number, direction: "next" | "prev") => {
    if (nextPage === safePage || nextPage < 1 || nextPage > totalPages) return;
    setSlideDir(direction);
    setSlideNonce((n) => n + 1);
    setPage(nextPage);
    window.setTimeout(() => {
      physics.triggerBreezeGust();
    }, 180);
  };

  const slideAnimClass =
    slideDir === "next"
      ? "animate-board-next"
      : slideDir === "prev"
        ? "animate-board-prev"
        : "";

  return (
    <section
      aria-label="Bảng treo phong thư hội chợ đêm"
      className="relative flex w-full flex-col lg:h-full lg:max-h-[calc(100dvh-6px)] lg:justify-end"
    >
      {/* 1. Detailed Japanese Kawara Shrine Roof with Shimenawa */}
      <OrnateMatsuriRoof />

      {/* 2. Timber Shrine Frame tucked seamlessly up into roof Tokyo bracket capitals (ZERO gap) */}
      <div className="relative mx-auto -mt-1 flex w-[92%] flex-1 items-stretch sm:-mt-1.5">
        {/* Left Shrine Pillar */}
        <div className="anime-pillar relative z-20 w-3.5 shrink-0 sm:w-5">
          <div className="absolute inset-x-0 top-[14%] h-2.5 border-y-2 border-[#16111f] bg-gradient-to-r from-[#c47a1b] via-[#ffe078] to-[#a86214]" />
          <div className="absolute inset-x-0 bottom-8 h-2.5 border-y-2 border-[#16111f] bg-gradient-to-r from-[#c47a1b] via-[#ffe078] to-[#a86214]" />
        </div>

        {/* Center Translucent Twilight-Amber Interior with Reserved Left & Right Button Lanes */}
        <div className="anime-rack-interior relative flex flex-1 flex-col justify-start overflow-hidden px-7 pb-2.5 pt-4 sm:px-9 sm:pb-3 sm:pt-5">
          {/* Left Side Reserved Space — renders Previous button ONLY when a previous page exists */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-30 flex w-7 items-center justify-center sm:w-9">
            {hasPrev && (
              <button
                type="button"
                onClick={() => handlePageChange(safePage - 1, "prev")}
                aria-label="Trang trước"
                title={`Trang trước (${safePage - 1}/${totalPages})`}
                className="pointer-events-auto inline-flex h-8 w-6 cursor-pointer items-center justify-center rounded-full border-2 border-[#16111f] bg-[#ffd05b] text-[#261614] shadow-[0_2.5px_0_#16111f,0_4px_12px_rgba(6,9,24,0.55)] transition hover:scale-105 hover:bg-[#ffe38a] active:translate-y-0.5 sm:h-9 sm:w-7"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Right Side Reserved Space — renders Next button ONLY when a next page exists */}
          <div className="pointer-events-none absolute inset-y-0 right-0 z-30 flex w-7 items-center justify-center sm:w-9">
            {hasNext && (
              <button
                type="button"
                onClick={() => handlePageChange(safePage + 1, "next")}
                aria-label="Trang tiếp theo"
                title={`Trang tiếp theo (${safePage + 1}/${totalPages})`}
                className="pointer-events-auto inline-flex h-8 w-6 cursor-pointer items-center justify-center rounded-full border-2 border-[#16111f] bg-[#e03c28] text-[#fff8ea] shadow-[0_2.5px_0_#16111f,0_4px_12px_rgba(6,9,24,0.55)] transition hover:scale-105 hover:brightness-110 active:translate-y-0.5 sm:h-9 sm:w-7"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>

          {rows.length === 0 ? (
            <div className="relative my-auto flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#ffd05b]/40 bg-[#141b36]/80 px-5 py-10 text-center">
              <p className="font-display text-xl font-bold text-[#ffe9b3]">
                Bảng phong thư đang chờ câu hỏi đầu tiên
              </p>
              <p className="mt-1.5 max-w-sm text-xs text-[#cfd8f3]">
                Hãy viết một phong thư gửi lên bảng — câu hỏi công khai sẽ treo ngay tại đây.
              </p>
              <button
                type="button"
                onClick={onOpenAskModal}
                className="anime-btn-primary mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold text-[#fffdf5]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#ffe36e]" />
                <span>Viết tấm thiệp đầu tiên</span>
              </button>
            </div>
          ) : (
            /* Always render all `rowsPerPage` (5) horizontal rails top-to-bottom so partial pages hang from the top down! */
            <div
              key={slideNonce}
              className={`board-perspective flex flex-1 flex-col justify-between gap-1.5 [@media(min-height:840px)]:gap-2 ${slideAnimClass}`}
            >
              {Array.from({ length: rowsPerPage }).map((_, rowIndex) => {
                const rowItems = rows[rowIndex] ?? [];
                return (
                  <div
                    key={rowIndex}
                    className="relative min-h-[82px] flex-1 [@media(min-height:840px)]:min-h-[96px]"
                  >
                    {/* Top horizontal hanging rail spanning full width edge-to-edge into BOTH pillars */}
                    <div
                      className="anime-beam pointer-events-none absolute top-0 -left-8 -right-8 z-0 h-2.5 border-x-0 sm:-left-10 sm:-right-10 sm:h-3"
                      aria-hidden="true"
                    />
                    {/* Secondary horizontal wooden slat touching BOTH pillars */}
                    <div
                      className="pointer-events-none absolute top-[58%] -left-8 -right-8 z-0 h-2 border-y border-[#16111f]/70 bg-gradient-to-b from-[#6e2a1e]/85 to-[#3d1511]/85 sm:-left-10 sm:-right-10"
                      aria-hidden="true"
                    />

                    {rowItems.length > 0 && (
                      <div
                        className="relative z-10 grid gap-x-1 gap-y-1 sm:gap-x-1.5"
                        style={{
                          gridTemplateColumns: `repeat(${colsPerRow}, minmax(0, 1fr))`,
                        }}
                      >
                        {rowItems.map((q, colIndex) => (
                          <EmaPlaque
                            key={q.id}
                            question={q}
                            row={rowIndex}
                            col={colIndex}
                            isAdmin={isAdmin}
                            isNewlyHung={q.id === newlyHungId}
                            physics={physics}
                            onSelect={onSelectQuestion}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Shrine Pillar */}
        <div className="anime-pillar relative z-20 w-3.5 shrink-0 sm:w-5">
          <div className="absolute inset-x-0 top-[14%] h-2.5 border-y-2 border-[#16111f] bg-gradient-to-r from-[#c47a1b] via-[#ffe078] to-[#a86214]" />
          <div className="absolute inset-x-0 bottom-8 h-2.5 border-y-2 border-[#16111f] bg-gradient-to-r from-[#c47a1b] via-[#ffe078] to-[#a86214]" />
        </div>
      </div>

      {/* 3. Lower Crossbeam & Stone Pillar Footings aligned with w-[92%] */}
      <div className="relative z-20 mx-auto w-[92%] shrink-0">
        <div className="anime-beam h-2.5 w-full rounded-none sm:h-3" />
        <div className="flex items-end justify-between">
          <div className="flex flex-col items-center">
            <div className="anime-pillar h-2 w-3.5 sm:h-2.5 sm:w-5" />
            <div className="anime-stone h-2.5 w-6 rounded-t-xs rounded-b-none sm:h-3 sm:w-8" />
          </div>
          <div className="flex flex-col items-center">
            <div className="anime-pillar h-2 w-3.5 sm:h-2.5 sm:w-5" />
            <div className="anime-stone h-2.5 w-6 rounded-t-xs rounded-b-none sm:h-3 sm:w-8" />
          </div>
        </div>
      </div>
    </section>
  );
}
