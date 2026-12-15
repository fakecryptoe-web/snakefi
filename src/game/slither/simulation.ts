import { CLASSIC_WORLD, SLITHER_PHYSICS } from "@/game/slither/config";
import { checkHeadVsBodies, checkWorldBounds } from "@/game/slither/collision";
import { updateBotAI } from "@/game/slither/bots";
import { PelletField } from "@/game/slither/world";
import { lerpAngle, Worm, type WormId } from "@/game/slither/worm";

export type SimEvent =
  | { type: "kill"; victim: string; killer: string | null }
  | { type: "pellet"; worm: string; value: number }
  | { type: "respawn"; worm: string };

let nextWormId = 1;

export function allocWormId(): WormId {
  return `w${nextWormId++}`;
}

const BOT_NAMES = [
  "FrostBit",
  "CoilRun",
  "PixelViper",
  "Glacier",
  "CandySlash",
  "VoidNibble",
  "SnowThread",
  "NeonWiggle",
];

const BOT_ATLASES = [
  { id: "snow-coil", color: "#9668F4", belly: "#5B379D" },
  { id: "glacier", color: "#9CEBFF", belly: "#3A7A9A" },
  { id: "candy-cane", color: "#EA536A", belly: "#F5F3FF" },
  { id: "evergreen", color: "#73D7AF", belly: "#2D5A45" },
] as const;

export class SlitherSimulation {
  readonly pellets = new PelletField();
  worms = new Map<WormId, Worm>();
  events: SimEvent[] = [];
  time = 0;

  constructor(
    readonly worldW = CLASSIC_WORLD.width,
    readonly worldH = CLASSIC_WORLD.height,
    botCount = CLASSIC_WORLD.botCount,
  ) {
    for (let i = 0; i < botCount; i++) {
      const spec = BOT_ATLASES[i % BOT_ATLASES.length]!;
      const w = new Worm(allocWormId(), {
        name: BOT_NAMES[i % BOT_NAMES.length]!,
        skinId: spec.id,
        color: spec.color,
        belly: spec.belly,
        isBot: true,
      });
      this.spawnSafe(w);
      this.worms.set(w.id, w);
    }
  }

  listWorms(): Worm[] {
    return [...this.worms.values()];
  }

  getPlayer(): Worm | undefined {
    return [...this.worms.values()].find((w) => w.isPlayer);
  }

  addPlayer(name: string, skinId: string, color: string, belly: string): Worm {
    const existing = this.getPlayer();
    if (existing) return existing;
    const w = new Worm(allocWormId(), {
      name,
      skinId,
      color,
      belly,
      isPlayer: true,
    });
    this.spawnSafe(w);
    this.worms.set(w.id, w);
    return w;
  }

  private spawnSafe(w: Worm) {
    const pad = 200;
    for (let attempt = 0; attempt < 40; attempt++) {
      const x = pad + Math.random() * (this.worldW - pad * 2);
      const y = pad + Math.random() * (this.worldH - pad * 2);
      let ok = true;
      for (const other of this.worms.values()) {
        if (other.dead) continue;
        if (Math.hypot(other.x - x, other.y - y) < 120) ok = false;
      }
      if (ok) {
        w.resetAt(x, y, Math.random() * Math.PI * 2);
        return;
      }
    }
    w.resetAt(this.worldW / 2, this.worldH / 2, 0);
  }

  step(dt: number) {
    this.time += dt;
    this.events.length = 0;
    const worms = this.listWorms();

    for (const w of worms) {
      if (w.dead) {
        w.respawnTimer -= dt;
        if (w.respawnTimer <= 0) {
          this.spawnSafe(w);
          this.events.push({ type: "respawn", worm: w.id });
        }
        continue;
      }
      if (w.invuln > 0) w.invuln -= dt;
      if (w.isBot) updateBotAI(w, this.pellets, worms, dt);
      this.integrateWorm(w, dt);
    }

    for (const w of worms) {
      if (w.dead) continue;
      const eaten = this.pellets.queryRadius(w.x, w.y, SLITHER_PHYSICS.headRadius + 4);
      for (const p of eaten) {
        w.mass += p.value * SLITHER_PHYSICS.massPerPellet;
        w.score += Math.floor(p.value * 4);
        this.pellets.remove(p.id);
        this.events.push({ type: "pellet", worm: w.id, value: p.value });
      }
    }

    while (this.pellets.pellets.length < CLASSIC_WORLD.pelletCount) {
      this.pellets.spawnOne();
    }
    this.pellets.rebuildGrid();

    for (const w of worms) {
      if (w.dead) continue;
      if (checkWorldBounds(w, this.worldW, this.worldH)) {
        this.killWorm(w, null);
        continue;
      }
      const hit = checkHeadVsBodies(w, worms);
      if (hit.kind === "body") {
        this.killWorm(hit.victim, hit.killer);
      }
    }
  }

  private integrateWorm(w: Worm, dt: number) {
    const P = SLITHER_PHYSICS;
    if (!Number.isNaN(w.input.aimAngle)) {
      w.angle = lerpAngle(w.angle, w.input.aimAngle, P.turnRate * dt);
    }

    let boosting = w.input.boost && w.mass > P.minMass;
    w.boost = boosting;
    const speed = boosting ? P.boostSpeed : P.baseSpeed;

    if (boosting) {
      w.mass = Math.max(P.minMass, w.mass - P.boostDrainPerSec * dt);
      w.boostDropAccumulator += dt;
      while (w.boostDropAccumulator >= P.boostPelletDropEvery) {
        w.boostDropAccumulator -= P.boostPelletDropEvery;
        const tx = w.x - Math.cos(w.angle) * 18;
        const ty = w.y - Math.sin(w.angle) * 18;
        this.pellets.spawnOne(tx, ty, 0.8);
      }
    }

    w.x += Math.cos(w.angle) * speed * dt;
    w.y += Math.sin(w.angle) * speed * dt;
    w.path.push(w.x, w.y);
    const maxPath = w.lengthPx * 1.35;
    w.path.trimToLength(maxPath);
  }

  killWorm(victim: Worm, killer: Worm | null) {
    if (victim.dead) return;
    victim.dead = true;
    victim.respawnTimer = SLITHER_PHYSICS.respawnDelay;
    victim.boost = false;
    this.pellets.scatterDeath(victim.x, victim.y, victim.mass);
    if (killer && killer.id !== victim.id) {
      killer.kills += 1;
      killer.score += Math.floor(victim.mass * 3);
      killer.mass += victim.mass * 0.15;
    }
    this.events.push({
      type: "kill",
      victim: victim.id,
      killer: killer?.id ?? null,
    });
  }

  pullEvents() {
    const e = [...this.events];
    this.events.length = 0;
    return e;
  }
}