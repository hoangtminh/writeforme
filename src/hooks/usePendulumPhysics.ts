"use client";

import { useCallback, useEffect, useRef } from "react";

interface PlaquePhysicsState {
  id: string;
  el: HTMLElement;
  row: number;
  col: number;
  baseRoll: number;
  phase: number;
  mass: number;
  rx: number;
  ry: number;
  rz: number;
  tz: number;
  vrx: number;
  vry: number;
  vrz: number;
  vtz: number;
  hovered: boolean;
  hoverRx: number;
  hoverRy: number;
  hoverRz: number;
  lastPointerX: number;
  lastPointerY: number;
  lastDx: number;
  lastDy: number;
  lastImpulseAt: number;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export interface BoardPhysicsApi {
  register: (
    id: string,
    el: HTMLElement | null,
    row: number,
    col: number,
    isNewDrop?: boolean
  ) => void;
  handlePointerEnter: (
    id: string,
    clientX: number,
    clientY: number
  ) => void;
  handlePointerMove: (
    id: string,
    rect: DOMRect,
    clientX: number,
    clientY: number
  ) => void;
  handlePointerLeave: (id: string) => void;
  triggerBreezeGust: () => void;
}

export function useBoardPendulumPhysics(): BoardPhysicsApi {
  const mapRef = useRef<Map<string, PlaquePhysicsState>>(new Map());
  const reducedMotionRef = useRef(false);
  const gustBoostRef = useRef(0);

  // Smoothly smoothed global cursor velocity for graceful directional brushing
  const globalPointerRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    time: 0,
    initialized: false,
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener("change", onChange);

    const onGlobalPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      const gp = globalPointerRef.current;
      if (gp.initialized) {
        const elapsed = Math.max(6, now - gp.time);
        const instVx = clamp(((e.clientX - gp.x) / elapsed) * 16.67, -45, 45);
        const instVy = clamp(((e.clientY - gp.y) / elapsed) * 16.67, -45, 45);
        // Stronger smoothing filter so velocity changes feel silky rather than jerky
        gp.vx = gp.vx * 0.55 + instVx * 0.45;
        gp.vy = gp.vy * 0.55 + instVy * 0.45;
      }
      gp.x = e.clientX;
      gp.y = e.clientY;
      gp.time = now;
      gp.initialized = true;
    };

    window.addEventListener("pointermove", onGlobalPointerMove, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.032);
      lastTime = now;
      const t = now / 1000;

      // Smooth decay for manual breeze gust
      if (gustBoostRef.current > 0.001) {
        gustBoostRef.current *= Math.pow(0.28, dt);
      } else {
        gustBoostRef.current = 0;
      }

      if (now - globalPointerRef.current.time > 90) {
        globalPointerRef.current.vx *= Math.pow(0.08, dt);
        globalPointerRef.current.vy *= Math.pow(0.08, dt);
      }

      const reduced = reducedMotionRef.current;

