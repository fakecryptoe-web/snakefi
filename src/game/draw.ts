import { LAVA_Y, VIEW_H, VIEW_W } from "@/game/constants";
import type { Arena } from "@/game/arena";
import type { Worm } from "@/game/types";

export function drawArena(ctx: CanvasRenderingContext2D, arena: Arena) {
  const cam = arena.cameraX;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawSky(ctx, cam, arena.time);
  ctx.save();
  const jx = (hash(arena.time * 40) - 0.5) * arena.shake;
  const jy = (hash(arena.time * 27) - 0.5) * arena.shake;
  ctx.translate(-cam + jx, jy);
  drawLava(ctx, cam);
  drawTerrain(ctx, arena, cam);
  for (const orb of arena.orbs) {
    if (!orb.alive) continue;
    if (orb.x < cam - 40 || orb.x > cam + VIEW_W + 40) continue;
    drawOrb(ctx, orb.x, orb.y, orb.seed, arena.time);
  }
  for (const shot of arena.shots) drawShot(ctx, shot.x, shot.y);
  for (const worm of arena.worms) {
    if (worm.dead) continue;
    if (worm.x < cam - 80 || worm.x > cam + VIEW_W + 80) continue;
    drawWorm(ctx, arena, worm);
  }
  for (const flash of arena.flashes) drawFlash(ctx, flash.x, flash.y, flash.life);
  for (const particle of arena.particles) {
    ctx.globalAlpha = Math.max(0, particle.life / particle.max);
    ctx.fillStyle = particle.color;
    ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
    ctx.globalAlpha = 1;
  }
  ctx.font = "700 15px Inter, sans-serif";
  ctx.textAlign = "center";
  for (const floater of arena.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, floater.life));
    ctx.fillStyle = floater.color;
    ctx.fillText(floater.text, floater.x, floater.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  drawVignette(ctx);
}

