import { VIEW } from "@/game/slither/config";
import { SLITHER_PHYSICS } from "@/game/slither/config";
import type { SlitherCamera } from "@/game/slither/camera";
import type { SlitherSimulation } from "@/game/slither/simulation";
import type { Worm } from "@/game/slither/worm";
import { drawAtlasSprite, getAtlas } from "@/game/slither/sprite-atlas";

function px(ctx: CanvasRenderingContext2D, v: number) {
  const dpr = 1;
  return Math.round(v * dpr) / dpr;
}

function fillPixelRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.fillRect(px(ctx, x), px(ctx, y), Math.ceil(w), Math.ceil(h));
}

export function drawSlitherArena(
  ctx: CanvasRenderingContext2D,
  sim: SlitherSimulation,
  cam: SlitherCamera,
  time: number,
) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#100F1E";
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  ctx.save();
  ctx.translate(VIEW.width / 2, VIEW.height / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);

  drawGrid(ctx, sim.worldW, sim.worldH);
  drawBorder(ctx, sim.worldW, sim.worldH);

  for (const p of sim.pellets.pellets) {
    drawPellet(ctx, p.x, p.y, p.size, p.color, time);
  }

  const worms = sim.listWorms().sort((a, b) => a.mass - b.mass);
  for (const w of worms) {
    if (w.dead) continue;
    drawSnake(ctx, w, time);
  }

  ctx.restore();
  ctx.restore();
}

function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const step = 64;
  ctx.fillStyle = "#0A0913";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(58,49,85,0.35)";
  for (let x = 0; x <= w; x += step) {
    fillPixelRect(ctx, x, 0, 1, h);
  }
  for (let y = 0; y <= h; y += step) {
    fillPixelRect(ctx, 0, y, w, 1);
  }
  ctx.fillStyle = "#151426";
  ctx.globalAlpha = 0.35;
  for (let x = step / 2; x < w; x += step * 2) {
    for (let y = step / 2; y < h; y += step * 2) {
      fillPixelRect(ctx, x, y, 2, 2);
    }
  }
  ctx.globalAlpha = 1;
}

function drawBorder(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const t = 6;
  ctx.fillStyle = "#EA536A";
  ctx.globalAlpha = 0.85;
  fillPixelRect(ctx, 0, 0, w, t);
  fillPixelRect(ctx, 0, h - t, w, t);
  fillPixelRect(ctx, 0, 0, t, h);
  fillPixelRect(ctx, w - t, 0, t, h);
  ctx.globalAlpha = 1;
}

function drawPellet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  time: number,
) {
  const pulse = 1 + Math.sin(time * 4 + x * 0.02) * 0.08;
  const s = size * pulse;
  ctx.fillStyle = "#0A0913";
  fillPixelRect(ctx, x - s / 2 - 1, y - s / 2 - 1, s + 2, s + 2);
  ctx.fillStyle = color;
  fillPixelRect(ctx, x - s / 2, y - s / 2, s, s);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  fillPixelRect(ctx, x - s / 2, y - s / 2, Math.max(1, s * 0.35), Math.max(1, s * 0.35));
}

function drawSnake(ctx: CanvasRenderingContext2D, worm: Worm, time: number) {
  const alpha = worm.invuln > 0 && Math.sin(time * 24) > 0.3 ? 0.55 : 1;
  const atlasId = worm.skinId || "snow-coil";
  const hasAtlas = !!getAtlas(atlasId);
  const segs = worm.bodySegments();
  const last = segs.length - 1;

  for (let i = last; i >= 0; i--) {
    const s = segs[i]!;
    const segAngle = i === 0 ? worm.angle : s.angle;
    const kind = i === 0 ? "head" : i === last ? "tail" : "body";
    if (hasAtlas) {
      drawAtlasSprite(ctx, atlasId, kind, s.x, s.y, segAngle, { alpha });
    } else {
      drawSnakeSegmentFallback(ctx, worm, s.x, s.y, i === 0, alpha);
    }
  }

  if (worm.boost) {
    for (let i = 0; i < 4; i++) {
      const t = time * 12 + i;
      const bx = worm.x - Math.cos(worm.angle) * (14 + i * 6);
      const by = worm.y - Math.sin(worm.angle) * (14 + i * 6);
      const palpha = (0.55 - i * 0.12) * alpha;
      if (hasAtlas) {
        drawAtlasSprite(ctx, atlasId, "boost", bx + Math.sin(t) * 4, by + Math.cos(t) * 4, worm.angle, {
          alpha: palpha,
        });
      } else {
        ctx.fillStyle = worm.belly;
        ctx.globalAlpha = palpha;
        fillPixelRect(ctx, bx, by, 4, 4);
      }
    }
  }

  if (worm.isPlayer) {
    ctx.strokeStyle = "#FFCB79";
    ctx.lineWidth = 2;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(worm.x, worm.y, SLITHER_PHYSICS.headRadius + 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
}

function drawSnakeSegmentFallback(
  ctx: CanvasRenderingContext2D,
  worm: Worm,
  x: number,
  y: number,
  isHead: boolean,
  alpha: number,
) {
  const r = isHead ? SLITHER_PHYSICS.headRadius : SLITHER_PHYSICS.bodyRadius;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#0A0913";
  ctx.beginPath();
  ctx.arc(x, y, r + 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = worm.color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = worm.belly;
  ctx.beginPath();
  ctx.arc(x, y + r * 0.22, r * 0.55, 0, Math.PI);
  ctx.fill();
}

export function drawMinimap(
  ctx: CanvasRenderingContext2D,
  sim: SlitherSimulation,
  player: Worm | null,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "rgba(10,9,19,0.85)";
  ctx.strokeStyle = "#3A3155";
  ctx.lineWidth = 2;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  const sx = w / sim.worldW;
  const sy = h / sim.worldH;
  for (const worm of sim.listWorms()) {
    if (worm.dead) continue;
    ctx.fillStyle = worm.isPlayer ? "#FFCB79" : worm.color;
    fillPixelRect(ctx, x + worm.x * sx - 1, y + worm.y * sy - 1, 3, 3);
  }
  if (player) {
    ctx.strokeStyle = "#9668F4";
    ctx.strokeRect(
      x + (player.x / sim.worldW) * w - 10,
      y + (player.y / sim.worldH) * h - 8,
      20,
      16,
    );
  }
  ctx.restore();
}