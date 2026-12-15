import { SLITHER_FIXED_DT, VIEW } from "@/game/slither/config";
import { SlitherCamera } from "@/game/slither/camera";
import { drawMinimap, drawSlitherArena } from "@/game/slither/render";
import { SlitherSimulation } from "@/game/slither/simulation";
import { atlasIdForLedgerSkin } from "@/game/slither/sprite-atlas";
import type { SkinId } from "@/lib/skins";
import type { GameEvent, HudSnapshot } from "@/game/types";
import { SLITHER_PHYSICS } from "@/game/slither/config";
import { KILL_SOL } from "@/game/constants";
import { roundSol } from "@/lib/money";
import type { Worm as LegacyWorm } from "@/game/types";

/** Drop-in arena for Classic Slither gameplay (replaces worms platformer). */
export class SlitherArena {
  readonly sim = new SlitherSimulation();
  readonly cam = new SlitherCamera();
  time = 0;
  wind = 0;
  cameraX = 0;
  shake = 0;
  lastKiller = "";

  readonly input = {
    left: false,
    right: false,
    jump: false,
    charging: false,
    shoot: null as "charged" | "quick" | null,
  };

  pointer = { x: VIEW.width / 2, y: VIEW.height / 2, inside: false };

  /** Legacy HUD / touch bridge object */
  readonly player: LegacyWorm;

  readonly worms: LegacyWorm[] = [];
  readonly orbs: never[] = [];
  readonly terrain = null;

  private accum = 0;
  private skinId = "snow-coil";
  private events: GameEvent[] = [];
  constructor(purse = 0) {
    this.player = this.makeLegacyPlayer();
    this.player.purse = roundSol(purse);
    this.syncPlayerFromSim();
    this.worms.push(this.player);
  }

  private makeLegacyPlayer(): LegacyWorm {
    return {
      id: 0,
      name: "Player",
      isPlayer: true,
      color: "#9CEBFF",
      belly: "#5fb8d4",
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      hp: 100,
      maxHp: 100,
      aim: 0,
      facing: 1,
      move: 0,
      grounded: true,
      charge: 0,
      charging: false,
      purse: 0,
      kills: 0,
      dead: false,
      respawn: 0,
      invuln: 0,
      cooldown: 0,
      jumpBuffer: 0,
      aiTimer: 0,
    };
  }

  setName(name: string) {
    const clean = name.replace(/\s+/g, " ").trim().slice(0, 16);
    const label = clean || "Player_01";
    this.player.name = label;
    const pw = this.sim.getPlayer();
    if (pw) pw.name = label;
    else {
      this.sim.addPlayer(label, this.skinId, this.player.color, this.player.belly);
    }
  }

  applySkin(color: string, belly: string) {
    this.player.color = color;
    this.player.belly = belly;
    const pw = this.sim.getPlayer();
    if (pw) {
      pw.color = color;
      pw.belly = belly;
    }
  }

  setPurse(n: number) {
    this.player.purse = roundSol(Math.max(0, n));
  }

  ensurePlayer(name: string, ledgerSkinId: SkinId, color: string, belly: string) {
    const atlasId = atlasIdForLedgerSkin(ledgerSkinId);
    this.skinId = atlasId;
    if (!this.sim.getPlayer()) {
      this.sim.addPlayer(name, atlasId, color, belly);
    } else {
      const pw = this.sim.getPlayer();
      if (pw) pw.skinId = atlasId;
    }
  }

  pullEvents(): GameEvent[] {
    const out = this.events;
    this.events = [];
    return out;
  }

  update(dt: number) {
    const step = Math.min(Math.max(dt, 0), 0.05);
    this.time += step;
    this.applyInput();
    this.accum += step;
    while (this.accum >= SLITHER_FIXED_DT) {
      this.sim.step(SLITHER_FIXED_DT);
      this.accum -= SLITHER_FIXED_DT;
    }
    this.digestSimEvents();
    this.cam.follow(this.sim.getPlayer() ?? null, this.sim.worldW, this.sim.worldH);
    this.cameraX = this.cam.x;
    this.syncPlayerFromSim();
    this.syncLegacyWorms();
  }

  ambience(dt: number) {
    this.time += dt;
    this.cam.follow(this.sim.getPlayer() ?? null, this.sim.worldW, this.sim.worldH);
  }