function drawSky(ctx: CanvasRenderingContext2D, cam: number, time: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, "#0c0b10");
  sky.addColorStop(0.45, "#12101a");
  sky.addColorStop(0.75, "#1a1526");
  sky.addColorStop(1, "#15131c");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  const nebula = ctx.createRadialGradient(
    VIEW_W * 0.3,
    VIEW_H * 0.2,
    20,
    VIEW_W * 0.35,
    VIEW_H * 0.25,
    320,
  );
  nebula.addColorStop(0, "rgba(109,69,214,0.22)");
  nebula.addColorStop(1, "rgba(109,69,214,0)");
  ctx.fillStyle = nebula;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  for (let i = 0; i < 90; i++) {
    const sx = (i * 97 + Math.floor(cam * 0.02)) % VIEW_W;
    const sy = (i * 53) % (VIEW_H * 0.55);
    const tw = 0.35 + Math.sin(time * 2 + i) * 0.25;
    ctx.globalAlpha = 0.2 + tw * 0.5;
    ctx.fillStyle = i % 7 === 0 ? "#a78bfa" : "#f5f3fa";
    ctx.fillRect(sx, sy, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = "#1f1c28";
  ctx.beginPath();
  ctx.moveTo(0, 250);
  for (let x = 0; x <= VIEW_W; x += 16) {
    const h = 230 + Math.sin((x + cam * 0.25) * 0.01) * 26 + Math.sin(x * 0.02) * 10;
    ctx.lineTo(x, h);
  }
  ctx.lineTo(VIEW_W, 320);
  ctx.lineTo(0, 320);
  ctx.fill();
}

function drawLava(ctx: CanvasRenderingContext2D, cam: number) {
  const grad = ctx.createLinearGradient(0, LAVA_Y - 10, 0, VIEW_H);
  grad.addColorStop(0, "#ffb15a");
  grad.addColorStop(0.4, "#e23b22");
  grad.addColorStop(1, "#6a120c");
  ctx.fillStyle = grad;
  ctx.fillRect(cam - 20, LAVA_Y, VIEW_W + 40, VIEW_H - LAVA_Y + 40);
}

function drawTerrain(ctx: CanvasRenderingContext2D, arena: Arena, cam: number) {
  const x0 = Math.max(0, Math.floor(cam) - 8);
  const x1 = Math.min(arena.terrain.heights.length - 1, Math.ceil(cam + VIEW_W) + 8);
  ctx.beginPath();
  ctx.moveTo(x0, VIEW_H + 30);
  for (let x = x0; x <= x1; x += 2) ctx.lineTo(x, arena.terrain.surface(x));
  ctx.lineTo(x1, VIEW_H + 30);
  ctx.closePath();
  const dirt = ctx.createLinearGradient(0, 360, 0, VIEW_H);
  dirt.addColorStop(0, "#6b4428");
  dirt.addColorStop(0.35, "#4a2c1a");
  dirt.addColorStop(1, "#2a160e");
  ctx.fillStyle = dirt;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.globalAlpha = 0.28;
  ctx.strokeStyle = "#c08454";
  ctx.lineWidth = 2;
  for (let y = 420; y < VIEW_H; y += 28) {
    ctx.beginPath();
    ctx.moveTo(cam, y);
    ctx.lineTo(cam + VIEW_W, y + 8);
    ctx.stroke();
  }
  ctx.restore();

  ctx.beginPath();
  ctx.moveTo(x0, arena.terrain.surface(x0));
  for (let x = x0; x <= x1; x += 2) ctx.lineTo(x, arena.terrain.surface(x));
  ctx.strokeStyle = "#7c6aaa";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = "#3a3250";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawOrb(ctx: CanvasRenderingContext2D, x: number, y: number, seed: number, time: number) {
  const bob = Math.sin(time * 3 + seed) * 4;
  const cy = y + bob;
  ctx.fillStyle = "rgba(167,139,250,0.32)";
  ctx.beginPath();
  ctx.arc(x, cy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c4b5fd";
  ctx.beginPath();
  ctx.arc(x, cy, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f5f3fa";
  ctx.beginPath();
  ctx.arc(x - 2, cy - 2, 2.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawShot(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = "rgba(40,18,10,0.9)";
  ctx.beginPath();
  ctx.arc(x, y, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffe08a";
  ctx.beginPath();
  ctx.arc(x, y, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawWorm(ctx: CanvasRenderingContext2D, arena: Arena, worm: Worm) {
  if (worm.invuln > 0 && Math.sin(arena.time * 28) > 0.2) ctx.globalAlpha = 0.55;
  const segs: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < 8; i++) {
    const r = 15 - i * 0.85;
    const x = worm.x - worm.facing * i * 11;
    let y =
      i === 0
        ? worm.y
        : worm.grounded
          ? arena.terrain.surface(x) - r * 0.55
          : worm.y + i * 1.5;
    if (i > 0) {
      const prev = segs[i - 1];
      y = prev.y + Math.max(-9, Math.min(9, y - prev.y));
    }
    segs.push({ x, y, r });
  }
  for (let i = segs.length - 1; i >= 0; i--) {
    const { x, y, r } = segs[i];
    ctx.fillStyle = "#1a120c";
    ctx.beginPath();
    ctx.arc(x, y, r + 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = worm.color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = worm.belly;
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.28, r * 0.52, r * 0.38, 0, 0, Math.PI);
    ctx.fill();
  }

  const ex = Math.cos(worm.aim);
  const ey = Math.sin(worm.aim);
  const px = -ey;
  const py = ex;
  for (const side of [-1, 1]) {
    const ox = worm.x + px * side * 4.5 + ex * 7;
    const oy = worm.y + py * side * 3.4 + ey * 6;
    ctx.fillStyle = "#fff8ea";
    ctx.beginPath();
    ctx.arc(ox, oy, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1a120c";
    ctx.beginPath();
    ctx.arc(ox + ex * 1.3, oy + ey * 1.3, 1.45, 0, Math.PI * 2);
    ctx.fill();
  }

  if (worm.isPlayer) {
    ctx.strokeStyle = "#f0c14a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(worm.x, worm.y - 2, 12, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    const ax = worm.x + ex * 78;
    const ay = worm.y + ey * 78;
    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = "rgba(214,242,92,0.85)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(worm.x + ex * 18, worm.y + ey * 18);
    ctx.lineTo(ax, ay);
    ctx.stroke();
    ctx.setLineDash([]);
    if (worm.charging) {
      ctx.strokeStyle = "#ffe08a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(worm.x, worm.y, 22, -Math.PI / 2, -Math.PI / 2 + worm.charge * Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.globalAlpha = 1;
  ctx.fillStyle = "#fff8ea";
  ctx.font = "700 13px Manrope, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(worm.name, worm.x, worm.y - 28);
  const ratio = Math.max(0, worm.hp / worm.maxHp);
  ctx.fillStyle = "rgba(20,12,8,0.7)";
  ctx.fillRect(worm.x - 18, worm.y - 24, 36, 4);
  ctx.fillStyle = ratio > 0.35 ? "#d6f25c" : "#ff6b4a";
  ctx.fillRect(worm.x - 18, worm.y - 24, 36 * ratio, 4);
}

function drawFlash(ctx: CanvasRenderingContext2D, x: number, y: number, life: number) {
  ctx.globalAlpha = Math.min(1, life * 3);
  ctx.fillStyle = "#ffe7c2";
  ctx.beginPath();
  ctx.arc(x, y, 18 + (0.28 - life) * 80, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawVignette(ctx: CanvasRenderingContext2D) {
  const g = ctx.createRadialGradient(
    VIEW_W / 2,
    VIEW_H / 2,
    VIEW_W * 0.3,
    VIEW_W / 2,
    VIEW_H / 2,
    VIEW_W * 0.72,
  );
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(12,6,4,0.45)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function hash(n: number) {
  const x = Math.sin(n) * 43758.5453;
  return x - Math.floor(x);
}
