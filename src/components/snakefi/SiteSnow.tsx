"use client";

import { useEffect, useRef } from "react";

type Layer = 0 | 1 | 2;

type Flake = {
  x: number;
  y: number;
  layer: Layer;
  size: number;
  vy: number;
  vx: number;
  phase: number;
  flutter: number;
  opacity: number;
};

const LAYER = [
  { speed: 0.38, size: [1, 2.2] as const, opacity: [0.18, 0.38] as const, weight: 0.5 },
  { speed: 0.72, size: [1.6, 3.4] as const, opacity: [0.32, 0.58] as const, weight: 0.32 },
  { speed: 1.15, size: [2.8, 5] as const, opacity: [0.5, 0.82] as const, weight: 0.18 },
] as const;

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

function rand(lo: number, hi: number): number {
  return lo + Math.random() * (hi - lo);
}

function pickLayer(): Layer {
  const r = Math.random();
  if (r < LAYER[0]!.weight) return 0;
  if (r < LAYER[0]!.weight + LAYER[1]!.weight) return 1;
  return 2;
}

function seedFlakes(w: number, h: number, scale: number): Flake[] {
  const total = Math.round(clamp((w * h) / 22_000, 22, 48) * scale);
  const flakes: Flake[] = [];
  for (let i = 0; i < total; i++) {
    const layer = pickLayer();
    const cfg = LAYER[layer];
    const size = rand(cfg.size[0], cfg.size[1]);
    flakes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      layer,
      size,
      vy: cfg.speed * rand(0.85, 1.15),
      vx: rand(-0.08, 0.08),
      phase: Math.random() * Math.PI * 2,
      flutter: rand(0.005, 0.014),
      opacity: rand(cfg.opacity[0], cfg.opacity[1]),
    });
  }
  return flakes;
}

/** Soft puff sprites — drawn once, blitted each frame (no per-frame gradients/blur). */
function buildSprites(): HTMLCanvasElement[] {
  const radii = [2.2, 3.6, 5.2, 7];
  return radii.map((r) => {
    const pad = 4;
    const s = Math.ceil((r + pad) * 2);
    const c = document.createElement("canvas");
    c.width = s;
    c.height = s;
    const g = c.getContext("2d");
    if (!g) return c;
    const cx = s / 2;
    const cy = s / 2;
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0, "rgba(255,255,255,0.95)");
    grad.addColorStop(0.45, "rgba(248,246,255,0.45)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(cx, cy, r * 0.92, r * 1.08, 0, 0, Math.PI * 2);
    g.fill();
    return c;
  });
}

function spriteIndex(size: number): number {
  if (size < 2.4) return 0;
  if (size < 3.6) return 1;
  if (size < 4.8) return 2;
  return 3;
}

function windAt(t: number, base: number): number {
  return base + Math.sin(t * 0.0005) * 0.4 + Math.sin(t * 0.0013 + 1.1) * 0.18;
}

export function SiteSnow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const motionScale = reduced ? 0.35 : 1;
    const densityScale = reduced ? 0.55 : 1;

    const ctx = canvas.getContext("2d", { alpha: true, desynchronized: true });
    if (!ctx) return;

    const sprites = buildSprites();
    const spriteHalf = sprites.map((s) => s.width / 2);

    let w = 0;
    let h = 0;
    let flakes = seedFlakes(1, 1, densityScale);
    let raf = 0;
    let windBase = 0;
    let gustT = 0;
    let t0 = performance.now();

    const resize = () => {
      const dpr = 1;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = seedFlakes(w, h, densityScale);
    };

    const resetFlake = (f: Flake) => {
      f.y = -f.size - Math.random() * 24;
      f.x = Math.random() * w;
    };

    const draw = (now: number) => {
      const dt = clamp((now - t0) / 16, 0.4, 2) * motionScale;
      t0 = now;
      gustT += dt * 16;

      if (!reduced && Math.random() < 0.0025) {
        windBase += (Math.random() - 0.5) * 0.12;
        windBase = clamp(windBase, -0.35, 0.35);
      }
      const wind = windAt(gustT, windBase);

      ctx.clearRect(0, 0, w, h);

      for (const f of flakes) {
        if (!reduced) {
          f.phase += f.flutter * dt;
          const layerWind = wind * (0.5 + f.layer * 0.28);
          f.x += (f.vx + layerWind + Math.sin(f.phase) * (0.12 + f.layer * 0.1)) * dt;
          f.y += f.vy * dt * (0.9 + f.size * 0.04);
        }

        if (f.y > h + 10) resetFlake(f);
        if (f.x > w + 12) f.x = -12;
        if (f.x < -12) f.x = w + 12;

        const idx = spriteIndex(f.size);
        const sheet = sprites[idx]!;
        const half = spriteHalf[idx]!;
        ctx.globalAlpha = f.opacity;
        ctx.drawImage(sheet, f.x - half, f.y - half);
      }

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="sf-snow pointer-events-none fixed inset-0 z-[60]"
    />
  );
}