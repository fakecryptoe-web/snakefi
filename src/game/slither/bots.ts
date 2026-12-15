import { lerpAngle } from "@/game/slither/worm";
import type { Worm } from "@/game/slither/worm";
import type { PelletField } from "@/game/slither/world";
import { SLITHER_PHYSICS } from "@/game/slither/config";

export function updateBotAI(bot: Worm, pellets: PelletField, worms: Worm[], dt: number) {
  if (bot.dead) return;

  let aim = bot.angle;
  let boost = false;

  const nearby = pellets.queryRadius(bot.x, bot.y, 220);
  let best: { x: number; y: number; score: number } | null = null;
  for (const p of nearby) {
    const d = Math.hypot(p.x - bot.x, p.y - bot.y) + 1;
    const s = p.value * 80 - d * 0.3;
    if (!best || s > best.score) best = { x: p.x, y: p.y, score: s };
  }

  let flee = false;
  for (const w of worms) {
    if (w.dead || w.id === bot.id) continue;
    const d = Math.hypot(w.x - bot.x, w.y - bot.y);
    if (d < 90 && w.mass > bot.mass * 1.1) {
      aim = Math.atan2(bot.y - w.y, bot.x - w.x);
      flee = true;
      boost = bot.mass > SLITHER_PHYSICS.minMass + 4;
      break;
    }
  }

  if (!flee && best) {
    aim = Math.atan2(best.y - bot.y, best.x - bot.x);
    const dist = Math.hypot(best.x - bot.x, best.y - bot.y);
    if (dist < 35 && bot.mass > SLITHER_PHYSICS.minMass + 6) boost = Math.random() < 0.02;
  } else if (!flee) {
    aim += (Math.random() - 0.5) * 0.4 * dt;
  }

  bot.input.aimAngle = aim;
  bot.input.boost = boost;
  bot.angle = lerpAngle(bot.angle, aim, SLITHER_PHYSICS.turnRate * dt * 0.85);
}