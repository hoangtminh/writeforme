"use client";

import React, { useEffect, useRef } from "react";

interface Spark {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  twinkle: boolean;
  drag: number;
  gravity: number;
}

interface Rocket {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  targetY: number;
  palette: string[];
  kind: "chrysanthemum" | "willow" | "ring";
}

interface SkyFlash {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  color: string;
}

const PALETTES: string[][] = [
  ["#fff9db", "#ffd65c", "#ff9e36", "#ff622e"], // Golden amber Matsuri
  ["#fff4f8", "#ffb3cb", "#ff749d", "#ffd86b"], // Sakura coral & gold
  ["#fffbe6", "#ffe380", "#f5a623", "#ff7f32"], // Willow warm gold
  ["#f0f9ff", "#93e5ff", "#ffd66b", "#ff91a4"], // Starlight cyan & sakura
];

/**
 * Live 60fps Japanese Hanabi (Fireworks) Canvas rendered behind the traced
 * Matsuri rooftops (z-sandwiched between sky and street buildings).
 */
export function FireworksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduced = mq.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let paused = document.hidden;

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const flashes: SkyFlash[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const spawnBurst = (
      cx: number,
      cy: number,
      palette: string[],
      kind: Rocket["kind"],
      initialAgeSteps = 0
    ) => {
      const count = kind === "willow" ? 58 : kind === "ring" ? 64 : 74;
      const baseSpeed =
        width < 640
          ? 2.2 + Math.random() * 1.6
          : 3.1 + Math.random() * 2.2;

      flashes.push({
        x: cx,
        y: cy,
        radius: width < 640 ? 110 : 185,
        alpha: 0.24,
        color: palette[1],
      });

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const ringFactor =
          kind === "ring"
            ? i % 2 === 0
              ? 1.0
              : 0.56
            : 0.55 + Math.random() * 0.55;
        const speed = baseSpeed * ringFactor;

        const color =
          kind === "ring" && i % 2 === 1
            ? palette[3]
            : palette[Math.floor(Math.random() * palette.length)];

        const s: Spark = {
          x: cx,
          y: cy,
          prevX: cx,
          prevY: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.96,
          decay:
            kind === "willow"
              ? 0.0085 + Math.random() * 0.004
              : 0.012 + Math.random() * 0.006,
          size: kind === "willow" ? 1.8 : 1.7 + Math.random() * 1.1,
          color,
          twinkle: Math.random() > 0.35,
          drag: kind === "willow" ? 0.972 : 0.962,
          gravity: kind === "willow" ? 0.048 : 0.032,
        };

        // Pre-simulate age steps so initial bursts appear beautifully mid-bloom
        for (let step = 0; step < initialAgeSteps; step++) {
          s.prevX = s.x;
          s.prevY = s.y;
          s.vx *= s.drag;
          s.vy = s.vy * s.drag + s.gravity;
          s.x += s.vx;
          s.y += s.vy;
          s.alpha -= s.decay * 0.7;
        }

        if (s.alpha > 0.12) {
          sparks.push(s);
        }
      }
    };

    const launchRocket = () => {
      // Favor upper-left, center-top, and upper-right sky pockets above rooflines
      const lane = Math.random();
      const x =
        lane < 0.45
          ? width * (0.14 + Math.random() * 0.34)
          : lane < 0.8
            ? width * (0.48 + Math.random() * 0.24)
            : width * (0.76 + Math.random() * 0.18);
      const targetY = height * (0.1 + Math.random() * 0.26);
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const roll = Math.random();
      const kind: Rocket["kind"] =
        roll < 0.45 ? "chrysanthemum" : roll < 0.75 ? "willow" : "ring";

      rockets.push({
        x,
        y: height * 0.66,
        prevX: x,
        prevY: height * 0.66,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -(6.8 + Math.random() * 2.8),
        targetY,
        palette,
        kind,
      });
    };

    // Seed gorgeous immediate mid-bloom fireworks on initial paint
    spawnBurst(width * 0.34, height * 0.18, PALETTES[0], "chrysanthemum", 14);
    spawnBurst(width * 0.56, height * 0.24, PALETTES[1], "ring", 18);
    spawnBurst(width * 0.82, height * 0.16, PALETTES[2], "willow", 12);
    if (width >= 900) {
      spawnBurst(width * 0.18, height * 0.26, PALETTES[3], "chrysanthemum", 20);
    }

    const drawFrame = (advance: boolean) => {
      // Transparent trail fade keeps sky layer below crisp without darkening it
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = advance ? "rgba(0, 0, 0, 0.22)" : "rgba(0, 0, 0, 1)";
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = "lighter";

      // Soft sky illumination flashes behind bursting fireworks
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
        g.addColorStop(0, f.color);
        g.addColorStop(0.5, "rgba(255, 162, 66, 0.25)");
        g.addColorStop(1, "rgba(255, 162, 66, 0)");
        ctx.save();
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (advance) {
          f.alpha -= 0.011;
          f.radius += 1.4;
          if (f.alpha <= 0) flashes.splice(i, 1);
        }
      }

      // Rising rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        if (advance) {
          r.prevX = r.x;
          r.prevY = r.y;
          r.x += r.vx;
          r.y += r.vy;
          r.vy *= 0.985;
        }

        ctx.save();
        ctx.strokeStyle = "#ffe8a3";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(r.prevX, r.prevY);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        ctx.fillStyle = "#fffbe6";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (advance && (r.y <= r.targetY || r.vy > -1.4)) {
          spawnBurst(r.x, r.y, r.palette, r.kind, 0);
          rockets.splice(i, 1);
        }
      }

      // Burst sparks with glowing trailing streaks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        if (advance) {
          s.prevX = s.x;
          s.prevY = s.y;
          s.vx *= s.drag;
          s.vy = s.vy * s.drag + s.gravity;
          s.x += s.vx;
          s.y += s.vy;
          s.alpha -= s.decay;
        }

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker =
          s.twinkle && advance ? 0.72 + 0.28 * Math.random() : 1;
        const a = Math.max(0, s.alpha * flicker);

        // Luminous warm colored bloom trail (gives rich anime hanabi gold/coral glow)
        ctx.save();
        ctx.globalAlpha = a * 0.42;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size * 3.1;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Crisp inner colored streak
        ctx.globalAlpha = a;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size * 1.15;
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Warm ivory spark tip
        ctx.fillStyle = "#fff6cf";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.globalCompositeOperation = "source-over";
    };

    if (reduced) {
      drawFrame(false);
      window.addEventListener("resize", () => {
        resize();
        drawFrame(false);
      });
      return;
    }

    let lastLaunch = performance.now();
    let nextInterval = 1100;

    const onVisibility = () => {
      paused = document.hidden;
    };
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    const loop = (now: number) => {
      if (!paused) {
        if (now - lastLaunch > nextInterval && rockets.length < 3) {
          launchRocket();
          lastLaunch = now;
          nextInterval = 1050 + Math.random() * 1150;
        }
        drawFrame(true);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none h-full w-full"
      aria-hidden="true"
    />
  );
}