      mapRef.current.forEach((p) => {
        if (reduced) {
          const rx = p.hovered ? p.hoverRx * 0.3 : 0;
          const ry = p.hovered ? p.hoverRy * 0.3 : 0;
          const tz = p.hovered ? 8 : 0;
          p.el.style.transform = `translate3d(0, 0, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${p.baseRoll.toFixed(2)}deg)`;
          return;
        }

        // Livelier, fluid ambient festival breeze (~35% quicker & silkier than before)
        const wave = Math.sin(t * 0.82 - p.col * 0.58 - p.row * 0.3);
        const gustEnvelope = Math.pow(Math.max(0, wave), 2);
        const extraGust =
          gustBoostRef.current *
          (0.65 + 0.35 * Math.sin(t * 3.6 - p.col * 0.72));

        const ambientRz =
          p.baseRoll +
          Math.sin(t * 1.65 + p.phase) * 2.1 +
          Math.sin(t * 2.75 + p.phase * 1.6) * 0.65 +
          (gustEnvelope * 3.2 + extraGust * 6.5);

        const ambientRx =
          Math.sin(t * 1.35 + p.phase * 1.3) * 2.2 +
          (gustEnvelope * 3.6 + extraGust * 6.5);

        const ambientRy =
          Math.cos(t * 1.25 + p.phase) * 1.55 +
          (gustEnvelope * 1.8 + extraGust * 3.6);

        const targetRx = p.hovered ? p.hoverRx : ambientRx;
        const targetRy = p.hovered ? p.hoverRy : ambientRy;
        const targetRz = p.hovered ? p.hoverRz : ambientRz;
        const targetTz = p.hovered ? 12 : 0;

        // Low-damping pendulum spring so brushed cards sway smoothly with a wider tilt and longer lingering decay
        const stiffnessRz = p.hovered ? 28 : 22 / p.mass;
        const stiffness3d = p.hovered ? 32 : 24 / p.mass;
        const dampingRz = p.hovered ? 3.4 : 1.15;
        const damping3d = p.hovered ? 4.2 : 1.55;

        const arx = (targetRx - p.rx) * stiffness3d - p.vrx * damping3d;
        const ary = (targetRy - p.ry) * stiffness3d - p.vry * damping3d;
        const arz = (targetRz - p.rz) * stiffnessRz - p.vrz * dampingRz;
        const atz = (targetTz - p.tz) * 44 - p.vtz * 9.5;

        p.vrx += arx * dt;
        p.vry += ary * dt;
        p.vrz += arz * dt;
        p.vtz += atz * dt;

        p.rx += p.vrx * dt;
        p.ry += p.vry * dt;
        p.rz += p.vrz * dt;
        p.tz += p.vtz * dt;

        // Natural gentle 3D tilt ceilings — expressive pendulum roll without harsh distortion
        p.rx = clamp(p.rx, -18, 18);
        p.ry = clamp(p.ry, -18, 18);
        p.rz = clamp(p.rz, -22, 22);

        p.el.style.transform = `translate3d(0, 0, ${p.tz.toFixed(1)}px) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg)`;
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onGlobalPointerMove);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  const register = useCallback(
    (
      id: string,
      el: HTMLElement | null,
      row: number,
      col: number,
      isNewDrop = false
    ) => {
      if (!el) {
        mapRef.current.delete(id);
        return;
      }

      const existing = mapRef.current.get(id);
      if (existing) {
        existing.el = el;
        existing.row = row;
        existing.col = col;
        return;
      }

      const seed = hashSeed(id);
      const baseRoll = (seed - 0.5) * 4.2;
      const phase = seed * Math.PI * 2;
      const mass = 0.88 + seed * 0.24;

      mapRef.current.set(id, {
        id,
        el,
        row,
        col,
        baseRoll,
        phase,
        mass,
        rx: isNewDrop ? -16 : 0,
        ry: isNewDrop ? -10 : 0,
        rz: isNewDrop ? 14 : baseRoll,
        tz: isNewDrop ? 16 : 0,
        vrx: isNewDrop ? 55 : 0,
        vry: isNewDrop ? 28 : 0,
        vrz: isNewDrop ? -52 : 0,
        vtz: 0,
        hovered: false,
        hoverRx: 0,
        hoverRy: 0,
        hoverRz: baseRoll,
        lastPointerX: 0,
        lastPointerY: 0,
        lastDx: 0,
        lastDy: 0,
        lastImpulseAt: 0,
      });
    },
    []
  );

  // Soft air-draft ripple spreading gently to neighboring cards
  const rippleNeighbors = useCallback(
    (
      row: number,
      col: number,
      impulseRz: number,
      impulseRx: number,
      impulseRy: number
    ) => {
      mapRef.current.forEach((other) => {
        const dCol = Math.abs(other.col - col);
        const dRow = Math.abs(other.row - row);
        if (dRow === 0 && dCol === 1) {
          other.vrz += impulseRz * 0.28;
          other.vrx += impulseRx * 0.22;
          other.vry += impulseRy * 0.18;
        } else if ((dRow === 0 && dCol === 2) || (dRow === 1 && dCol === 0)) {
          other.vrz += impulseRz * 0.1;
          other.vrx += impulseRx * 0.08;
        }
      });
    },
    []
  );

  const handlePointerEnter = useCallback(
    (id: string, clientX: number, clientY: number) => {
      const p = mapRef.current.get(id);
      if (!p) return;
      p.hovered = true;
      p.lastPointerX = clientX;
      p.lastPointerY = clientY;

      if (!reducedMotionRef.current) {
        const gp = globalPointerRef.current;
        const speed = Math.hypot(gp.vx, gp.vy);

        const dirX =
          Math.abs(gp.vx) > 0.6 ? gp.vx : (Math.random() > 0.5 ? 1 : -1) * 4.5;
        const dirY = Math.abs(gp.vy) > 0.6 ? gp.vy : -2.2;

        // Soft, graceful pendulum push: emphasizes smooth roll tilt (rz) without harsh 3D twist
        const speedFactor = clamp(0.75 + speed * 0.032, 0.75, 1.55);
        const kickRz = clamp(-dirX * 3.8 * speedFactor, -78, 78);
        const kickRy = clamp(dirX * 2.1 * speedFactor, -42, 42);
        const kickRx = clamp((-dirY * 1.8 + 12) * speedFactor, -36, 40);

        p.lastDx = dirX;
        p.lastDy = dirY;
        p.vrz += kickRz;
        p.vry += kickRy;
        p.vrx += kickRx;

        rippleNeighbors(p.row, p.col, kickRz * 0.45, kickRx * 0.35, kickRy * 0.3);
      }
    },
    [rippleNeighbors]
  );

  const handlePointerMove = useCallback(
    (id: string, rect: DOMRect, clientX: number, clientY: number) => {
      const p = mapRef.current.get(id);
      if (!p) return;

      const relX = clamp((clientX - rect.left) / rect.width, 0, 1);
      const relY = clamp((clientY - rect.top) / rect.height, 0, 1);
      const normX = (relX - 0.5) * 2;
      const normY = (relY - 0.5) * 2;

      // Gentle cursor-following lean rather than extreme 3D warp
      p.hoverRx = -normY * 6 + 2.5;
      p.hoverRy = normX * 8.5;
      p.hoverRz = p.baseRoll * 0.45 - normX * 5.2;

      p.el.style.setProperty("--glare-x", `${(relX * 100).toFixed(1)}%`);
      p.el.style.setProperty("--glare-y", `${(relY * 100).toFixed(1)}%`);

      const now = performance.now();
      const dx = clientX - p.lastPointerX;
      const dy = clientY - p.lastPointerY;
      p.lastPointerX = clientX;
      p.lastPointerY = clientY;

      if (Math.hypot(dx, dy) > 0.5) {
        p.lastDx = dx;
        p.lastDy = dy;
      }

      if (!reducedMotionRef.current && now - p.lastImpulseAt > 36) {
        const speed = Math.hypot(dx, dy);
        if (speed > 2.5) {
          p.lastImpulseAt = now;
          const impRz = clamp(-dx * 2.1, -56, 56);
          const impRy = clamp(dx * 1.1, -30, 30);
          const impRx = clamp(-dy * 1.0 + speed * 0.16, -26, 28);

          p.vrz += impRz * 0.48;
          p.vry += impRy * 0.36;
          p.vrx += impRx * 0.36;

          rippleNeighbors(p.row, p.col, impRz * 0.3, impRx * 0.22, impRy * 0.2);
        }
      }
    },
    [rippleNeighbors]
  );

  const handlePointerLeave = useCallback(
    (id: string) => {
      const p = mapRef.current.get(id);
      if (!p) return;
      p.hovered = false;
      if (!reducedMotionRef.current) {
        const gp = globalPointerRef.current;
        const exitVx = Math.abs(gp.vx) > Math.abs(p.lastDx) ? gp.vx : p.lastDx;
        const exitVy = Math.abs(gp.vy) > Math.abs(p.lastDy) ? gp.vy : p.lastDy;

        // Smooth trailing pendulum momentum so the card continues swaying gently for seconds
        const flickRz = clamp(-exitVx * 2.8, -62, 62);
        const flickRy = clamp(exitVx * 1.3, -30, 30);
        const flickRx = clamp(-exitVy * 1.1 - 8, -28, 28);

        p.vrz += flickRz + (p.hoverRz - p.baseRoll) * 1.8;
        p.vry += flickRy;
        p.vrx += flickRx;

        rippleNeighbors(p.row, p.col, flickRz * 0.25, flickRx * 0.2, flickRy * 0.15);
      }
    },
    [rippleNeighbors]
  );

  const triggerBreezeGust = useCallback(() => {
    if (reducedMotionRef.current) return;
    gustBoostRef.current = 1.25;
    mapRef.current.forEach((p) => {
      p.vrz += -38 - (p.col % 3) * 10;
      p.vry += 20 + (p.row % 2) * 8;
      p.vrx += 24;
    });
  }, []);

  return {
    register,
    handlePointerEnter,
    handlePointerMove,
    handlePointerLeave,
    triggerBreezeGust,
  };
}
