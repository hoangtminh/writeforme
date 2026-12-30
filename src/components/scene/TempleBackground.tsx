"use client";

import React, { useEffect, useRef } from "react";
import { FireworksCanvas } from "./FireworksCanvas";

function SwayingChochin({
  x,
  y,
  scale = 1,
  alt = false,
  color = "#ff6830",
  auraId = "lanternSoftAura",
}: {
  x: number;
  y: number;
  scale?: number;
  alt?: boolean;
  color?: string;
  auraId?: string;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <g className={alt ? "animate-lantern-alt" : "animate-lantern-slow"}>
        <circle
          cx="0"
          cy="24"
          r="34"
          fill={`url(#${auraId})`}
          className="animate-lantern-glow"
        />
        <line x1="0" y1="0" x2="0" y2="9" stroke="#141020" strokeWidth="2.4" />
        <rect
          x="-8"
          y="8"
          width="16"
          height="4.5"
          rx="1.8"
          fill="#1b1426"
          stroke="#ffd05b"
          strokeWidth="1.1"
        />
        <ellipse
          cx="0"
          cy="26"
          rx="14"
          ry="17"
          fill={color}
          stroke="#141020"
          strokeWidth="2.2"
        />
        <ellipse cx="0" cy="26" rx="8.5" ry="12" fill="#ffe488" opacity="0.82" />
        <path
          d="M-7.5 18 C-9.5 23, -9.5 29, -7.5 34"
          fill="none"
          stroke="#fffbe8"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <rect
          x="-7"
          y="41.5"
          width="14"
          height="4"
          rx="1.5"
          fill="#1b1426"
          stroke="#ffd05b"
          strokeWidth="1"
        />
        <path
          d="M-2.5 46 L-3.5 56 M0 46 L0 58 M2.5 46 L3.5 56"
          stroke="#ffd05b"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

/**
 * 4-Plane Traced 2.5D Parallax Japanese Matsuri Night Festival Scene:
 * - Plane 0 (z-sky,       0.20x): Deep indigo starry sky, horizon glow & drifting clouds
 * - Plane 1 (z-fireworks, 0.45x): Live animated Hanabi FireworksCanvas behind rooflines
 * - Plane 2 (z-street,    0.95x): Traced 1-point perspective Machiya houses, animated shoji
 *                                 doors/windows, swaying noren curtains, yatai stalls,
 *                                 shimmering wet cobblestone street & mid/far lantern strings
 * - Plane 3 (z-near,      2.20x): Foreground swaying overhead chochin garland, glowing wooden
 *                                 festival street lamp post & night sakura boughs
 */
export function TempleBackground() {
  const skyRef = useRef<HTMLDivElement | null>(null);
  const fireworksRef = useRef<HTMLDivElement | null>(null);
  const streetRef = useRef<HTMLDivElement | null>(null);
  const nearRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onScroll = () => {
      const scrollRatio = Math.min(window.scrollY / 900, 1);
      targetY = Math.max(-1, Math.min(1, targetY - scrollRatio * 0.3));
    };

    const tick = () => {
      curX += (targetX - curX) * 0.06;
      curY += (targetY - curY) * 0.06;

      if (skyRef.current) {
        skyRef.current.style.transform = `translate3d(${(-curX * 6).toFixed(2)}px, ${(-curY * 4).toFixed(2)}px, 0) scale(1.04)`;
      }
      if (fireworksRef.current) {
        fireworksRef.current.style.transform = `translate3d(${(-curX * 12).toFixed(2)}px, ${(-curY * 8).toFixed(2)}px, 0) scale(1.03)`;
      }
      if (streetRef.current) {
        streetRef.current.style.transform = `translate3d(${(-curX * 22).toFixed(2)}px, ${(-curY * 13).toFixed(2)}px, 0) scale(1.05)`;
      }
      if (nearRef.current) {
        nearRef.current.style.transform = `translate3d(${(-curX * 40).toFixed(2)}px, ${(-curY * 22).toFixed(2)}px, 0) scale(1.04)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0b1024]"
      aria-hidden="true"
    >
      {/* PLANE 0 (z-sky): Deep Twilight Indigo Sky, Stars & Drifting Clouds */}
      <div
        ref={skyRef}
        className="absolute inset-0 will-change-transform"
        style={{ transform: "scale(1.04)" }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 42% at 50% 68%, rgba(255, 162, 72, 0.34) 0%, rgba(168, 72, 62, 0.24) 36%, rgba(26, 36, 74, 0.65) 70%, #0a0f24 100%), linear-gradient(180deg, #080d20 0%, #131d3d 34%, #222d57 58%, #4b3146 74%, #241928 100%)",
          }}
        />

        <svg
          viewBox="0 0 1440 900"
          width={1440}
          height={900}
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="cloudNight" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#263462" stopOpacity="0.88" />
              <stop offset="72%" stopColor="#3c436b" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#d9895b" stopOpacity="0.52" />
            </linearGradient>
            <linearGradient id="cloudNightWarm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#323b68" stopOpacity="0.76" />
              <stop offset="100%" stopColor="#f2a25c" stopOpacity="0.48" />
            </linearGradient>
            <radialGradient id="horizonAmber" cx="50%" cy="66%" r="48%">
              <stop offset="0%" stopColor="#ffcb6b" stopOpacity="0.58" />
              <stop offset="45%" stopColor="#ff883b" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#ff883b" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Twinkling constellations */}
          {[
            { x: 110, y: 78, r: 1.5, d: "0s" },
            { x: 245, y: 52, r: 1.9, d: "-1.1s" },
            { x: 380, y: 110, r: 1.4, d: "-2.2s" },
            { x: 540, y: 64, r: 2.1, d: "-0.7s" },
            { x: 690, y: 88, r: 1.5, d: "-1.8s" },
            { x: 860, y: 54, r: 1.8, d: "-2.6s" },
            { x: 990, y: 118, r: 1.6, d: "-0.5s" },
            { x: 1110, y: 72, r: 2.1, d: "-1.4s" },
            { x: 1225, y: 105, r: 1.7, d: "-2.1s" },
            { x: 1345, y: 66, r: 2.2, d: "-0.9s" },
            { x: 1290, y: 192, r: 1.5, d: "-1.6s" },
            { x: 1155, y: 218, r: 1.8, d: "-0.3s" },
          ].map((s, idx) => (
            <circle
              key={idx}
              cx={s.x}
              cy={s.y}
              r={s.r}
              fill="#fff6d6"
              className="animate-firework-glint"
              style={{ animationDelay: s.d }}
            />
          ))}

          {/* Drifting twilight clouds catching warm glow underneath */}
          <g className="animate-cloud-slow">
            <path
              d="M -40 435 Q 60 365 155 390 Q 220 335 310 375 Q 380 355 430 415 L 430 490 L -40 490 Z"
              fill="url(#cloudNight)"
            />
            <path
              d="M 980 385 Q 1065 320 1165 348 Q 1235 280 1335 325 Q 1405 300 1480 360 L 1480 465 L 980 465 Z"
              fill="url(#cloudNight)"
            />
            <path
              d="M 460 470 Q 545 415 645 442 Q 725 398 825 438 Q 905 425 965 480 L 460 495 Z"
              fill="url(#cloudNightWarm)"
              opacity="0.72"
            />
          </g>

          {/* Warm horizon glow behind the festival street vanishing point */}
          <circle cx="720" cy="605" r="360" fill="url(#horizonAmber)" />
        </svg>
      </div>

      {/* PLANE 1 (z-fireworks): Live Animated Hanabi Canvas Sandwiched Behind Rooftops */}
      <div
        ref={fireworksRef}
        className="absolute inset-0 will-change-transform"
        style={{ transform: "scale(1.03)" }}
      >
        <FireworksCanvas />
      </div>

      {/* PLANE 2 (z-street): Traced Matsuri Machiya Houses, Animated Shoji Doors, Noren & Lantern Strings */}
      <div
        ref={streetRef}
        className="absolute inset-0 will-change-transform"
        style={{ transform: "scale(1.05)" }}
      >
        <svg
          viewBox="0 0 1440 900"
          width={1440}
          height={900}
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="machiyaRoof" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#263254" />
              <stop offset="65%" stopColor="#161d34" />
              <stop offset="100%" stopColor="#3b2628" />
            </linearGradient>
            <linearGradient id="machiyaWall" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#23141a" />
              <stop offset="60%" stopColor="#3d1f1d" />
              <stop offset="100%" stopColor="#5c2d22" />
            </linearGradient>
            <linearGradient id="machiyaWallRight" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#5e2e22" />
              <stop offset="45%" stopColor="#3c1e1d" />
              <stop offset="100%" stopColor="#211319" />
            </linearGradient>
            <linearGradient id="shojiGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff4be" />
              <stop offset="55%" stopColor="#ffbe52" />
              <stop offset="100%" stopColor="#e8792c" />
            </linearGradient>
            <linearGradient id="cobbleStreet" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffcf78" stopOpacity="0.88" />
              <stop offset="28%" stopColor="#a85e3a" stopOpacity="0.92" />
              <stop offset="72%" stopColor="#3a2534" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#1c1629" />
            </linearGradient>
            <linearGradient id="streetShimmer" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffe79e" stopOpacity="0.72" />
              <stop offset="55%" stopColor="#ffa242" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#ff8833" stopOpacity="0.06" />
            </linearGradient>
            <radialGradient id="lanternSoftAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffd86b" stopOpacity="0.46" />
              <stop offset="55%" stopColor="#ff8c33" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#ff8c33" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="awningRed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d9442b" />
              <stop offset="100%" stopColor="#8f1e18" />
            </linearGradient>
            <linearGradient id="awningCream" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffe5ad" />
              <stop offset="100%" stopColor="#d99a52" />
            </linearGradient>
          </defs>

          {/* Distant Festival Silhouettes & Warm Street Horizon */}
          <path
            d="M 430 620 L 430 565 L 545 552 L 545 620 Z M 895 620 L 895 548 L 1015 562 L 1015 620 Z"
            fill="#281d33"
            opacity="0.88"
          />
          {/* Distant Torii silhouette in festival haze */}
          <g transform="translate(678, 560)" opacity="0.72">
            <path d="M 0 12 Q 42 4 84 12 L 80 18 Q 42 12 4 18 Z" fill="#992b24" />
            <rect x="10" y="23" width="64" height="5" fill="#82221c" />
            <rect x="17" y="16" width="6" height="56" fill="#781f1a" />
            <rect x="61" y="16" width="6" height="56" fill="#781f1a" />
          </g>

          {/* WET COBBLESTONE FESTIVAL STREET (1-point perspective) */}
          <polygon
            points="540,625 900,625 1380,900 60,900"
            fill="url(#cobbleStreet)"
          />
          {/* Shimmering wet golden lantern reflections down the street */}
          <g className="animate-reflection">
            <polygon
              points="645,625 795,625 980,900 460,900"
              fill="url(#streetShimmer)"
            />
            {[660, 695, 738, 790, 848].map((y, idx) => (
              <ellipse
                key={idx}
                cx="720"
                cy={y}
                rx={65 + idx * 36}
                ry={4 + idx * 1.6}
                fill="#ffe599"
                opacity={0.34 - idx * 0.04}
              />
            ))}
          </g>
          {/* Perspective cobblestone mortar lines */}
          <g stroke="#1b1224" strokeOpacity="0.34" strokeWidth="1.6">
            <line x1="600" y1="625" x2="290" y2="900" />
            <line x1="660" y1="625" x2="505" y2="900" />
            <line x1="720" y1="625" x2="720" y2="900" />
            <line x1="780" y1="625" x2="935" y2="900" />
            <line x1="840" y1="625" x2="1150" y2="900" />
            <line x1="480" y1="668" x2="960" y2="668" />
            <line x1="395" y1="715" x2="1045" y2="715" />
            <line x1="290" y1="772" x2="1150" y2="772" />
            <line x1="165" y1="840" x2="1275" y2="840" />
          </g>

          {/* Distant glowing festival archway lights along the horizon */}
          <g opacity="0.72">
            {[630, 665, 700, 740, 775, 810].map((gx, idx) => (
              <circle
                key={idx}
                cx={gx}
                cy={624}
                r={5.5}
                fill="url(#lanternSoftAura)"
                className="animate-lantern-glow"
              />
            ))}
          </g>

          {/* =====================================================
              LEFT ROW: TRACED MACHIYA HOUSES + SHOJI DOORS + YATAI
              ===================================================== */}
          {/* Left Mid-Background House */}
          <g>
            <polygon
              points="285,465 510,545 510,720 285,785"
              fill="url(#machiyaWall)"
              stroke="#140f1e"
              strokeWidth="2.4"
            />
            <polygon
              points="250,455 525,542 505,560 245,492"
              fill="url(#machiyaRoof)"
              stroke="#140f1e"
              strokeWidth="2.4"
            />
            {/* Glowing upstairs shoji window (breathing light) */}
            <g className="animate-shoji-2">
              <polygon
                points="325,515 415,546 415,606 325,588"
                fill="url(#shojiGlow)"
                stroke="#211218"
                strokeWidth="2"
              />
              <line x1="355" y1="525" x2="355" y2="594" stroke="#3b1d18" strokeWidth="1.8" />
              <line x1="385" y1="536" x2="385" y2="600" stroke="#3b1d18" strokeWidth="1.8" />
              <line x1="325" y1="552" x2="415" y2="576" stroke="#3b1d18" strokeWidth="1.8" />
            </g>
            {/* Street-level Yatai stall on left */}
            <polygon
              points="280,650 475,622 490,660 295,698"
              fill="url(#awningRed)"
              stroke="#16101f"
              strokeWidth="2.2"
            />
            <g className="animate-shoji-1">
              <polygon
                points="300,694 468,662 468,724 300,765"
                fill="url(#shojiGlow)"
                opacity="0.88"
              />
            </g>
            {/* Stall wooden counter */}
            <polygon
              points="290,742 478,700 478,738 290,788"
              fill="#6e3222"
              stroke="#16101f"
              strokeWidth="2.2"
            />
          </g>

          {/* Left Foreground Two-Story Machiya House */}
          <g>
            <polygon
              points="-10,330 295,468 295,840 -10,910"
              fill="url(#machiyaWall)"
              stroke="#140f1e"
              strokeWidth="3"
            />
            {/* Upper curved tiled roof with tile ribs & warm under-eave rim */}
            <polygon
              points="-30,300 322,456 298,484 -30,362"
              fill="url(#machiyaRoof)"
              stroke="#140f1e"
              strokeWidth="3"
            />
            <g stroke="#0f1426" strokeWidth="1.8" opacity="0.65">
              <line x1="28" y1="326" x2="8" y2="374" />
              <line x1="86" y1="352" x2="64" y2="398" />
              <line x1="144" y1="378" x2="122" y2="420" />
              <line x1="202" y1="404" x2="180" y2="442" />
              <line x1="260" y1="429" x2="238" y2="462" />
            </g>
            <line
              x1="-25"
              y1="360"
              x2="296"
              y2="482"
              stroke="#ffba63"
              strokeWidth="2.4"
              opacity="0.55"
            />
            {/* Upstairs Glowing Shoji Lattice Windows */}
            <g className="animate-shoji-1">
              <polygon
                points="35,415 160,468 160,565 35,530"
                fill="url(#shojiGlow)"
                stroke="#1d111a"
                strokeWidth="2.4"
              />
              <line x1="76" y1="432" x2="76" y2="542" stroke="#3b1d18" strokeWidth="2.2" />
              <line x1="118" y1="450" x2="118" y2="554" stroke="#3b1d18" strokeWidth="2.2" />
              <line x1="35" y1="472" x2="160" y2="516" stroke="#3b1d18" strokeWidth="2.2" />
              <polygon
                points="182,478 268,514 268,596 182,572"
                fill="url(#shojiGlow)"
                stroke="#1d111a"
                strokeWidth="2.2"
              />
              <line x1="225" y1="496" x2="225" y2="584" stroke="#3b1d18" strokeWidth="2" />
            </g>
            {/* Lower eave awning over left sliding shoji doors */}
            <polygon
              points="-20,575 318,638 292,672 -20,624"
              fill="url(#awningCream)"
              stroke="#140f1e"
              strokeWidth="2.8"
            />
            {/* Red awning stripes */}
            <polygon points="35,585 72,592 56,636 18,630" fill="#d43924" opacity="0.82" />
            <polygon points="118,601 155,608 138,648 102,642" fill="#d43924" opacity="0.82" />
            <polygon points="200,616 236,623 218,661 182,655" fill="#d43924" opacity="0.82" />

            {/* Ground-floor Glowing Shoji Sliding Doors + Swaying Noren Curtains */}
            <g className="animate-shoji-3">
              <polygon
                points="22,645 256,680 256,832 22,882"
                fill="url(#shojiGlow)"
                stroke="#1a1019"
                strokeWidth="2.6"
              />
              {/* Shoji sliding door grid */}
              <line x1="100" y1="656" x2="100" y2="865" stroke="#3b1d18" strokeWidth="2.8" />
              <line x1="178" y1="668" x2="178" y2="848" stroke="#3b1d18" strokeWidth="2.8" />
              <line x1="22" y1="712" x2="256" y2="735" stroke="#3b1d18" strokeWidth="2.2" />
              <line x1="22" y1="775" x2="256" y2="788" stroke="#3b1d18" strokeWidth="2.2" />
            </g>
            {/* Swaying traditional Noren doorway curtains */}
            <g className="animate-noren">
              <polygon points="26,645 96,656 96,704 26,695" fill="#a8241d" stroke="#18101c" strokeWidth="2" />
              <polygon points="104,657 174,667 174,713 104,705" fill="#a8241d" stroke="#18101c" strokeWidth="2" />
              <polygon points="182,668 250,679 250,722 182,714" fill="#a8241d" stroke="#18101c" strokeWidth="2" />
              <circle cx="61" cy="675" r="7" fill="none" stroke="#ffd86b" strokeWidth="1.8" />
              <circle cx="139" cy="686" r="7" fill="none" stroke="#ffd86b" strokeWidth="1.8" />
              <circle cx="216" cy="696" r="6.5" fill="none" stroke="#ffd86b" strokeWidth="1.8" />
            </g>
          </g>

          {/* =====================================================
              RIGHT ROW: TRACED MACHIYA HOUSES + SHOJI DOORS + YATAI
              ===================================================== */}
          {/* Right Mid-Background House */}
          <g>
            <polygon
              points="1155,465 930,545 930,720 1155,785"
              fill="url(#machiyaWallRight)"
              stroke="#140f1e"
              strokeWidth="2.4"
            />
            <polygon
              points="1190,455 915,542 935,560 1195,492"
              fill="url(#machiyaRoof)"
              stroke="#140f1e"
              strokeWidth="2.4"
            />
            {/* Glowing upstairs shoji window */}
            <g className="animate-shoji-3">
              <polygon
                points="1115,515 1025,546 1025,606 1115,588"
                fill="url(#shojiGlow)"
                stroke="#211218"
                strokeWidth="2"
              />
              <line x1="1085" y1="525" x2="1085" y2="594" stroke="#3b1d18" strokeWidth="1.8" />
              <line x1="1055" y1="536" x2="1055" y2="600" stroke="#3b1d18" strokeWidth="1.8" />
              <line x1="1025" y1="576" x2="1115" y2="552" stroke="#3b1d18" strokeWidth="1.8" />
            </g>
            {/* Right Yatai stall */}
            <polygon
              points="1160,650 965,622 950,660 1145,698"
              fill="url(#awningCream)"
              stroke="#16101f"
              strokeWidth="2.2"
            />
            <g className="animate-shoji-2">
              <polygon
                points="1140,694 972,662 972,724 1140,765"
                fill="url(#shojiGlow)"
                opacity="0.88"
              />
            </g>
            <polygon
              points="1150,742 962,700 962,738 1150,788"
              fill="#6e3222"
              stroke="#16101f"
              strokeWidth="2.2"
            />
          </g>

          {/* Right Foreground Two-Story Machiya House (visible clearly beneath right panel!) */}
          <g>
            <polygon
              points="1450,330 1145,468 1145,840 1450,910"
              fill="url(#machiyaWallRight)"
              stroke="#140f1e"
              strokeWidth="3"
            />
            <polygon
              points="1470,300 1118,456 1142,484 1470,362"
              fill="url(#machiyaRoof)"
              stroke="#140f1e"
              strokeWidth="3"
            />
            <g stroke="#0f1426" strokeWidth="1.8" opacity="0.65">
              <line x1="1412" y1="326" x2="1432" y2="374" />
              <line x1="1354" y1="352" x2="1376" y2="398" />
              <line x1="1296" y1="378" x2="1318" y2="420" />
              <line x1="1238" y1="404" x2="1260" y2="442" />
              <line x1="1180" y1="429" x2="1202" y2="462" />
            </g>
            <line
              x1="1465"
              y1="360"
              x2="1144"
              y2="482"
              stroke="#ffba63"
              strokeWidth="2.4"
              opacity="0.55"
            />
            {/* Upstairs Glowing Shoji Windows with Kumiko Lattice */}
            <g className="animate-shoji-2">
              <polygon
                points="1405,415 1280,468 1280,565 1405,530"
                fill="url(#shojiGlow)"
                stroke="#1d111a"
                strokeWidth="2.4"
              />
              <line x1="1364" y1="432" x2="1364" y2="542" stroke="#3b1d18" strokeWidth="2.2" />
              <line x1="1322" y1="450" x2="1322" y2="554" stroke="#3b1d18" strokeWidth="2.2" />
              <line x1="1280" y1="516" x2="1405" y2="472" stroke="#3b1d18" strokeWidth="2.2" />
              <polygon
                points="1258,478 1172,514 1172,596 1258,572"
                fill="url(#shojiGlow)"
                stroke="#1d111a"
                strokeWidth="2.2"
              />
              <line x1="1215" y1="496" x2="1215" y2="584" stroke="#3b1d18" strokeWidth="2" />
            </g>
            {/* Lower tiled eave over right shoji doors */}
            <polygon
              points="1460,575 1122,638 1148,672 1460,624"
              fill="url(#machiyaRoof)"
              stroke="#140f1e"
              strokeWidth="2.8"
            />
            {/* Ground-floor Glowing Shoji Sliding Doors (Cửa lùa phát sáng động) */}
            <g className="animate-shoji-1">
              <polygon
                points="1418,645 1184,680 1184,832 1418,882"
                fill="url(#shojiGlow)"
                stroke="#1a1019"
                strokeWidth="2.6"
              />
              <line x1="1340" y1="656" x2="1340" y2="865" stroke="#3b1d18" strokeWidth="2.8" />
              <line x1="1262" y1="668" x2="1262" y2="848" stroke="#3b1d18" strokeWidth="2.8" />
              <line x1="1184" y1="735" x2="1418" y2="712" stroke="#3b1d18" strokeWidth="2.2" />
              <line x1="1184" y1="788" x2="1418" y2="775" stroke="#3b1d18" strokeWidth="2.2" />
            </g>
            {/* Swaying Noren Doorway Curtains on Right House */}
            <g className="animate-noren-alt">
              <polygon points="1414,645 1344,656 1344,704 1414,695" fill="#9c211b" stroke="#18101c" strokeWidth="2" />
              <polygon points="1336,657 1266,667 1266,713 1336,705" fill="#9c211b" stroke="#18101c" strokeWidth="2" />
              <polygon points="1258,668 1190,679 1190,722 1258,714" fill="#9c211b" stroke="#18101c" strokeWidth="2" />
              <circle cx="1379" cy="675" r="7" fill="none" stroke="#ffd86b" strokeWidth="1.8" />
              <circle cx="1301" cy="686" r="7" fill="none" stroke="#ffd86b" strokeWidth="1.8" />
              <circle cx="1224" cy="696" r="6.5" fill="none" stroke="#ffd86b" strokeWidth="1.8" />
            </g>
          </g>

          {/* =====================================================
              OVERHEAD DRAPED CHOCHIN LANTERN STRINGS ACROSS STREET
              ===================================================== */}
          {/* Far street lantern garland */}
          <path
            d="M 485 568 Q 720 606 955 568"
            fill="none"
            stroke="#161020"
            strokeWidth="2"
          />
          {[540, 600, 660, 720, 780, 840, 900].map((lx, idx) => {
            const t = (lx - 720) / 235;
            const ly = 588 - t * t * 18;
            return (
              <SwayingChochin
                key={`far-${idx}`}
                x={lx}
                y={ly}
                scale={0.38}
                alt={idx % 2 === 1}
                color={idx % 2 === 0 ? "#ffb83d" : "#ff652e"}
              />
            );
          })}

          {/* Mid-street catenary garland connecting left & right Machiya roofs */}
          <path
            d="M 275 492 Q 720 578 1165 492"
            fill="none"
            stroke="#161020"
            strokeWidth="2.8"
          />
          {[360, 445, 535, 625, 720, 815, 905, 995, 1080].map((lx, idx) => {
            const t = (lx - 720) / 445;
            const ly = 536 - t * t * 42;
            return (
              <SwayingChochin
                key={`mid-${idx}`}
                x={lx}
                y={ly}
                scale={0.62}
                alt={idx % 2 === 0}
                color={idx % 3 === 0 ? "#eb3a28" : idx % 3 === 1 ? "#ff9830" : "#ffd252"}
              />
            );
          })}

          {/* Side eaves swaying lanterns along left & right Machiya facades */}
          <SwayingChochin x={125} y={400} scale={0.78} color="#ff6029" />
          <SwayingChochin x={242} y={456} scale={0.7} alt color="#ffb83b" />
          <SwayingChochin x={1315} y={400} scale={0.78} alt color="#ff6029" />
          <SwayingChochin x={1198} y={456} scale={0.7} color="#ffb83b" />
        </svg>

        {/* Soft contrast veil behind right-side copy pocket so white display text reads effortlessly */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 46% 52% at 85% 42%, rgba(9, 14, 34, 0.56) 0%, rgba(11, 16, 38, 0.24) 55%, transparent 100%)",
          }}
        />
      </div>

      {/* PLANE 3 (z-near): Foreground Overhead Chochin Garland, Wooden Lamp Post & Night Sakura */}
      <div
        ref={nearRef}
        className="absolute inset-0 will-change-transform"
        style={{ transform: "scale(1.04)" }}
      >
        <svg
          viewBox="0 0 1440 900"
          width={1440}
          height={900}
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id="nearChochinAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffd86b" stopOpacity="0.48" />
              <stop offset="55%" stopColor="#ff8c33" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#ff8c33" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="lampGlassGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fffbe0" />
              <stop offset="55%" stopColor="#ffd15c" />
              <stop offset="100%" stopColor="#ff8c30" />
            </linearGradient>
          </defs>

          {/* Foreground draped lantern cord across top-right frame */}
          <path
            d="M 1015 -10 Q 1215 66 1460 12"
            fill="none"
            stroke="#120d1c"
            strokeWidth="3.6"
          />
          <SwayingChochin
            x={1115}
            y={22}
            scale={0.76}
            color="#ff5a2b"
            auraId="nearChochinAura"
          />
          <SwayingChochin
            x={1235}
            y={36}
            scale={0.84}
            alt
            color="#ffbe3b"
            auraId="nearChochinAura"
          />
          <SwayingChochin
            x={1358}
            y={26}
            scale={0.92}
            color="#eb3428"
            auraId="nearChochinAura"
          />

          {/* Foreground swaying Night Sakura bough from top-right edge */}
          <g className="animate-branch-right" style={{ transformOrigin: "1440px 0px" }}>
            <path
              d="M 1455 112 C 1385 136, 1320 156, 1255 190"
              fill="none"
              stroke="#161020"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d="M 1365 142 C 1340 118, 1305 112, 1270 120"
              fill="none"
              stroke="#161020"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {[
              { x: 1390, y: 125, r: 9.5 },
              { x: 1332, y: 118, r: 9 },
              { x: 1276, y: 122, r: 8 },
              { x: 1310, y: 162, r: 10 },
              { x: 1258, y: 186, r: 8.5 },
            ].map((b, i) => (
              <g key={i} transform={`translate(${b.x}, ${b.y})`}>
                {[0, 72, 144, 216, 288].map((deg) => (
                  <ellipse
                    key={deg}
                    cx="0"
                    cy={-b.r * 0.56}
                    rx={b.r * 0.44}
                    ry={b.r * 0.62}
                    fill={i % 2 === 0 ? "#ff9dbb" : "#ffc7d8"}
                    stroke="#241529"
                    strokeWidth="1.2"
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r={b.r * 0.28} fill="#ffe066" />
              </g>
            ))}
          </g>

          {/* Iconic Foreground Wooden Japanese Festival Street Lamp Post (right-bottom flank) */}
          <g transform="translate(1370, 560)">
            {/* Post */}
            <rect
              x="8"
              y="55"
              width="16"
              height="320"
              fill="#301618"
              stroke="#120d1b"
              strokeWidth="2.6"
            />
            {/* Glowing lamp housing */}
            <circle
              cx="16"
              cy="34"
              r="58"
              fill="url(#nearChochinAura)"
              className="animate-lantern-glow"
            />
            <polygon
              points="-18,12 16,-8 50,12 42,18 -10,18"
              fill="#232c4a"
              stroke="#120d1b"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <g className="animate-shoji-1">
              <rect
                x="-6"
                y="18"
                width="44"
                height="38"
                rx="2"
                fill="url(#lampGlassGlow)"
                stroke="#120d1b"
                strokeWidth="2.4"
              />
              <line x1="16" y1="18" x2="16" y2="56" stroke="#3b1b16" strokeWidth="2.2" />
              <line x1="-6" y1="37" x2="38" y2="37" stroke="#3b1b16" strokeWidth="2" />
            </g>
            <rect
              x="-10"
              y="55"
              width="52"
              height="7"
              rx="2"
              fill="#4d211b"
              stroke="#120d1b"
              strokeWidth="2.2"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