  draw(ctx: CanvasRenderingContext2D) {
    drawSlitherArena(ctx, this.sim, this.cam, this.time);
    const p = this.sim.getPlayer();
    drawMinimap(ctx, this.sim, p ?? null, VIEW.width - 168, 16, 152, 96);
  }

  private applyInput() {
    const pw = this.sim.getPlayer();
    if (!pw || pw.dead) return;

    const boost = this.input.charging || this.input.jump;
    pw.input.boost = boost;

    if (this.pointer.inside) {
      const world = this.cam.screenToWorld(this.pointer.x, this.pointer.y);
      const dx = world.x - pw.x;
      const dy = world.y - pw.y;
      const dist = Math.hypot(dx, dy);
      if (dist > SLITHER_PHYSICS.pointerDeadZone) {
        pw.input.aimAngle = Math.atan2(dy, dx);
        this.player.aim = pw.input.aimAngle;
        this.player.facing = Math.cos(pw.input.aimAngle) >= 0 ? 1 : -1;
      }
    } else if (this.input.left !== this.input.right) {
      const delta = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
      pw.input.aimAngle = pw.angle + delta * 0.8;
    }
  }

  private syncPlayerFromSim() {
    const pw = this.sim.getPlayer();
    if (!pw) return;
    this.player.x = pw.x;
    this.player.y = pw.y;
    this.player.aim = pw.angle;
    this.player.dead = pw.dead;
    this.player.kills = pw.kills;
    this.player.respawn = pw.respawnTimer;
    this.player.charging = pw.boost;
    this.player.charge = Math.min(1, (pw.mass - SLITHER_PHYSICS.minMass) / 30);
    this.player.invuln = pw.invuln;
    if (pw.dead && this.lastKiller) this.player.hp = 0;
    else this.player.hp = Math.max(0, Math.floor(pw.mass * 4));
    this.player.maxHp = Math.max(100, Math.floor(pw.mass * 4) + 20);
  }

  private syncLegacyWorms() {
    this.worms.length = 1;
    for (const w of this.sim.listWorms()) {
      if (w.isPlayer) continue;
      this.worms.push({
        id: Number(w.id.replace(/\D/g, "")) || 1,
        name: w.name,
        isPlayer: false,
        color: w.color,
        belly: w.belly,
        x: w.x,
        y: w.y,
        vx: 0,
        vy: 0,
        hp: 100,
        maxHp: 100,
        aim: w.angle,
        facing: 1,
        move: 0,
        grounded: true,
        charge: 0,
        charging: w.boost,
        purse: 0,
        kills: w.kills,
        dead: w.dead,
        respawn: w.respawnTimer,
        invuln: w.invuln,
        cooldown: 0,
        jumpBuffer: 0,
        aiTimer: 0,
      });
    }
  }

  private digestSimEvents() {
    for (const e of this.sim.pullEvents()) {
      if (e.type === "kill") {
        const victim = this.sim.worms.get(e.victim);
        const killer = e.killer ? this.sim.worms.get(e.killer) : null;
        if (victim?.isPlayer) {
          this.lastKiller = killer?.name ?? "Arena";
          this.events.push({ type: "died", killer: this.lastKiller });
        }
        if (killer?.isPlayer) {
          const amount = roundSol(KILL_SOL);
          this.events.push({
            type: "reward",
            amount,
            total: roundSol(this.player.purse + amount),
            reason: "kill",
            label: victim?.name ?? "rival",
          });
        }
      }
      if (e.type === "pellet" && e.worm === this.sim.getPlayer()?.id) {
        this.events.push({
          type: "reward",
          amount: roundSol(0.002),
          total: roundSol(this.player.purse + 0.002),
          reason: "orb",
          label: "energy",
        });
      }
      if (e.type === "respawn" && e.worm === this.sim.getPlayer()?.id) {
        this.lastKiller = "";
        this.events.push({ type: "respawn" });
      }
    }
  }

  snapshot(): HudSnapshot {
    const bots = this.sim.listWorms().filter((w) => !w.isPlayer && !w.dead).length;
    return {
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      purse: this.player.purse,
      kills: this.player.kills,
      charge: this.player.charge,
      charging: this.player.charging,
      wind: this.wind,
      aliveBots: bots,
      dead: this.player.dead,
      killer: this.lastKiller,
      respawn: this.player.respawn,
    };
  }
}