"use client";

import React, { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  swayPhase: number;
  swayAmp: number;
  swaySpeed: number;
  rotation: number;
  rotSpeed: number;
  flipPhase: number;
  flipSpeed: number;
  kind: "sakura" | "ember" | "star";
  opacity: number;
}

export function BlossomCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let paused = document.hidden;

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

    const count = width < 640 ? 24 : 42;
    const createParticle = (initial = false): Particle => {
      const roll = Math.random();
      const kind: Particle["kind"] =
        roll < 0.36 ? "sakura" : roll < 0.8 ? "ember" : "star";

      const isRising = kind === "ember" || kind === "star";
      return {
        x: Math.random() * width,
        y: initial
          ? Math.random() * height
          : isRising
            ? height + 15 + Math.random() * 50
            : -20 - Math.random() * 80,
        size:
          kind === "ember"
            ? 2 + Math.random() * 2.8
            : kind === "star"
              ? 3.8 + Math.random() * 3.2
              : 5 + Math.random() * 4.5,
        vx: isRising
          ? -0.15 + Math.random() * 0.32
          : 0.22 + Math.random() * 0.45,
        vy: isRising
          ? -(0.28 + Math.random() * 0.42)
          : 0.48 + Math.random() * 0.62,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.3 + Math.random() * 0.55,
        swaySpeed: 0.014 + Math.random() * 0.018,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.028 + Math.random() * 0.03,
        kind,
        opacity: isRising
          ? 0.48 + Math.random() * 0.44
          : 0.55 + Math.random() * 0.32,
      };
    };

    const particles: Particle[] = Array.from({ length: count }, () =>
      createParticle(true)
    );

    const onVisibility = () => {
      paused = document.hidden;
    };

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    const render = () => {
      if (!paused) {
        ctx.clearRect(0, 0, width, height);

        for (const p of particles) {
          p.swayPhase += p.swaySpeed;
          p.flipPhase += p.flipSpeed;
          p.rotation += p.rotSpeed;

          p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp;
          p.y += p.vy;

          if (p.kind === "ember") {
            if (p.y < -25 || p.x > width + 30 || p.x < -30) {
              Object.assign(p, createParticle(false));
            }
            const glow = 0.55 + 0.45 * Math.sin(p.flipPhase * 1.5);
            ctx.save();
            ctx.globalAlpha = p.opacity * glow;
            const g = ctx.createRadialGradient(
              p.x,
              p.y,
              0,
              p.x,
              p.y,
              p.size * 3.4
            );
            g.addColorStop(0, "#fff8d6");
            g.addColorStop(0.45, "#ffc84d");
            g.addColorStop(0.8, "rgba(255, 118, 56, 0.35)");
            g.addColorStop(1, "rgba(255, 102, 36, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 3.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            continue;
          }

          if (p.kind === "star") {
            if (p.y < -25 || p.x > width + 30 || p.x < -30) {
              Object.assign(p, createParticle(false));
            }
            const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(p.flipPhase));
            const s = p.size * (0.75 + 0.35 * twinkle);
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.globalAlpha = p.opacity * twinkle;
            ctx.fillStyle = "#fff4bd";
            ctx.beginPath();
            ctx.moveTo(0, -s);
            ctx.quadraticCurveTo(0, 0, s, 0);
            ctx.quadraticCurveTo(0, 0, 0, s);
            ctx.quadraticCurveTo(0, 0, -s, 0);
            ctx.quadraticCurveTo(0, 0, 0, -s);
            ctx.fill();
            ctx.restore();
            continue;
          }

          if (p.y > height + 30 || p.x > width + 40) {
            Object.assign(p, createParticle(false));
            if (Math.random() < 0.35) {
              p.x = -15;
              p.y = Math.random() * height * 0.45;
            }
          }

          const scaleY = 0.45 + 0.55 * Math.abs(Math.cos(p.flipPhase));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.scale(1, scaleY);
          ctx.globalAlpha = p.opacity;

          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(
            p.size * 0.9,
            -p.size * 0.65,
            p.size * 0.8,
            p.size * 0.65,
            0,
            p.size * 0.95
          );
          ctx.bezierCurveTo(
            -p.size * 0.8,
            p.size * 0.65,
            -p.size * 0.9,
            -p.size * 0.65,
            0,
            -p.size
          );
          ctx.fillStyle = "#ffb3c8";
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-10"
      aria-hidden="true"
    />
  );
}
