import { Arena } from "../src/game/arena";
import { KILL_SOL } from "../src/game/constants";
import { Terrain } from "../src/game/terrain";
import { validatePayout } from "../src/lib/payout-contract";

const terrain = new Terrain(2);
const before = terrain.surface(600);
terrain.carve(600, before, 46);
if (!(terrain.surface(600) > before + 5)) {
  throw new Error(`crater did not dig: ${before} -> ${terrain.surface(600)}`);
}

const arena = new Arena(0);
const bot = arena.worms.find((worm) => !worm.isPlayer);
if (!bot) throw new Error("no bot");
bot.x = arena.player.x + 12;
bot.y = arena.player.y;
bot.hp = 20;
arena.explode(bot.x, bot.y, arena.player.id);
if (!bot.dead) throw new Error("bot survived a point-blank blast");
if (arena.player.purse < KILL_SOL) throw new Error(`purse ${arena.player.purse}`);

for (let i = 0; i < 180; i++) {
  arena.input.right = true;
  arena.input.jump = i % 40 === 0;
  arena.pointer.inside = true;
  arena.pointer.x = 900;
  arena.pointer.y = 200;
  if (i % 25 === 0) arena.input.shoot = "quick";
  arena.update(1 / 60);
}

for (const worm of arena.worms) {
  if (!Number.isFinite(worm.x) || !Number.isFinite(worm.y)) {
    throw new Error(`non-finite worm ${worm.name}`);
  }
}

const bad = validatePayout({
  playerId: "short",
  address: "not-an-address",
  amountSol: 9,
  idempotencyKey: "idem-key-1",
});
if (bad.ok) throw new Error("accepted a bad payout");

const good = validatePayout({
  playerId: "player12345678",
  address: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
  amountSol: 0.02,
  idempotencyKey: "idem-key-1234",
});
if (!good.ok) throw new Error(good.error);

console.log("sim ok", arena.player.purse, arena.snapshot().aliveBots);
